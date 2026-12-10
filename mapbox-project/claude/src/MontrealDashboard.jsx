import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

// Vite env variable. In other setups, replace with your own way of loading the token.
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const HOME = { center: [-73.575, 45.522], zoom: 12.2, pitch: 0, bearing: 0 };

// Category colours borrow the four Montreal metro line colours.
const CATEGORIES = {
  Sights: "#00854a",
  Food: "#ef8122",
  Culture: "#0083ca",
  Outdoors: "#e6c200",
};

const PLACES = [
  { id: 1, name: "Notre-Dame Basilica", type: "Sights", area: "Old Montreal", lngLat: [-73.5561, 45.5045], note: "Gothic Revival church with a deep blue vaulted interior." },
  { id: 2, name: "Old Port", type: "Sights", area: "Old Montreal", lngLat: [-73.5513, 45.5075], note: "Riverfront promenade along the St. Lawrence." },
  { id: 3, name: "Olympic Stadium", type: "Sights", area: "Hochelaga-Maisonneuve", lngLat: [-73.5515, 45.5579], note: "Landmark of the 1976 Summer Games, known for its inclined tower." },
  { id: 4, name: "Jean-Talon Market", type: "Food", area: "Little Italy", lngLat: [-73.6149, 45.5361], note: "Large public market with Québec produce and cheese." },
  { id: 5, name: "Schwartz’s Deli", type: "Food", area: "Plateau", lngLat: [-73.5775, 45.5163], note: "Long-running spot for smoked meat sandwiches." },
  { id: 6, name: "St-Viateur Bagel", type: "Food", area: "Mile End", lngLat: [-73.6019, 45.5226], note: "Wood-fired Montreal-style bagels." },
  { id: 7, name: "Museum of Fine Arts", type: "Culture", area: "Golden Square Mile", lngLat: [-73.5794, 45.4986], note: "Collections from antiquity to contemporary art." },
  { id: 8, name: "Kondiaronk Lookout", type: "Outdoors", area: "Mount Royal", lngLat: [-73.5874, 45.5036], note: "The classic view over downtown." },
  { id: 9, name: "La Fontaine Park", type: "Outdoors", area: "Plateau", lngLat: [-73.5698, 45.5268], note: "Ponds, shaded paths and picnic lawns." },
  { id: 10, name: "Botanical Garden", type: "Outdoors", area: "Rosemont", lngLat: [-73.563, 45.559], note: "Themed gardens and greenhouses." },
];

const normalize = (s) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Straight-line distance through the stops, in order.
function tripKm(stops) {
  return stops.slice(1).reduce((sum, stop, i) => {
    const from = new mapboxgl.LngLat(...stops[i].lngLat);
    return sum + from.distanceTo(new mapboxgl.LngLat(...stop.lngLat)) / 1000;
  }, 0);
}

