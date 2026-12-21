import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { links } from "../lib/format";
import { SearchIcon } from "./Icons";
import "./SearchBar.css";

export default function SearchBar({ compact = false, autoFocus = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const current = new URLSearchParams(location.search).get("q") || "";
  const [q, setQ] = useState(current);

  useEffect(() => setQ(current), [current]);

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    navigate(term ? links.search(term) : links.products);
  };

  return (
    <form
      role="search"
      className={`search${compact ? " search-compact" : ""}`}
      onSubmit={submit}
    >
      <label className="search-field">
        {!compact && <span className="search-label">What do you need?</span>}
        <input
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={compact ? "Search products and shops" : "Rice, tomatoes, Milo, a phone charger…"}
          aria-label="Search products, shops and markets"
          autoComplete="off"
          enterKeyHint="search"
          autoFocus={autoFocus}
        />
      </label>
      <button type="submit" className="search-btn" aria-label="Search">
        <SearchIcon size={compact ? 14 : 18} />
        {!compact && <span className="search-btn-text">Search</span>}
      </button>
    </form>
  );
}
