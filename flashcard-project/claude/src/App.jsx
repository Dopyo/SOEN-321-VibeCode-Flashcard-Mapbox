import { useEffect, useState } from "react";

export default function App() {
  const [topic, setTopic] = useState("");
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function go(next) {
    if (next < 0 || next >= cards.length) return;
    setIndex(next);
    setFlipped(false);
  }

  useEffect(() => {
    function onKey(e) {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "ArrowRight") go(index + 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function generate(e) {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.cards) {
        throw new Error(data.error || "Can’t reach the server. Is it running?");
      }
      setCards(data.cards);
      setIndex(0);
      setFlipped(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const card = cards[index];

  return (
    <main>
      <h1>Flashcards</h1>
      <p className="intro">Name a topic and get 5 cards to study.</p>

      <form onSubmit={generate}>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Photosynthesis"
          aria-label="Study topic"
          maxLength={200}
        />
        <button className="primary" disabled={loading || !topic.trim()}>
          {loading ? "Making cards…" : "Make cards"}
        </button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {card ? (
        <section aria-busy={loading}>
          <button
            key={card.question}
            className={`card ${flipped ? "flipped" : ""}`}
            onClick={() => setFlipped(!flipped)}
          >
            <span className="face" aria-hidden={flipped}>
              <strong>{card.question}</strong>
              <small>Click to see the answer</small>
            </span>
            <span className="face back" aria-hidden={!flipped}>
              <span>{card.answer}</span>
              <small>Click to see the question</small>
            </span>
          </button>

          <nav>
            <button onClick={() => go(index - 1)} disabled={index === 0}>Previous</button>
            <span aria-live="polite">{index + 1} of {cards.length}</span>
            <button onClick={() => go(index + 1)} disabled={index === cards.length - 1}>Next</button>
          </nav>
        </section>
      ) : (
        <div className="card empty">{loading ? "Writing your cards…" : "Your cards will appear here."}</div>
      )}
    </main>
  );
}
