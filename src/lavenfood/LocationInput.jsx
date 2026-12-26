import { useEffect, useId, useState } from "react";
import { api } from "./useRestaurantSearch";

const newToken = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// value = { text, placeId }. Pass your existing input's className to keep your design.
export default function LocationInput({ value, onChange, className = "field", placeholder = "City, village, area or PIN code" }) {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [session, setSession] = useState(newToken);
  const listId = useId();

  useEffect(() => {
    if (!open || value.text.trim().length < 2) return setItems([]);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await api("autocomplete", { input: value.text, session }, controller.signal);
        setItems(data.suggestions);
        setActive(-1);
      } catch {
        setItems([]); // typing and searching still work without suggestions
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [value.text, open, session]);

  const pick = (item) => {
    onChange(item);
    setOpen(false);
    setSession(newToken());
  };

  const onKeyDown = (e) => {
    if (!open || !items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => (i + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => (i <= 0 ? items.length - 1 : i - 1)); }
    else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active]); }
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="location">
      <input
        className={className}
        value={value.text}
        placeholder={placeholder}
        aria-label="Location"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        autoComplete="off"
        onChange={(e) => { onChange({ text: e.target.value, placeId: "" }); setOpen(true); }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="suggestions">
          {items.map((item, i) => (
            <li key={item.placeId} role="option" aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); pick(item); }}>
              {item.text}
            </li>
          ))}
          <li className="credit">Google Maps</li>
        </ul>
      )}
    </div>
  );
}
