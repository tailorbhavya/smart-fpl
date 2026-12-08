import { useEffect, useRef, useState } from "react";
import SquadAnalytics from "./SquadAnalytics.jsx";
import SquadInsights from "./SquadInsights.jsx";
import TransferRecommendations from "./TransferRecommendations.jsx";
import {
  fetchSquadIntelligence,
} from "../../services/intelligenceApi.js";
import CaptaincyRecommendations from "./CaptaincyRecommendations.jsx";
import "./IntelligenceDashboard.css";

export default function IntelligenceDashboard({
  squad,
  bench,
}) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestRef = useRef(null);

  const startingXI = Object.values(squad).flat();

  const selectedCount = [
    ...startingXI,
    ...bench,
  ].filter(Boolean).length;

  const complete =
    startingXI.length === 11 &&
    bench.length === 4 &&
    startingXI.every(Boolean) &&
    bench.every(Boolean) &&
    new Set([...startingXI, ...bench]).size === 15;

  // Invalidate previous analysis when the squad changes.
  useEffect(() => {
    requestRef.current?.abort();
    requestRef.current = null;

    setResult(null);
    setError("");
    setLoading(false);

    return () => requestRef.current?.abort();
  }, [squad, bench]);

  async function analyseSquad() {
    if (!complete || loading) return;

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await fetchSquadIntelligence(
        {
          startingXI: startingXI.map(String),
          bench: bench.map(String),
        },
        controller.signal
      );

      if (!controller.signal.aborted) {
        setResult(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  return (
    <section className="si-dashboard">
      <header className="si-header">
        <div>
          <h2>Squad Analysis</h2>

          <p>
            Evaluate your squad&apos;s performance,
            upcoming fixtures and potential improvements.
          </p>
        </div>

        <button
          type="button"
          className="si-analyse-btn"
          disabled={!complete || loading}
          onClick={analyseSquad}
        >
          {loading
            ? "Analysing squad..."
            : result
              ? "Analyse again"
              : "Analyse squad"}
        </button>
      </header>

      {!complete && (
        <p className="si-status">
          {selectedCount}/15 players selected.
          Complete your squad to view the analysis.
        </p>
      )}

      {loading && (
        <p className="si-status" role="status">
          Analysing player performance and fixtures...
        </p>
      )}

      {error && (
        <p className="si-error" role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className="si-results">
          <div className="si-score-grid">
            <div className="si-score">
              <span>Squad rating</span>

              <strong>
                {result.analytics.scores.overall?.toFixed(1)
                  ?? "—"}
              </strong>

              <small>
                {result.analytics.classification}
              </small>
            </div>
             
            <div className="si-score">
              <span>Starting XI</span>

              <strong>
                {result.analytics.scores.startingXI?.toFixed(1)
                  ?? "—"}
              </strong>

              <small>
                {result.analytics.formation}
              </small>
            </div>

            <div className="si-score">
              <span>Bench rating</span>

              <strong>
                {result.analytics.scores.bench?.toFixed(1)
                  ?? "—"}
              </strong>

              <small>4 substitutes</small>
            </div>
            <div className="si-score">
  <span>Squad value</span>

  <strong>
    {result.analytics.performance.overall.squadValue != null
      ? `£${Number(
          result.analytics.performance.overall.squadValue
        ).toFixed(1)}m`
      : "—"}
  </strong>

  <small>15 players</small>
</div>
          </div>
          <SquadAnalytics analytics={result.analytics} />
          <SquadInsights insights={result.analytics.insights} />
          <TransferRecommendations transfers={result.transfers} />
          <CaptaincyRecommendations captaincy={result.captaincy} />
        </div>
      )}
    </section>
  );
}