export default function MontrealDashboard() {
  const container = useRef(null);
  const map = useRef(null);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [selected, setSelected] = useState(null);
  const [trip, setTrip] = useState([]);
  const [error, setError] = useState(TOKEN ? "" : "Add VITE_MAPBOX_TOKEN to your .env file, then restart the dev server.");

  const visible = PLACES.filter(
    (p) => (type === "All" || p.type === type) && normalize(`${p.name} ${p.area}`).includes(normalize(query))
  );
  const stops = trip.map((id) => PLACES.find((p) => p.id === id));
  const toggleStop = (id) =>
    setTrip((t) => (t.includes(id) ? t.filter((x) => x !== id) : [...t, id]));

  useEffect(() => {
    if (!TOKEN) return;
    mapboxgl.accessToken = TOKEN;
    const m = new mapboxgl.Map({ container: container.current, style: "mapbox://styles/mapbox/light-v11", ...HOME });
    m.addControl(new mapboxgl.NavigationControl(), "top-right");
    m.on("error", (e) => {
      if (e.error?.status === 401) setError("Mapbox rejected the token. Check VITE_MAPBOX_TOKEN.");
    });
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // Redraw markers when the filters or selection change.
  const visibleKey = visible.map((p) => p.id).join();
  useEffect(() => {
    if (!map.current) return;
    const markers = visible.map((p) => {
      const el = document.createElement("button");
      el.className = `mtl-pin${selected?.id === p.id ? " is-active" : ""}`;
      el.style.background = CATEGORIES[p.type];
      el.setAttribute("aria-label", p.name);
      el.onclick = (e) => {
        e.stopPropagation();
        setSelected(p);
      };
      return new mapboxgl.Marker({ element: el }).setLngLat(p.lngLat).addTo(map.current);
    });
    return () => markers.forEach((marker) => marker.remove());
  }, [visibleKey, selected]);

  useEffect(() => {
    if (selected) map.current?.flyTo({ center: selected.lngLat, zoom: 15, pitch: 45 });
  }, [selected]);

  const reset = () => {
    setSelected(null);
    map.current?.flyTo(HOME);
  };

  return (
    <div className="mtl">
      <style>{CSS}</style>
      <aside className="mtl-side">
        <header>
          <h1>Montréal</h1>
          <p>Pick places and build your day.</p>
        </header>

        <input
          type="search"
          placeholder="Search places or neighbourhoods"
          aria-label="Search places or neighbourhoods"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="mtl-filters">
          {["All", ...Object.keys(CATEGORIES)].map((c) => (
            <button key={c} aria-pressed={type === c} onClick={() => setType(c)}>
              {c !== "All" && <i style={{ background: CATEGORIES[c] }} />}
              {c}
            </button>
          ))}
        </div>

        <ul className="mtl-list">
          {visible.map((p) => (
            <li key={p.id} className={selected?.id === p.id ? "is-active" : ""} style={{ "--line": CATEGORIES[p.type] }}>
              <button className="mtl-place" onClick={() => setSelected(p)}>
                <strong>{p.name}</strong>
                <span>{p.area}</span>
              </button>
              <button
                className="mtl-add"
                onClick={() => toggleStop(p.id)}
                aria-label={`${trip.includes(p.id) ? "Remove" : "Add"} ${p.name}`}
              >
                {trip.includes(p.id) ? "✓" : "+"}
              </button>
            </li>
          ))}
          {!visible.length && <li className="mtl-empty">No matches. Try another name or choose All.</li>}
        </ul>

        <section className="mtl-trip">
          <h2>Your day</h2>
          {stops.length ? (
            <>
              <ol>
                {stops.map((s) => (
                  <li key={s.id}>
                    <button onClick={() => setSelected(s)}>{s.name}</button>
                  </li>
                ))}
              </ol>
              <p>{stops.length} stops, {tripKm(stops).toFixed(1)} km in a straight line</p>
            </>
          ) : (
            <p>Use + to add your first stop.</p>
          )}
        </section>
      </aside>

      <main className="mtl-main">
        <div ref={container} className="mtl-map" />
        {error && <div className="mtl-error" role="alert">{error}</div>}
        <button className="mtl-reset" onClick={reset}>Show whole city</button>
        {selected && (
          <article className="mtl-detail" style={{ borderColor: CATEGORIES[selected.type] }}>
            <h2>{selected.name}</h2>
            <p>{selected.note}</p>
            <button onClick={() => toggleStop(selected.id)}>
              {trip.includes(selected.id) ? "Remove from your day" : "Add to your day"}
            </button>
          </article>
        )}
      </main>
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;700&display=swap');
.mtl{--ink:#14233b;--muted:#5d6b82;--paper:#fff;--wash:#eef2f6;display:grid;grid-template-columns:360px 1fr;height:100vh;height:100dvh;font-family:Barlow,system-ui,sans-serif;color:var(--ink);background:var(--paper)}
.mtl *{box-sizing:border-box}
.mtl h1,.mtl h2,.mtl p{margin:0}
.mtl button,.mtl input{font:inherit;color:inherit}
.mtl button{cursor:pointer;border:0;background:none}
.mtl :focus-visible{outline:3px solid #0083ca;outline-offset:2px}
.mtl-side{display:flex;flex-direction:column;gap:16px;padding:24px;min-height:0;overflow-y:auto;border-right:1px solid var(--wash)}
.mtl h1{font-size:44px;line-height:1;letter-spacing:-.02em}
.mtl h2{font-size:18px}
.mtl header p,.mtl-trip p,.mtl-place span{color:var(--muted)}
.mtl-side input{padding:10px 14px;border:0;border-radius:8px;background:var(--wash)}
.mtl-filters{display:flex;flex-wrap:wrap;gap:6px}
.mtl .mtl-filters button{display:flex;align-items:center;gap:6px;padding:5px 12px;border-radius:99px;background:var(--wash)}
.mtl .mtl-filters button[aria-pressed=true]{background:var(--ink);color:#fff}
.mtl-filters i{width:9px;height:9px;border-radius:50%}
.mtl-list{list-style:none;margin:0;padding:0;flex:1 0 180px;height:180px;overflow-y:auto}
.mtl-list li{display:flex;align-items:center;margin-bottom:4px;border-left:5px solid var(--line);border-radius:4px}
.mtl-list li.is-active{background:var(--wash)}
.mtl .mtl-place{flex:1;display:flex;flex-direction:column;text-align:left;padding:9px 12px}
.mtl .mtl-add{width:34px;height:34px;margin-right:4px;border-radius:50%;background:var(--wash);font-weight:700}
.mtl-list li.mtl-empty{border:0;color:var(--muted)}
.mtl-trip{border-top:2px solid var(--ink);padding-top:14px}
.mtl-trip ol{margin:8px 0;padding-left:20px}
.mtl .mtl-trip li button{padding:2px 0}
.mtl-main{position:relative;min-width:0;min-height:0}
.mtl-map{width:100%;height:100%}
.mtl .mtl-pin{width:18px;height:18px;padding:0;border:3px solid #fff;border-radius:50%;box-shadow:0 1px 6px #0005}
.mtl .mtl-pin.is-active{width:30px;height:30px;border-color:var(--ink)}
.mtl .mtl-reset,.mtl-detail,.mtl-error{position:absolute;background:var(--paper);box-shadow:0 4px 18px #14233b26}
.mtl .mtl-reset{top:16px;left:16px;padding:8px 14px;border-radius:8px}
.mtl-error{top:70px;left:16px;right:60px;padding:14px;border-radius:8px}
.mtl-detail{left:16px;bottom:40px;width:min(320px,calc(100% - 32px));padding:18px;border-top:6px solid;border-radius:10px}
.mtl-detail p{margin:6px 0 12px}
.mtl .mtl-detail button{padding:8px 14px;border-radius:8px;background:var(--ink);color:#fff}
@media(max-width:720px){.mtl{grid-template-columns:1fr;grid-template-rows:55% 45%}.mtl-main{order:-1}}
`;
