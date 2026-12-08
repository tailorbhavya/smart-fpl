import { useState } from "react";
import DifficultyBadge from "./DifficultyBadge.jsx";

export default function FullSeasonFixtures({ fixtures = [] }) {
  const [open, setOpen] = useState(false);
  const half = Math.ceil(fixtures.length / 2);

  return (
    <section className="fx-full">
      <button
        type="button"
        className="fx-more"
        aria-expanded={open}
        aria-controls="full-season"
        onClick={() => setOpen(!open)}
      >
        <span>
          <strong>
            {open ? "Hide Full Season Fixtures" : "View Full Season Fixtures"}
          </strong>
          <span className="fx-more-count">
            {fixtures.length} fixtures
          </span>
        </span>

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        className={open ? "fx-expand is-open" : "fx-expand"}
        id="full-season"
      >
        <div className="fx-expand-inner">
          <p className="fx-note">
            Completed gameweeks are dimmed.
          </p>

          <div className="fx-season-grid">
            {[fixtures.slice(0, half), fixtures.slice(half)].map(
              (column, index) => (
                <ol className="fx-season-list" key={index}>
                  {column.map((fixture) => (
                    <li
                      className={
                        fixture.played
                          ? "fx-season-row is-past"
                          : "fx-season-row"
                      }
                      key={`${fixture.gw}-${fixture.opponent}-${fixture.date}`}
                    >
                      <span className="fx-season-gw">
                        GW{fixture.gw}
                      </span>

                      <span className="fx-season-opp">
                        {fixture.opponent}
                      </span>

                      <span className="fx-meta">
                        <span
                          className={
                            fixture.home
                              ? "fx-venue is-home"
                              : "fx-venue"
                          }
                        >
                          {fixture.home ? "Home" : "Away"}
                        </span>

                        <span className="fx-date">
                          {fixture.date}
                        </span>
                      </span>

                      {fixture.played && fixture.score ? (
                        <span className="fx-score">
                          {fixture.score[0]} - {fixture.score[1]}
                        </span>
                      ) : (
                        <DifficultyBadge level={fixture.difficulty} />
                      )}
                    </li>
                  ))}
                </ol>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
