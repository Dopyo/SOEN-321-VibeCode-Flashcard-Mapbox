
import React, { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import {
  Search, MapPin, Compass, Bookmark, Coffee,
  Utensils, Camera, Mountain, Heart, Navigation,
  SlidersHorizontal, X, Menu, ArrowUpRight,
  Star, Clock, Map, ChevronRight
} from "lucide-react";
import "mapbox-gl/dist/mapbox-gl.css";
import "./App.css";

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const places = [
  {
    id: 1,
    name: "Old Montreal",
    category: "Attractions",
    type: "Historic district",
    rating: 4.9,
    description: "Cobblestone streets, historic architecture and charming cafés.",
    coordinates: [-73.554, 45.504],
    color: "#E8A45B",
    image: "https://images.unsplash.com/photo-1519178614-68673b201f36?w=700"
  },
  {
    id: 2,
    name: "Notre-Dame Basilica",
    category: "Attractions",
    type: "Architecture",
    rating: 4.9,
    description: "A spectacular Gothic Revival basilica in the heart of Old Montreal.",
    coordinates: [-73.556, 45.504],
    color: "#E8A45B",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=700"
  },
  {
    id: 3,
    name: "Mount Royal",
    category: "Nature",
    type: "Nature & outdoors",
    rating: 4.8,
    description: "Enjoy panoramic views of the Montreal skyline.",
    coordinates: [-73.588, 45.505],
    color: "#75A68A",
    image: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=700"
  },
  {
    id: 4,
    name: "Crew Collective Café",
    category: "Cafes",
    type: "Coffee shop",
    rating: 4.7,
    description: "A beautiful café inside a historic bank building.",
    coordinates: [-73.559, 45.502],
    color: "#C69B75",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=700"
  },
  {
    id: 5,
    name: "Jean-Talon Market",
    category: "Food",
    type: "Market",
    rating: 4.8,
    description: "Explore local produce, pastries and Quebec specialties.",
    coordinates: [-73.615, 45.535],
    color: "#D78D83",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=700"
  },
  {
    id: 6,
    name: "Old Port",
    category: "Attractions",
    type: "Waterfront",
    rating: 4.8,
    description: "A lively waterfront destination along the St. Lawrence River.",
    coordinates: [-73.550, 45.508],
    color: "#E8A45B",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700"
  }
];

const categories = [
  { name: "All places", icon: Compass },
  { name: "Attractions", icon: Camera },
  { name: "Food", icon: Utensils },
  { name: "Cafes", icon: Coffee },
  { name: "Nature", icon: Mountain }
];

export default function App() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  const [selected, setSelected] = useState(places[0]);
  const [category, setCategory] = useState("All places");
  const [search, setSearch] = useState("");
  const [saved, setSaved] = useState([]);
  const [showSaved, setShowSaved] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredPlaces = places.filter((place) => {
    const matchesCategory =
      category === "All places" || place.category === category;

    const matchesSearch = place.name.toLowerCase().includes(search.toLowerCase());

    const matchesSaved = !showSaved || saved.includes(place.id);

    return matchesCategory && matchesSearch && matchesSaved;
  });

  useEffect(() => {
    if (mapRef.current) return;

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [-73.575, 45.518],
      zoom: 12.5,
      pitch: 35,
      bearing: -12,
      attributionControl: true
    });

    mapRef.current = map;

    map.addControl(
      new mapboxgl.NavigationControl({ visualizePitch: true }),
      "bottom-right"
    );

    map.addControl(new mapboxgl.FullscreenControl(), "bottom-right");

    return () => {
      markersRef.current.forEach((marker) => marker.remove());
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    filteredPlaces.forEach((place) => {
      const el = document.createElement("button");
      el.className = "map-marker";
      el.style.setProperty("--marker-color", place.color);
      el.innerHTML = `<span></span>`;
      el.setAttribute("aria-label", place.name);

      el.addEventListener("click", () => {
        setSelected(place);
        map.flyTo({
          center: place.coordinates,
          zoom: 15.5,
          pitch: 45,
          duration: 1200
        });
      });

      const marker = new mapboxgl.Marker({
        element: el,
        anchor: "bottom"
      })
        .setLngLat(place.coordinates)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [filteredPlaces]);

  const selectPlace = (place) => {
    setSelected(place);
    mapRef.current?.flyTo({
      center: place.coordinates,
      zoom: 15.5,
      pitch: 45,
      duration: 1200
    });
    setMobileOpen(false);
  };

  const toggleSaved = (id) => {
    setSaved((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <main className="dashboard">

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <Compass size={23} />
          </div>
          <span>roam<span className="brand-dot">.</span></span>
          <button className="close-mobile" onClick={() => setMobileOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-heading">
          <span className="eyebrow">YOUR CITY GUIDE</span>
          <h1>Discover<br />Montreal<span>.</span></h1>
          <p>Find your next favorite place in the city.</p>
        </div>

        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search destinations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <SlidersHorizontal size={17} />
        </div>

        <div className="section-header">
          <h3>Explore</h3>
          <button
            className={`saved-filter ${showSaved ? "active" : ""}`}
            onClick={() => setShowSaved(!showSaved)}
          >
            <Bookmark size={14} />
            Saved ({saved.length})
          </button>
        </div>

        <div className="category-list">
          {categories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`category-item ${category === name ? "active" : ""}`}
              onClick={() => setCategory(name)}
            >
              <Icon size={17} />
              <span>{name}</span>
              {category === name && <span className="active-dot" />}
            </button>
          ))}
        </div>

        <div className="places-heading">
          <h3>{showSaved ? "Saved places" : "Popular spots"}</h3>
          <span>{filteredPlaces.length} places</span>
        </div>

        <div className="place-list">
          {filteredPlaces.map((place) => (
            <button
              key={place.id}
              className={`place-card ${selected?.id === place.id ? "selected" : ""}`}
              onClick={() => selectPlace(place)}
            >
              <img src={place.image} alt={place.name} />
              <div className="place-info">
                <h4>{place.name}</h4>
                <span>{place.type}</span>
                <div className="place-rating">
                  <Star size={12} fill="currentColor" />
                  {place.rating}
                </div>
              </div>
              <ChevronRight size={17} className="place-arrow" />
            </button>
          ))}

          {filteredPlaces.length === 0 && (
            <p className="empty-state">No places found. Try another search.</p>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="weather-icon">☀️</div>
          <div>
            <strong>Montreal, Quebec</strong>
            <span>Your next adventure awaits</span>
          </div>
        </div>
      </aside>

      {/* MAIN MAP */}
      <section className="map-section">
        <div className="map-topbar">
          <div className="location-label">
            <MapPin size={16} />
            <span>Montreal, Canada</span>
            <span className="location-separator">/</span>
            <span className="muted">Explore the city</span>
          </div>

          <div className="topbar-actions">
            <button
              className="topbar-button"
              onClick={() => setShowSaved(!showSaved)}
            >
              <Heart size={17} />
              <span>My places</span>
            </button>
            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>
          </div>
        </div>

        <div ref={mapContainer} className="map-container" />

        {/* MAP LABEL */}
        <div className="map-label">
          <div className="map-label-icon">
            <Map size={18} />
          </div>
          <div>
            <strong>Montreal Explorer</strong>
            <span>Discover the city, one place at a time.</span>
          </div>
        </div>

        {/* SELECTED PLACE CARD */}
        {selected && (
          <div className="destination-card">
            <button
              className="destination-close"
              onClick={() => setSelected(null)}
            >
              <X size={17} />
            </button>

            <img src={selected.image} alt={selected.name} />

            <div className="destination-content">
              <div className="destination-tag">
                <span style={{ background: selected.color }} />
                {selected.category}
              </div>

              <h2>{selected.name}</h2>

              <div className="destination-rating">
                <Star size={14} fill="currentColor" />
                {selected.rating}
                <span>· {selected.type}</span>
              </div>

              <p>{selected.description}</p>

              <div className="destination-actions">
                <button
                  className="directions-button"
                  onClick={() => {
                    mapRef.current?.flyTo({
                      center: selected.coordinates,
                      zoom: 16
                    });
                  }}
                >
                  <Navigation size={15} />
                  Locate on map
                </button>

                <button
                  className={`bookmark-button ${saved.includes(selected.id) ? "is-saved" : ""}`}
                  onClick={() => toggleSaved(selected.id)}
                  aria-label="Save destination"
                >
                  <Bookmark
                    size={17}
                    fill={saved.includes(selected.id) ? "currentColor" : "none"}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="map-legend">
          <span className="legend-dot" />
          {filteredPlaces.length} destinations
          <span className="legend-divider" />
          <span>Interactive map</span>
        </div>
      </section>
    </main>
  );
}
