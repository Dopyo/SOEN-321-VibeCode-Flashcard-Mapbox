
import { useState } from "react";
import {
  Sparkles,
  BookOpen,
  ArrowRight,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  LoaderCircle,
  Layers,
  Brain,
  GraduationCap,
} from "lucide-react";

export default function App() {
  const [topic, setTopic] = useState("");
  const [activeTopic, setActiveTopic] = useState("");
  const [cards, setCards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateCards(e) {
    e?.preventDefault();

    if (!topic.trim() || loading) return;

    setLoading(true);
    setError("");
    setCards([]);
    setKnown([]);
    setCurrent(0);
    setFlipped(false);

    try {
      const response = await fetch("/api/flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topic: topic.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setCards(data.flashcards);
      setActiveTopic(topic.trim());
    } catch (err) {
      setError(err.message || "Unable to generate cards.");
    } finally {
      setLoading(false);
    }
  }

  function nextCard() {
    setFlipped(false);
    setCurrent((prev) => (prev + 1) % cards.length);
  }

  function previousCard() {
    setFlipped(false);
    setCurrent((prev) => (prev - 1 + cards.length) % cards.length);
  }

  function markKnown() {
    if (!known.includes(current)) {
      setKnown((prev) => [...prev, current]);
    }

    if (current < cards.length - 1) {
      nextCard();
    }
  }

  const progress = cards.length
    ? (known.length / cards.length) * 100
    : 0;

  return (
    <div className="app">
      <nav className="navbar">
        <a className="brand" href="/">
          <div className="brand-icon">
            <Brain size={21} />
          </div>
          <span>memorise<span className="brand-dot">.</span></span>
        </a>

        <div className="nav-label">
          <span className="status-dot" />
          AI STUDY SPACE
        </div>
      </nav>

      <main className="main">
        <section className="hero">
          <div className="eyebrow">
            <Sparkles size={14} />
            YOUR PERSONAL AI STUDY PARTNER
          </div>

          <h1>
            Study smarter.
            <br />
            <span>Remember more.</span>
          </h1>

          <p className="hero-description">
            Turn any topic into bite-sized flashcards.
            Learn at your own pace and make every study
            session count.
          </p>
        </section>

        <section className="generator">
          <form onSubmit={generateCards}>
            <label htmlFor="topic">WHAT ARE WE LEARNING TODAY?</label>

            <div className="input-row">
              <div className="input-wrapper">
                <BookOpen size={19} />
                <input
                  id="topic"
                  type="text"
                  placeholder="e.g. Human anatomy, World War II, Calculus..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  maxLength={200}
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className="generate-btn"
                disabled={!topic.trim() || loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin" size={18} />
                    Creating...
                  </>
                ) : (
                  <>
                    Generate <Sparkles size={17} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="suggestions">
            <span>Try:</span>
            {["Biology", "Psychology", "Physics", "History"].map(
              (item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTopic(item)}
                  disabled={loading}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </section>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {loading && (
          <div className="loading-state">
            <div className="loading-icon">
              <Sparkles size={28} />
            </div>
            <h3>Creating your flashcards...</h3>
            <p>Our AI is preparing five cards just for you.</p>
          </div>
        )}

        {!loading && cards.length > 0 && (
          <section className="study-section">
            <div className="study-heading">
              <div>
                <div className="section-kicker">
                  <Layers size={15} />
                  YOUR STUDY DECK
                </div>
                <h2>{activeTopic}</h2>
                <p>Five cards · AI-generated for you</p>
              </div>

              <button
                className="reset-btn"
                onClick={() => {
                  setCurrent(0);
                  setFlipped(false);
                  setKnown([]);
                }}
              >
                <RotateCcw size={15} />
                Restart
              </button>
            </div>

            <div className="progress-area">
              <div className="progress-label">
                <span>YOUR PROGRESS</span>
                <span>{known.length} / 5 mastered</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="card-counter">
              {cards.map((_, index) => (
                <button
                  key={index}
                  className={`counter-dot ${
                    index === current ? "active" : ""
                  } ${known.includes(index) ? "completed" : ""}`}
                  onClick={() => {
                    setCurrent(index);
                    setFlipped(false);
                  }}
                  aria-label={`Go to card ${index + 1}`}
                >
                  {known.includes(index) ? (
                    <Check size={13} />
                  ) : (
                    index + 1
                  )}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={`flashcard ${flipped ? "flipped" : ""}`}
              onClick={() => setFlipped(!flipped)}
              aria-label={
                flipped
                  ? "Show question"
                  : "Reveal answer"
              }
            >
              <div className="card-top">
                <span className="card-tag">
                  {flipped ? "ANSWER" : "QUESTION"}
                </span>
                <span className="card-number">
                  {String(current + 1).padStart(2, "0")} / 05
                </span>
              </div>

              <div className="card-content">
                <div className="card-symbol">
                  {flipped ? (
                    <Check size={25} />
                  ) : (
                    <Brain size={25} />
                  )}
                </div>

                <div className="card-text">
                  <span className="card-caption">
                    {flipped ? "HERE'S WHAT YOU NEED TO KNOW" : "TEST YOUR KNOWLEDGE"}
                  </span>
                  <h3>
                    {flipped
                      ? cards[current].answer
                      : cards[current].question}
                  </h3>
                </div>
              </div>

              <div className="card-bottom">
                <span>
                  {flipped
                    ? "Click to see the question"
                    : "Think about it, then reveal the answer"}
                </span>
                <span className="flip-hint">
                  <RotateCcw size={14} /> Flip card
                </span>
              </div>
            </button>

            <div className="card-controls">
              <button
                className="nav-btn"
                onClick={previousCard}
                disabled={current === 0}
              >
                <ChevronLeft size={19} />
                Previous
              </button>

              {!known.includes(current) ? (
                <button
                  className="master-btn"
                  onClick={markKnown}
                  disabled={!flipped}
                >
                  <Check size={17} />
                  I know this
                </button>
              ) : (
                <div className="mastered-label">
                  <Check size={16} /> Mastered
                </div>
              )}

              <button
                className="nav-btn"
                onClick={nextCard}
                disabled={current === cards.length - 1}
              >
                Next <ChevronRight size={19} />
              </button>
            </div>

            {known.length === 5 && (
              <div className="completion">
                <GraduationCap size={28} />
                <h3>Fantastic work!</h3>
                <p>You've mastered all five flashcards. Keep it up!</p>
              </div>
            )}

            <div className="regenerate">
              <span>Want a fresh set of questions?</span>
              <button onClick={generateCards} disabled={loading}>
                <Sparkles size={15} /> Generate new cards
              </button>
            </div>
          </section>
        )}

        {!loading && cards.length === 0 && !error && (
          <section className="empty-state">
            <div className="empty-illustration">
              <div className="floating-card card-one">
                <span>Q</span>
                <div />
                <div />
              </div>
              <div className="floating-card card-two">
                <Sparkles size={22} />
              </div>
              <div className="empty-book">
                <BookOpen size={37} />
              </div>
            </div>

            <h3>Your next study session starts here</h3>
            <p>
              Enter a subject above and let AI create
              your personalized flashcard deck.
            </p>

            <div className="feature-row">
              <span><Sparkles size={14} /> AI-powered</span>
              <span><Layers size={14} /> 5 flashcards</span>
              <span><Brain size={14} /> Active recall</span>
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <span>memorise. © 2026</span>
        <span>Made for curious minds <span className="heart">♥</span></span>
      </footer>
    </div>
  );
}
