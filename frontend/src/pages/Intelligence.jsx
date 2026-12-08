import { useEffect, useMemo, useState } from "react";
import FootballPitch from "../components/FootballPitch.jsx";
import FormationLayout from "../components/FormationLayout.jsx";
import FormationSelector from "../components/FormationSelector.jsx";
import PlayerSelector from "../components/PlayerSelector.jsx";
import SubstituteBench, { BENCH_SIZE } from "../components/SubstituteBench.jsx";
import IntelligenceDashboard from "../components/squad-intelligence/IntelligenceDashboard.jsx";

import {
  DEFAULT_FORMATION_ID,
  getFormation,
} from "../data/formations.js";

import {
  buildSquadPlayers,
  buildPlayerLookup,
} from "../data/squadPlayers.js";

import {
  adaptSquad,
  buildLines,
  emptySquad,
} from "../utils/squad.js";

const joinNames = (names) =>
  names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export default function Intelligence() {
  // API player database
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Squad builder state
  const [formationId, setFormationId] = useState(
    DEFAULT_FORMATION_ID
  );

  const [squad, setSquad] = useState(() =>
    emptySquad(getFormation(DEFAULT_FORMATION_ID))
  );

  const [bench, setBench] = useState(() =>
    Array(BENCH_SIZE).fill(null)
  );

  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState("");

  // Fetch real players from FastAPI
  useEffect(() => {
    const controller = new AbortController();

    async function fetchPlayers() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/players",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch players");
        }

        const data = await response.json();

        setPlayers(buildSquadPlayers(data));
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPlayers();

    return () => controller.abort();
  }, []);

  // Dynamic player lookup
  const playerById = useMemo(
    () => buildPlayerLookup(players),
    [players]
  );

  // Formation layout
  const lines = useMemo(
    () => buildLines(getFormation(formationId)),
    [formationId]
  );

  // Prevent duplicate player selection
  const usedIds = useMemo(
    () =>
      new Set(
        [...Object.values(squad).flat(), ...bench].filter(Boolean)
      ),
    [squad, bench]
  );

  function changeFormation(id) {
    const { squad: next, removed } = adaptSquad(
      squad,
      getFormation(id)
    );

    setFormationId(id);
    setSquad(next);
    setOpen(null);

    setNotice(
      removed.length
        ? `Switched to ${id}. No room left for ${joinNames(
            removed.map(
              (playerId) =>
                playerById[playerId]?.name ?? "Unknown player"
            )
          )}, so ${
            removed.length === 1
              ? "that player was"
              : "those players were"
          } removed.`
        : ""
    );
  }

  function setSlot(pos, index, playerId) {
    if (pos === "SUB") {
      setBench((current) =>
        current.map((id, i) =>
          i === index ? playerId : id
        )
      );
    } else {
      setSquad((current) => ({
        ...current,
        [pos]: current[pos].map((id, i) =>
          i === index ? playerId : id
        ),
      }));
    }

    setOpen(null);
    setNotice("");
  }

  const openSlot =
    open &&
    playerById[
      open.pos === "SUB"
        ? bench[open.index]
        : squad[open.pos][open.index]
    ];

  const openSlotFn = (pos, index, anchor) =>
    setOpen({ pos, index, anchor });

  // Loading state
  if (loading) {
    return (
      <div className="container sb-page">
        <h1>Squad Builder</h1>
        <p>Loading players...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container sb-page">
        <h1>Squad Builder</h1>
        <p>Unable to load players: {error}</p>
      </div>
    );
  }

  // Empty database state
  if (players.length === 0) {
    return (
      <div className="container sb-page">
        <h1>Squad Builder</h1>
        <p>No players available.</p>
      </div>
    );
  }

  return (
    <div className="container sb-page">
      <header className="sb-head">
        <div>
          <h1>Squad Builder</h1>
          <p>
            Choose a formation, then pick a player
            for each position.
          </p>
        </div>

        <FormationSelector
          value={formationId}
          onChange={changeFormation}
        />
      </header>

      {notice && (
        <p className="sb-notice" role="status">
          <span>{notice}</span>

          <button
            type="button"
            className="sb-close"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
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
          </button>
        </p>
      )}

      <div className="sb-stage">
        <FootballPitch>
          <FormationLayout
            lines={lines}
            squad={squad}
            open={open}
            onOpen={openSlotFn}
            playerById={playerById}
          />
        </FootballPitch>

        <SubstituteBench
          bench={bench}
          open={open}
          onOpen={openSlotFn}
          playerById={playerById}
        />
      </div>

<IntelligenceDashboard
        squad={squad}
        bench={bench}
      />

      {open && (
        <PlayerSelector
          key={`${open.pos}-${open.index}`}
          slot={open}
          player={openSlot}
          players={players}
          anchor={open.anchor}
          usedIds={usedIds}
          onSelect={(playerId) =>
            setSlot(open.pos, open.index, playerId)
          }
          onRemove={() =>
            setSlot(open.pos, open.index, null)
          }
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}