import { useEffect, useState } from "react";
import PerformanceChart from "../components/PerformanceChart.jsx";
import PlayerComparison from "../components/PlayerComparison.jsx";
import PlayerProfile from "../components/PlayerProfile.jsx";
import PlayerSearch from "../components/PlayerSearch.jsx";
import PlayerStats from "../components/PlayerStats.jsx";
import UpcomingFixtures from "../components/UpcomingFixtures.jsx";
import { CURRENT_GW } from "../data/players.js";

const MODES = [
  { id: "analysis", label: "Player Analysis" },
  { id: "compare", label: "Compare Players" },
];

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [mode, setMode] = useState("analysis");
  const [player, setPlayer] = useState(null);
  const [left, setLeft] = useState(null);
  const [right, setRight] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  // Fetch players from the FastAPI backend.
  useEffect(() => {
    async function fetchPlayers() {
      try {
        const response = await fetch("http://127.0.0.1:8000/players");

        if (!response.ok) {
          throw new Error("Failed to fetch players");
        }

        const data = await response.json();

        setPlayers(data);
        setPlayer(data[0] ?? null);
        setLeft(data[0] ?? null);
        setRight(data[1] ?? null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPlayers();
  }, []);


const playerId = player?.id;

// Fetch historical points whenever the selected player changes.
useEffect(() => {
  if (playerId == null) return;

  const controller = new AbortController();

  async function fetchHistory() {
    setHistoryLoading(true);
    setHistoryError("");
    setHistory([]);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/players/${playerId}/history`,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch player history");
      }

      const data = await response.json();

      if (!controller.signal.aborted) {
        setHistory(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setHistoryError(err.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setHistoryLoading(false);
      }
    }
  }

  fetchHistory();

  return () => controller.abort();
}, [playerId]);

  // Open comparison mode with the selected player as Player 1.
  function startCompare(chosen) {
    setLeft(chosen);

    if (right?.id === chosen.id) {
      setRight(players.find((p) => p.id !== chosen.id) ?? null);
    }

    setMode("compare");
  }

  // Loading state
  if (loading) {
    return (
      <div className="container players">
        <p>Loading players...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container players">
        <h1>Players</h1>
        <p>Unable to load players: {error}</p>
      </div>
    );
  }

  // Empty data state
  if (players.length === 0) {
    return (
      <div className="container players">
        <h1>Players</h1>
        <p>No players available.</p>
      </div>
    );
  }

  return (
    <div className="container players">
      <header className="players-head">
        <h1>Players</h1>
        <p>Explore and compare Premier League players</p>
      </header>

      <div className="mode-tabs" role="tablist" aria-label="Players mode">
        {MODES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="mode-tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="panel" key={mode} role="tabpanel">
        {mode === "analysis" ? (
          <>
            <PlayerSearch
              players={players}
              selected={player}
              onSelect={setPlayer}
            />

            <PlayerProfile
              player={player}
              onCompare={startCompare}
            />

            <PlayerStats player={player} />

            {historyLoading ? (
  <section className="panel-card">
    <p>Loading performance history...</p>
  </section>
) : historyError ? (
  <section className="panel-card">
    <p>Unable to load performance history: {historyError}</p>
  </section>
) : history.length > 0 ? (
  <PerformanceChart
    key={player.id}
    points={history}
  />
) : (
  <section className="panel-card">
    <p>No performance history available.</p>
  </section>
)}

            <UpcomingFixtures
              fixtures={player.fixtures}
              firstGw={CURRENT_GW + 1}
            />
          </>
        ) : (
          players.length >= 2 ? (
            <PlayerComparison
              left={left}
              right={right}
              onLeftChange={setLeft}
              onRightChange={setRight}
              players={players}
            />
          ) : (
            <p>At least two players are required for comparison.</p>
          )
        )}
      </div>
    </div>
  );
}