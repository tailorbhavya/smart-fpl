import { useEffect, useId, useState } from "react";

// Search box with a dropdown list. Works with mouse and keyboard (arrows, Enter, Escape).
export default function PlayerSearch({
  players = [],
  selected,
  onSelect,
  excludeId,
  placeholder = "Search for a player...",
  ariaLabel = "Search for a player",
}) {
  const listId = useId();
  const [query, setQuery] = useState(selected.name);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  // Keep the text in sync if the selected player is changed from outside.
  useEffect(() => {
    setQuery(selected.name);
  }, [selected.name]);

  const term = query.trim().toLowerCase();
  const showAll = term === selected.name.toLowerCase(); // box shows the chosen player: list everyone
  const results = players.filter(
  (p) =>
    p.id !== excludeId &&
    (showAll || `${p.fullName} ${p.team}`.toLowerCase().includes(term)),
  );
  const activeIndex = Math.min(active, results.length - 1);

  function choose(player) {
    onSelect(player);
    setQuery(player.name);
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive(Math.min(activeIndex + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter" && open && results[activeIndex]) {
      event.preventDefault();
      choose(results[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setQuery(selected.name);
    }
  }

  function handleBlur(event) {
    // Close only when focus leaves the whole search box.
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
      setQuery(selected.name);
    }
  }

  return (
    <div className="search" onBlur={handleBlur}>
      <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        className="search-input"
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={(event) => {
          setOpen(true);
          event.target.select();
        }}
        onClick={() => setOpen(true)} // reopen the list when the box already has focus
        onKeyDown={handleKeyDown}
      />
      {open && (
        <ul className="search-list" id={listId} role="listbox">
          {results.length === 0 && <li className="search-empty">No players found</li>}
          {results.map((player, index) => (
            <li
              key={player.id}
              role="option"
              aria-selected={player.id === selected.id}
              className={index === activeIndex ? "search-option is-active" : "search-option"}
              onMouseDown={(event) => event.preventDefault()} // keep focus in the input
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(player)}
            >
              <span>
                <strong>{player.name}</strong>
                <span className="search-pos">{player.pos}</span>
              </span>
              <span className="search-team">{player.team}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
