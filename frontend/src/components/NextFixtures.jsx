import DifficultyBadge from "./DifficultyBadge.jsx";

export default function NextFixtures({ fixtures }) {
  return (
    <section className="fx-section" aria-labelledby="next-fixtures">
      <div className="fx-section-head">
        <h2 id="next-fixtures">Next {fixtures.length} fixtures</h2>
        <span className="fx-hint">Difficulty: 1 easiest, 5 hardest</span>
      </div>
      <ol className="fx-next">
        {fixtures.map((fixture, i) => (
          <li className={i === 0 ? "fx-next-row is-first" : "fx-next-row"} style={{ "--i": i }} key={fixture.gw}>
            <span className="fx-gw">
              <small>GW</small>
              <strong>{fixture.gw}</strong>
            </span>
            <span className="fx-opp">
              <span className="fx-opp-name">{fixture.opponent}</span>
              {i === 0 && <span className="fx-next-tag">Next</span>}
            </span>
            <span className="fx-meta">
              <span className={fixture.home ? "fx-venue is-home" : "fx-venue"}>{fixture.home ? "Home" : "Away"}</span>
              <span className="fx-date">{fixture.date}</span>
            </span>
            <DifficultyBadge level={fixture.difficulty} />
          </li>
        ))}
      </ol>
    </section>
  );
}
