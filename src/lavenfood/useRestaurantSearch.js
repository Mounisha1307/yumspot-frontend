import { useCallback, useMemo, useRef, useState } from "react";

export async function api(path, params, signal) {
  const res = await fetch(`/api/${path}?${new URLSearchParams(params)}`, { signal });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new Error(data?.error || "Server is not responding. Is it running?");
  return data;
}

// Straight-line distance in km (haversine)
function distanceKm(a, b) {
  if (!a || !b) return null;
  const rad = (d) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(b.latitude - a.latitude) / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) *
    Math.sin(rad(b.longitude - a.longitude) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export function useRestaurantSearch() {
  const [raw, setRaw] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [position, setPosition] = useState(null);
  const [gpsDenied, setGpsDenied] = useState(false);
  const request = useRef(null);

  // The user's position stays in the browser; it is never sent to the server.
  const locate = useCallback(() => {
    if (!navigator.geolocation) return setGpsDenied(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        setGpsDenied(false);
      },
      () => setGpsDenied(true),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  const search = useCallback(async ({ food, location, placeId }) => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setRaw([]);
    setMeta(null);
    if (!food.trim() || !location.trim()) {
      setLoading(false);
      return setError("Enter both a food item and a location.");
    }
    setLoading(true);
    locate(); // does not block the search
    try {
      const data = await api("search",
        { food, location, ...(placeId && { placeId }) }, controller.signal);
      setRaw(data.results);
      setMeta({ food: data.food, location: data.location });
    } catch (e) {
      if (e.name !== "AbortError") setError(e.message);
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }, [locate]);

  const restaurants = useMemo(
    () => raw.map((r) => ({ ...r, distanceKm: distanceKm(position, r.location) })),
    [raw, position]
  );

  return { restaurants, meta, loading, error, gpsDenied, search };
}
