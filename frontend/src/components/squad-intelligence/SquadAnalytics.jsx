
const POSITION_NAMES = {
  GK: "Goalkeepers",
  DEF: "Defence",
  MID: "Midfield",
  FWD: "Attack",
};

function formatNumber(value, decimals = 1) {
  return value == null
    ? "—"
    : Number(value).toFixed(decimals);
}

export default function SquadAnalytics({ analytics }) {
  return (
    <div className="si-analytics">
      <section className="si-section">
        <h3>Positional strength</h3>

        <p className="si-description">
          Average availability-adjusted player rating
          by position in your starting XI.
        </p>

        <div className="si-position-list">
          {Object.entries(
            analytics.positionalStrength
          ).map(([position, data]) => (
            <div
              className="si-position-row"
              key={position}
            >
              <div className="si-position-label">
                <span>{POSITION_NAMES[position]}</span>

                <small>
                  {data.playerCount}{" "}
                  {data.playerCount === 1
                    ? "player"
                    : "players"}
                </small>
              </div>

              <div
                className="si-position-track"
                aria-hidden="true"
              >
                <div
                  className="si-position-fill"
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(100, data.score ?? 0)
                    )}%`,
                  }}
                />
              </div>

              <strong className="si-position-score">
                {formatNumber(data.score)}
              </strong>
            </div>
          ))}
        </div>

        <p className="si-description si-footnote">
          Starting XI rating coverage:{" "}
          {analytics.ratingCoverage.startingXI.ratedPlayers}
          /11 players. Missing ratings may affect
          positional comparisons.
        </p>
      </section>
    </div>
  );
}