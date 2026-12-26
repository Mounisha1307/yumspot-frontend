import { useState } from "react";
import LocationInput from "./LocationInput";
import RestaurantCard from "./RestaurantCard";
import Navbar from "./Navbar";
import "./theme.css";
import { useRestaurantSearch } from "./useRestaurantSearch";

export default function RestaurantSearch() {
  const [food, setFood] = useState("");
  const [place, setPlace] = useState({ text: "", placeId: "" });
  const { restaurants, meta, loading, error, gpsDenied, search } = useRestaurantSearch();

  const submit = (e) => {
    e.preventDefault();
    search({ food, location: place.text, placeId: place.placeId });
  };

  return (
    <>
      <Navbar />
      <main className="page">
      <section className="hero">
      <h1>Find your next favourite meal</h1>
      <p>Search any dish in any city, town, village or PIN code in India.</p>
      <form className="search-bar" onSubmit={submit}>
        <input className="field" value={food} onChange={(e) => setFood(e.target.value)}
          placeholder="Any food: biryani, dosa, pizza..." aria-label="Food item" maxLength={80} />
        <LocationInput value={place} onChange={setPlace} />
        <button className="btn btn-solid" type="submit" disabled={loading}>{loading ? "Searching..." : "Search"}</button>
      </form>
      </section>

      {loading && <p className="message" role="status">Finding restaurants...</p>}
      {error && <p className="message" role="alert">{error}</p>}
      {meta && restaurants.length === 0 && (
        <p className="message">No restaurants found for "{meta.food}" near {meta.location}. Try another dish or a bigger area.</p>
      )}
      {restaurants.length > 0 && (
        <>
          <h2 className="results-title">Top {restaurants.length} for "{meta.food}" near {meta.location}</h2>
          {gpsDenied && <p className="message">Turn on location permission to see distances.</p>}
          <div className="restaurant-grid">
            {restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}
          </div>
          <p><small>Google Maps</small></p>
        </>
      )}
    </main>
    </>
  );
}
