
import { useState } from "react";

const API = "https://yumspot-server-1kxt.onrender.com";

export default function App() {
  const [food, setFood] = useState("");
  const [location, setLocation] = useState("");
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const [language, setLanguage] = useState("English");
  const [message, setMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // RESTAURANT SEARCH
  async function searchRestaurants(e) {
    e.preventDefault();

    if (!food.trim() || !location.trim()) {
      setError("Please enter both food and location.");
      return;
    }

    setLoading(true);
    setError("");
    setRestaurants([]);
    setSearched(true);

    try {
      const url = `${API}/api/search?food=${encodeURIComponent(food)}&location=${encodeURIComponent(location)}`;

      const response = await fetch(url);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Search failed.");
      }

      setRestaurants(data.results || []);

      if (!data.results?.length) {
        setError("No restaurants found. Try another food or location.");
      }
    } catch (err) {
      setError(err.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  }

  // YUMSPOT AI CHAT
  async function sendMessage(e) {
    e.preventDefault();

    if (!message.trim() || chatLoading) return;

    const userMessage = message.trim();

    setChatMessages(prev => [
      ...prev,
      { role: "user", text: userMessage }
    ]);

    setMessage("");
    setChatLoading(true);
    setChatError("");

    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          language
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      setChatMessages(prev => [
        ...prev,
        { role: "ai", text: data.reply }
      ]);
    } catch (err) {
      setChatError(err.message || "Unable to connect to AI.");
    } finally {
      setChatLoading(false);
    }
  }

  function askAI(text) {
    setMessage(text);
  }

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <a className="logo" href="#home">
          🍽️ YumSpot<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#explore">Explore</a>
          <a href="#assistant">AI Assistant</a>
          <a href="#about">About</a>
        </div>

        <a className="nav-button" href="#assistant">
          Ask AI ✨
        </a>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="hero-content">
          <div className="hero-tag">
            ✨ YOUR PERSONAL FOOD DISCOVERY APP
          </div>

          <h1>
            Find food that
            <br />
            makes you <span>happy!</span>
          </h1>

          <p>
            Craving something delicious? Discover amazing restaurants,
            explore tasty food and let AI find your next favourite bite.
          </p>

          <a href="#explore" className="hero-button">
            Explore Food <span>→</span>
          </a>

          <div className="hero-note">
            <span>💜</span> Discover • Explore • Enjoy
          </div>
        </div>

        {/* TOP BIRYANI IMAGE */}
        <div className="hero-image-wrap">
          <img
            className="hero-food-image"
            src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_400/RX_THUMBNAIL/IMAGES/VENDOR/2026/2/9/ba45a744-ebcc-41e5-ac7c-5fb484a62fee_1002315.jpg"
            alt="Delicious Biryani"
          />

          <div className="image-label">
            <span>🍛</span>
            <div>
              <strong>Food made with love</strong>
              <small>Discover your next favourite</small>
            </div>
          </div>

          <div className="floating-heart">💗</div>
        </div>

      </section>

      {/* FOOD SEARCH + RESTAURANT RESULTS */}
      <section className="discovery-layout" id="explore">

        {/* LEFT SEARCH PANEL */}
        <div className="search-panel">
          <span className="eyebrow">
            YOUR FOOD JOURNEY STARTS HERE
          </span>

          <h2>
            Find Your <span>Cravings!</span>
          </h2>

          <p>
            Tell us what you love. We'll find delicious places near you.
          </p>

          <form className="search-box" onSubmit={searchRestaurants}>
            <input
              type="text"
              placeholder="🍕 What are you craving?"
              value={food}
              onChange={e => setFood(e.target.value)}
            />

            <input
              type="text"
              placeholder="📍 Enter your location"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Find Food →"}
            </button>
          </form>
        </div>

        {/* RIGHT RESULTS PANEL */}
        <div className="live-results">
          <span className="eyebrow">
            DISCOVER NEAR YOU
          </span>

          <h2>
            {searched ? "Your Food Results" : "Restaurant Results"}
          </h2>

          {error && <p className="error">{error}</p>}

          {loading && (
            <p className="loading-text">
              Finding delicious places for you... 🍽️
            </p>
          )}

          {!loading && restaurants.length === 0 && !error && (
            <div className="empty-results">
              <span>🍜</span>
              <h3>Your food discoveries appear here!</h3>
              <p>Search your favourite food to get started.</p>
            </div>
          )}

          <div className="results">
            {restaurants.map(r => (
              <div className="restaurant" key={r.id}>
                {r.photo && (
                  <img
                    src={
                      r.photo.match(/\((https?:\/\/[^)]+)\)/)?.[1] || r.photo
                    }
                    alt={r.name}
                    onError={e => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                )}

                <div className="restaurant-details">
                  <h3>{r.name}</h3>
                  <p>📍 {r.address}</p>

                  <p>
                    ⭐ {r.rating ?? "No rating"}
                    {r.reviewCount
                      ? ` (${r.reviewCount} reviews)`
                      : ""}
                  </p>

                  <p>
                    {r.openNow === true
                      ? "🟢 Open now"
                      : r.openNow === false
                      ? "🔴 Closed"
                      : "Opening status unavailable"}
                  </p>

                  {r.mapsUrl && (
                    <a
                      href={
                        r.mapsUrl.match(/\((https?:\/\/[^)]+)\)/)?.[1]
                        || r.mapsUrl
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      View on Map ↗
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* YUMSPOT AI ASSISTANT */}
      <section className="ai-section" id="assistant">

        <div className="ai-intro">
          <div className="robot-circle">
            <span>🤖</span>
            <i>✨</i>
          </div>

          <span className="eyebrow">
            YOUR SMART FOOD BUDDY
          </span>

          <h2>
            Meet YumSpot <span>AI!</span>
          </h2>

          <p>
            Not sure what to eat? Tell me your cravings, budget or food
            preferences. I'll help you find something delicious!
          </p>

          <div className="ai-points">
            <span>💜 Smart food ideas</span>
            <span>🍽️ Budget suggestions</span>
            <span>🌍 Multiple languages</span>
          </div>
        </div>

        {/* AI CHAT CARD */}
        <div className="ai-chat-card">

          <div className="chat-header">
            <div className="chat-avatar">🤖</div>

            <div>
              <h3>YumSpot AI</h3>
              <span>
                <i></i> Your food buddy is online
              </span>
            </div>

            <span className="chat-sparkle">✦</span>
          </div>

          {/* LANGUAGE SELECTION */}
          <div className="chat-language">
            <label htmlFor="language">Chat language</label>

            <select
              id="language"
              value={language}
              onChange={e => setLanguage(e.target.value)}
            >
              <option value="English">🇬🇧 English</option>
              <option value="Telugu">తెలుగు</option>
              <option value="Tamil">தமிழ்</option>
              <option value="Hindi">हिंदी</option>
              <option value="Malayalam">മലയാളം</option>
              <option value="Kannada">ಕನ್ನಡ</option>
            </select>
          </div>

          {/* CHAT MESSAGES */}
          <div className="chat-messages">
            {chatMessages.length === 0 && (
              <div className="chat-welcome">
                <div className="welcome-emoji">👋</div>
                <strong>Hey there, food lover!</strong>
                <p>
                  What delicious thing can I help you find today?
                </p>
              </div>
            )}

            {chatMessages.map((msg, index) => (
              <div
                key={index}
                className={`chat-message ${msg.role}`}
              >
                <strong>
                  {msg.role === "user" ? "You" : "🤖 YumSpot AI"}
                </strong>
                <p>{msg.text}</p>
              </div>
            ))}

            {chatLoading && (
              <div className="chat-message ai">
                <strong>🤖 YumSpot AI</strong>
                <p>Cooking up an answer... ✨</p>
              </div>
            )}
          </div>

          {/* QUICK PROMPTS */}
          <div className="quick-prompts">
            <button
              type="button"
              onClick={() => askAI("Suggest tasty food under ₹100")}
            >
              ₹100 budget
            </button>

            <button
              type="button"
              onClick={() => askAI("Suggest healthy food")}
            >
              Healthy food
            </button>

            <button
              type="button"
              onClick={() => askAI("Suggest vegetarian food")}
            >
              Veg food
            </button>
          </div>

          {chatError && <p className="error">{chatError}</p>}

          {/* CHAT INPUT */}
          <form className="chat-input" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Ask me anything about food..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              disabled={chatLoading}
            />

            <button
              type="submit"
              disabled={chatLoading || !message.trim()}
            >
              ➤
            </button>
          </form>

          <p className="chat-footnote">
            ✨ Powered by YumSpot AI
          </p>

        </div>
      </section>

      {/* FEATURED FOOD */}
      <section className="featured-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              A LITTLE FOOD INSPIRATION
            </span>

            <h2>
              Cravings of the day <span>💗</span>
            </h2>

            <p>
              Some delicious ideas to make your day better.
            </p>
          </div>
        </div>

        <div className="featured-grid">

          <div className="featured-card">
            <img
              src="https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_400/RX_THUMBNAIL/IMAGES/VENDOR/2026/2/9/ba45a744-ebcc-41e5-ac7c-5fb484a62fee_1002315.jpg"
              alt="Biryani"
            />
            <div className="featured-info">
              <h3>Delicious Biryani</h3>
              <p>For your spicy cravings 🍛</p>
            </div>
          </div>

          <div className="featured-card">
            <img
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=700"
              alt="Pizza"
            />
            <div className="featured-info">
              <h3>Cheesy Pizza</h3>
              <p>A slice of happiness 🍕</p>
            </div>
          </div>

          <div className="featured-card">
            <img
              src="https://images.unsplash.com/photo-1551024506-0bccd828d307?w=700"
              alt="Dessert"
            />
            <div className="featured-info">
              <h3>Sweet Treats</h3>
              <p>Save room for dessert 🍰</p>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer id="about">
        <div className="footer-logo">
          🍽️ YumSpot<span>.</span>
        </div>

        <p>Good food. Great mood. Always.</p>

        <p className="copyright">
          Made with ❤️ by YumSpot
        </p>
      </footer>

    </div>
  );
}
