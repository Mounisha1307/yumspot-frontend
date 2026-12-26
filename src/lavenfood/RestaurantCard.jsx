import { useState } from "react";

const PRICE = {
  PRICE_LEVEL_FREE: "Free",
  PRICE_LEVEL_INEXPENSIVE: "₹",
  PRICE_LEVEL_MODERATE: "₹₹",
  PRICE_LEVEL_EXPENSIVE: "₹₹₹",
  PRICE_LEVEL_VERY_EXPENSIVE: "₹₹₹₹",
};

// Only Google place IDs are saved, in this browser.
const STORE = "lavenfood-favourites";
function saved() {
  try {
    const ids = JSON.parse(localStorage.getItem(STORE));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export default function RestaurantCard({ restaurant: r }) {
  const [favourite, setFavourite] = useState(() => saved().includes(r.id));
  const place = encodeURIComponent(`${r.name}, ${r.address}`);
  const id = encodeURIComponent(r.id);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${place}&query_place_id=${id}`;
  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${place}&destination_place_id=${id}`;

  const toggle = () => {
    const next = !favourite;
    setFavourite(next);
    const ids = saved().filter((x) => x !== r.id);
    try {
      localStorage.setItem(STORE, JSON.stringify(next ? [...ids, r.id] : ids));
    } catch {
      // Storage blocked: the heart still works until the page is reloaded.
    }
  };

  return (
    <article className="restaurant-card">
      <div className="photo">
        {r.photo
          ? <img src={r.photo} alt={r.name} loading="lazy" />
          : <span className="no-photo">No photo available</span>}
        <button type="button" className="favourite" onClick={toggle}
          aria-pressed={favourite} aria-label={`Favourite ${r.name}`}>
          {favourite ? "♥" : "♡"}
        </button>
      </div>
      {r.photoCredits.length > 0 && (
        <small className="photo-credit">
          Photo:{" "}
          {r.photoCredits.map((c) => (
            <a key={c.name} href={c.url} target="_blank" rel="noreferrer">{c.name}</a>
          ))}
        </small>
      )}
      <div className="card-body">
        <h3>{r.name}</h3>
        {r.rating ? (
          <p>
            <span className="stars" aria-hidden="true">
              ★★★★★<b style={{ width: `${(r.rating / 5) * 100}%` }}>★★★★★</b>
            </span>{" "}
            <strong>{r.rating.toFixed(1)}</strong> ({r.reviewCount.toLocaleString("en-IN")} reviews)
          </p>
        ) : <p>Not rated yet</p>}
        <div className="chips">
          {r.distanceKm != null && <span className="chip">{r.distanceKm.toFixed(1)} km straight line</span>}
          {PRICE[r.priceLevel] && <span className="chip">{PRICE[r.priceLevel]}</span>}
          {r.openNow != null && <span className="chip">{r.openNow ? "Open now" : "Closed now"}</span>}
          {r.nearby && <span className="chip">Nearby area</span>}
        </div>
        <p>{r.address}</p>
        {r.weekdayHours.length > 0 ? (
          <details>
            <summary>Opening hours</summary>
            {r.weekdayHours.map((h) => <div key={h}>{h}</div>)}
          </details>
        ) : <p>Opening hours not available</p>}
        <div className="card-actions">
          <a className="btn btn-ghost" href={mapUrl} target="_blank" rel="noreferrer">View on Map</a>
          <a className="btn btn-solid" href={dirUrl} target="_blank" rel="noreferrer">Get Directions</a>
        </div>
      </div>
    </article>
  );
}
