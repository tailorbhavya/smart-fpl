import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { POSITION_LABELS } from "../data/squadPlayers.js";
import Avatar from "./Avatar.jsx";

const closeIcon = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

const SORT_OPTIONS = [
  { value: "name", label: "Name (A-Z)" },
  { value: "points", label: "Total points" },
  { value: "form", label: "Form" },
  { value: "priceAsc", label: "Price: Low to high" },
  { value: "priceDesc", label: "Price: High to low" },
];

export default function PlayerSelector({
  slot,
  player,
  players = [],
  anchor,
  usedIds,
  onSelect,
  onRemove,
  onClose,
}) {
  const [mode, setMode] = useState(
    player ? "manage" : "pick"
  );
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("points");
  const [place, setPlace] = useState(null);

  const panelRef = useRef(null);
  const searchRef = useRef(null);

  const isSub = slot.pos === "SUB";

  const noun = isSub
    ? "substitute"
    : POSITION_LABELS[slot.pos].toLowerCase();

  const term = query.trim().toLowerCase();

  // Filter and sort real API players
  const options = useMemo(() => {
    const filtered = players.filter((p) => {
      const eligible = isSub
        ? filter === "ALL" || p.pos === filter
        : p.pos === slot.pos;

      const searchable =
        `${p.name} ${p.fullName} ${p.club} ${p.clubShort}`
          .toLowerCase();

      return eligible && searchable.includes(term);
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "points":
          return b.points - a.points;

        case "form":
          return b.form - a.form;

        case "priceAsc":
          return a.price - b.price;

        case "priceDesc":
          return b.price - a.price;

        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [players, isSub, filter, slot.pos, term, sortBy]);

  // Position the panel beside the selected slot
  useLayoutEffect(() => {
    function position() {
      const panel = panelRef.current;

      if (!panel || !anchor) return;

      const rect = anchor.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;

      const screenWidth =
        document.documentElement.clientWidth;

      const roomBelow =
        window.innerHeight - rect.bottom;

      const openBelow =
        roomBelow >= height + 12 ||
        roomBelow >= rect.top;

      const top = openBelow
        ? rect.bottom + 8
        : rect.top - height - 8;

      const left =
        rect.left + rect.width / 2 - width / 2;

      setPlace({
        left: Math.max(
          8,
          Math.min(left, screenWidth - width - 8)
        ),
        top: Math.max(
          8,
          Math.min(top, window.innerHeight - height - 8)
        ),
      });
    }

    position();

    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, {
      passive: true,
    });

    return () => {
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position);
    };
  }, [anchor, mode, options.length]);

  // Escape closes the panel
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);

    return () =>
      document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Focus management
  useEffect(() => {
    const finePointer =
      window.matchMedia("(pointer: fine)").matches;

    (
      mode === "pick" && finePointer
        ? searchRef.current
        : panelRef.current
    )?.focus();
  }, [mode]);

  useEffect(
    () => () => anchor?.isConnected && anchor.focus(),
    [anchor]
  );

  function choose(candidate) {
    if (
      usedIds.has(candidate.id) &&
      candidate.id !== player?.id
    ) {
      setMessage(
        `${candidate.fullName} is already in your squad.`
      );
      return;
    }

    onSelect(candidate.id);
  }

  return createPortal(
    <>
      <div
        className="sb-backdrop"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        className="sb-panel"
        role="dialog"
        aria-label={
          mode === "manage"
            ? player.fullName
            : `Select ${noun}`
        }
        tabIndex={-1}
        style={place ?? { visibility: "hidden" }}
      >
        <div className="sb-panel-head">
          <h2>
            {mode === "manage"
              ? player.fullName
              : `Select ${noun}`}
          </h2>

          <button
            type="button"
            className="sb-close"
            aria-label="Close"
            onClick={onClose}
          >
            {closeIcon}
          </button>
        </div>

        {mode === "manage" ? (
          <div className="sb-manage">
            <div className="sb-manage-player">
              <Avatar player={player} />

              <span>
                {player.club} ·{" "}
                {POSITION_LABELS[player.pos]}
              </span>
            </div>

            <div className="sb-manage-stats">
              <div>
                <span>Price</span>
                <strong>
                  £{player.price.toFixed(1)}m
                </strong>
              </div>

              <div>
                <span>Points</span>
                <strong>{player.points}</strong>
              </div>

              <div>
                <span>Form</span>
                <strong>
                  {player.form.toFixed(1)}
                </strong>
              </div>
            </div>

            <div className="sb-actions">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setMode("pick")}
              >
                Change player
              </button>

              <button
                type="button"
                className="btn-outline"
                onClick={onRemove}
              >
                Remove from squad
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="search sb-search">
              <svg
                className="search-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>

              <input
                ref={searchRef}
                className="search-input"
                type="text"
                aria-label="Search players"
                placeholder={
                  isSub
                    ? "Search players..."
                    : `Search ${noun}s...`
                }
                autoComplete="off"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setMessage("");
                }}
              />
            </div>

            {isSub && (
              <div
                className="sb-filters"
                role="group"
                aria-label="Filter by position"
              >
                {[
                  "ALL",
                  "GK",
                  "DEF",
                  "MID",
                  "FWD",
                ].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="sb-filter"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                  >
                    {value === "ALL" ? "All" : value}
                  </button>
                ))}
              </div>
            )}

            <div className="sb-sort-row">
              <span>{options.length} players</span>

              <select
                className="sb-sort"
                aria-label="Sort players"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
              >
                {SORT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <p className="sb-message" role="status">
              {message}
            </p>

            <div className="sb-list-header">
              <span>Player</span>
              <span>Price</span>
              <span>Pts</span>
              <span>Form</span>
            </div>

            <ul className="sb-list">
              {options.length === 0 && (
                <li className="sb-empty">
                  No players found
                </li>
              )}

              {options.map((candidate) => {
                const taken =
                  usedIds.has(candidate.id) &&
                  candidate.id !== player?.id;

                const selected =
                  candidate.id === player?.id;

                return (
                  <li key={candidate.id}>
                    <button
                      type="button"
                      className="sb-item sb-item-stats"
                      data-pos={candidate.pos}
                      data-taken={taken || undefined}
                      aria-disabled={taken}
                      onClick={() => choose(candidate)}
                    >
                      <span className="sb-item-info">
                        <strong>{candidate.name}</strong>

                        <span className="sb-item-club">
                          {candidate.clubShort} ·{" "}
                          {candidate.pos}
                        </span>

                        {(taken || selected) && (
                          <span className="sb-item-status">
                            {taken
                              ? "In squad"
                              : "Selected"}
                          </span>
                        )}
                      </span>

                      <span className="sb-stat-value">
                        £{candidate.price.toFixed(1)}m
                      </span>

                      <span className="sb-stat-value">
                        {candidate.points}
                      </span>

                      <span className="sb-stat-value">
                        {candidate.form.toFixed(1)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </>,
    document.body
  );
}