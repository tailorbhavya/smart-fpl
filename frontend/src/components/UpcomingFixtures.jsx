
export default function UpcomingFixtures({ fixtures }) {
  return (
    <section className="panel-card">
      <div className="card-head">
        <p className="eyebrow">Upcoming fixtures</p>

        <span
          className="fdr-legend"
          aria-label="Colour shows fixture difficulty, easier to harder"
        >
          Easier

          {[2, 3, 4, 5].map((level) => (
            <i
              key={level}
              className={`fdr-dot fdr-${level}`}
            />
          ))}

          Harder
        </span>
      </div>

      <div className="fixture-row">
        {fixtures.map((fixture, i) => (
          <div
            className={`fixture fdr-${fixture.fdr}`}
            key={i}
          >
            <span className="fixture-opp">
              {fixture.opp}
            </span>

            <span className="fixture-meta">
              GW{fixture.gw} · {fixture.home ? "H" : "A"}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
