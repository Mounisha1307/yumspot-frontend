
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

  const [authMode, setAuthMode] = useState(null);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("yumspotUser")) || null;
    } catch {
      return null;
    }
  });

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

  function openAuth(mode) {
    setAuthMode(mode);
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
    setAuthMessage("");
  }

  async function handleAuthSubmit(e) {
    e.preventDefault();

    if (authLoading) return;

    setAuthLoading(true);
    setAuthMessage("");

    try {
      const endpoint =
        authMode === "signup" ? "/api/signup" : "/api/login";

      const body =
        authMode === "signup"
          ? {
              name: authName.trim(),
              email: authEmail.trim(),
              password: authPassword
            }
          : {
              email: authEmail.trim(),
              password: authPassword
            };

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.message || "Authentication failed."
        );
      }

      if (authMode === "signup") {
        setAuthMode("login");
        setAuthPassword("");
        setAuthMessage(
          data.message || "Account created successfully! Please login."
        );
      } else {
        if (!data.token || !data.user) {
          throw new Error("Login response is missing account details.");
        }

        localStorage.setItem("yumspotToken", data.token);
        localStorage.setItem("yumspotUser", JSON.stringify(data.user));

        setLoggedInUser(data.user);
        setAuthMessage("Login successful! Welcome to YumSpot 💜");
        setAuthMode(null);
      }
    } catch (err) {
      setAuthMessage(err.message || "Something went wrong.");
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("yumspotToken");
    localStorage.removeItem("yumspotUser");
    setLoggedInUser(null);
    setAuthMessage("");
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

        <div className="nav-auth">
          {loggedInUser ? (
            <>
              <span style={{ color: "#8064a8", fontWeight: "600" }}>
                Hi, {loggedInUser.name || "Food Lover"} 💜
              </span>

              <button
                type="button"
                onClick={logout}
                style={authButtonStyle}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openAuth("login")}
                style={authButtonStyle}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => openAuth("signup")}
                style={signupButtonStyle}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </nav>

      {/* AUTHENTICATION POPUP */}
      {authMode && (
        <div
          style={modalOverlayStyle}
          onClick={() => setAuthMode(null)}
        >
          <div
            style={modalStyle}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAuthMode(null)}
              style={closeButtonStyle}
            >
              ✕
            </button>

            <div style={{ textAlign: "center" }}>
              <h2 style={{ color: "#8064a8", marginBottom: 8 }}>
                🍽️ YumSpot
              </h2>

              <h2 style={{ color: "#302044" }}>
                {authMode === "signup"
                  ? "Create Your Account"
                  : "Welcome Back!"}
              </h2>

              <p style={{ color: "#766d80" }}>
                {authMode === "signup"
                  ? "Join YumSpot and discover delicious food."
                  : "Login to continue your food journey."}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {authMode === "signup" && (
                <input
                  style={authInputStyle}
                  type="text"
                  placeholder="Your Name"
                  value={authName}
                  onChange={e => setAuthName(e.target.value)}
                  required
                />
              )}

              <input
                style={authInputStyle}
                type="email"
                placeholder="Email Address"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                required
              />

              <input
                style={authInputStyle}
                type="password"
                placeholder="Password"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                minLength={6}
                required
              />

              <button
                type="submit"
                style={{
                  ...authSubmitStyle,
                  opacity: authLoading ? 0.7 : 1
                }}
                disabled={authLoading}
              >
                {authLoading
                  ? "Please wait..."
                  : authMode === "signup"
                    ? "Create Account"
                    : "Login"}
              </button>
            </form>

            {authMessage && (
              <p style={{
                color: "#8064a8",
                textAlign: "center",
                marginTop: 15
              }}>
                {authMessage}
              </p>
            )}

            <p style={{ textAlign: "center", color: "#766d80" }}>
              {authMode === "signup"
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() =>
                  openAuth(authMode === "signup" ? "login" : "signup")
                }
                style={switchAuthStyle}
              >
                {authMode === "signup" ? " Login" : " Sign Up"}
              </button>
            </p>
          </div>
        </div>
      )}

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

      {/* FOOD SEARCH */}
      <section className="discovery-layout" id="explore">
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

        <div className="live-results">
          <span className="eyebrow">DISCOVER NEAR YOU</span>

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

      {/* AI ASSISTANT */}
      <section className="ai-section" id="assistant">
        <div className="ai-intro">
          <div className="robot-circle">
            <span>🤖</span>
            <i>✨</i>
          </div>

          <span className="eyebrow">YOUR SMART FOOD BUDDY</span>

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
            <span className="eyebrow">A LITTLE FOOD INSPIRATION</span>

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

const authButtonStyle = {
  padding: "10px 22px",
  border: "1px solid #b99ad8",
  borderRadius: "25px",
  background: "white",
  color: "#8064a8",
  cursor: "pointer",
  fontWeight: "600"
};

const signupButtonStyle = {
  padding: "10px 22px",
  border: "none",
  borderRadius: "25px",
  background: "#b99ad8",
  color: "white",
  cursor: "pointer",
  fontWeight: "600"
};

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(35, 20, 45, 0.55)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 9999,
  padding: "15px"
};

const modalStyle = {
  position: "relative",
  background: "#fffaff",
  width: "100%",
  maxWidth: "420px",
  padding: "35px 28px",
  borderRadius: "22px",
  boxShadow: "0 15px 50px rgba(40,20,60,0.2)"
};

const closeButtonStyle = {
  position: "absolute",
  top: "15px",
  right: "18px",
  border: "none",
  background: "transparent",
  fontSize: "20px",
  cursor: "pointer",
  color: "#8064a8"
};

const authInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px",
  marginTop: "14px",
  border: "1px solid #ddcce9",
  borderRadius: "10px",
  outline: "none",
  fontSize: "14px",
  background: "white"
};

const authSubmitStyle = {
  width: "100%",
  padding: "13px",
  marginTop: "20px",
  border: "none",
  borderRadius: "25px",
  background: "#b99ad8",
  color: "white",
  fontWeight: "bold",
  fontSize: "15px",
  cursor: "pointer"
};

const switchAuthStyle = {
  border: "none",
  background: "transparent",
  color: "#8064a8",
  fontWeight: "bold",
  cursor: "pointer"
};
