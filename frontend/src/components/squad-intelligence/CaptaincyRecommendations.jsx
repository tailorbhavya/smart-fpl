
function formatScore(value) {
  return value == null
    ? "—"
    : Number(value).toFixed(1);
}

function formatFixtures(fixtures) {
  if (!fixtures?.length) return "—";

  return fixtures
    .map(
      (fixture) =>
        `${fixture.opp} (${fixture.home ? "H" : "A"})`
    )
    .join(", ");
}

function CaptainCard({ candidate, label }) {
  if (!candidate) {
    return (
      <div className="si-captain-card">
        <span className="si-captain-label">
          {label}
        </span>

        <p className="si-description">
          No suitable candidate available.
        </p>
      </div>
    );
  }

  const player = candidate.player;

  return (
    <article className="si-captain-card">
      <span className="si-captain-label">
        {label}
      </span>

      <h4>{player.name}</h4>

      <p className="si-captain-meta">
        {player.team} · {player.position}
      </p>

      <div className="si-captain-score">
        <strong>
          {formatScore(candidate.captaincyScore)}
        </strong>

        <small>Captaincy score</small>
      </div>

      <div className="si-captain-fixture">
        <span>Next fixture</span>

        <strong>
          {formatFixtures(candidate.fixtures)}
        </strong>
      </div>
    </article>
  );
}

export default function CaptaincyRecommendations({
  captaincy,
}) {
  if (!captaincy) return null;

  const candidates = captaincy.candidates ?? [];

  return (
    <section className="si-section">
      <h3>Captaincy recommendations</h3>

      <p className="si-description">
        Recommended captain and vice-captain
        {captaincy.gameweek != null
          ? ` for Gameweek ${captaincy.gameweek}.`
          : " for the upcoming gameweek."}
      </p>

      <div className="si-captain-grid">
        <CaptainCard
          candidate={captaincy.captain}
          label="Captain"
        />

        <CaptainCard
          candidate={captaincy.viceCaptain}
          label="Vice-captain"
        />
      </div>

      {candidates.length > 0 && (
        <div className="si-captain-rankings">
          <h4>Captaincy rankings</h4>

          <div className="si-table-wrap">
            <table className="si-table si-captain-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Fixture</th>
                  <th>Form</th>
                  <th>Score</th>
                </tr>
              </thead>

              <tbody>
                {candidates
                  .slice(0, 5)
                  .map((candidate, index) => (
                    <tr key={candidate.player.id}>
                      <td>
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td>
                        <div className="si-transfer-player">
                          <strong>
                            {candidate.player.name}
                          </strong>

                          <small>
                            {candidate.player.team}
                          </small>
                        </div>
                      </td>

                      <td>
                        {formatFixtures(
                          candidate.fixtures
                        )}
                      </td>

                      <td>
                        {formatScore(
                          candidate.player.form
                        )}
                      </td>

                      <td className="si-captain-table-score">
                        {formatScore(
                          candidate.captaincyScore
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="si-description si-footnote">
        Captaincy scores are comparative ratings,
        not predicted FPL points.
      </p>
    </section>
  );
}