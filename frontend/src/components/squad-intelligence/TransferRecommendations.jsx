
function formatScore(value) {
  return value == null
    ? "—"
    : Number(value).toFixed(1);
}

function formatImprovement(value) {
  if (value == null) return "—";

  return `${value > 0 ? "+" : ""}${value.toFixed(1)}`;
}

function formatPriceDifference(value) {
  if (value == null) return "—";

  if (value === 0) return "£0.0m";

  return (
    `${value > 0 ? "+" : "-"}£` +
    `${Math.abs(value).toFixed(1)}m`
  );
}

export default function TransferRecommendations({
  transfers,
}) {
  const recommendations =
    transfers?.recommendations ?? [];

  return (
    <section className="si-section">
      <h3>Transfer recommendations</h3>

      <p className="si-description">
        Potential replacements based on player ratings,
        form and upcoming fixtures.
      </p>

      {recommendations.length === 0 ? (
        <div className="si-transfer-empty">
          No suitable replacements were identified
          under the current recommendation criteria.
        </div>
      ) : (
        <div className="si-transfer-list">
          {recommendations.map((recommendation) => {
            const outgoing = recommendation.outgoing;

            return (
              <article
                className="si-transfer-group"
                key={outgoing.id}
              >
                <header className="si-transfer-head">
                  <div>
                    <span className="si-transfer-label">
                      Suggested replacement
                    </span>

                    <h4>{outgoing.name}</h4>

                    <p>
                      {outgoing.team} ·{" "}
                      {outgoing.position} ·{" "}
                      £{outgoing.price.toFixed(1)}m
                    </p>
                  </div>

                  <div className="si-transfer-rating">
                    <strong>
                      {formatScore(
                        outgoing.adjustedScore
                      )}
                    </strong>

                    <small>Current rating</small>
                  </div>
                </header>

                <div className="si-transfer-table-wrap">
                  <table className="si-table si-transfer-table">
                    <thead>
                      <tr>
                        <th>Alternative</th>
                        <th>Rating</th>
                        <th>Gain</th>
                        <th>Cost diff.</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recommendation.alternatives.map(
                        (alternative) => {
                          const player = alternative.player;

                          return (
                            <tr key={player.id}>
                              <td>
                                <div className="si-transfer-player">
                                  <strong>
                                    {player.name}
                                  </strong>

                                  <small>
                                    {player.team}
                                  </small>
                                </div>
                              </td>

                              <td>
                                {formatScore(
                                  player.adjustedScore
                                )}
                              </td>

                              <td className="si-transfer-gain">
                                {formatImprovement(
                                  alternative.ratingImprovement
                                )}
                              </td>

                              <td>
                                {formatPriceDifference(
                                  alternative.priceDifference
                                )}
                              </td>
                            </tr>
                          );
                        }
                      )}
                    </tbody>
                  </table>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="si-description si-footnote">
        Recommendations are evaluated independently.
        Price differences are based on current player
        prices. Transfer affordability and club
        restrictions are not considered.
      </p>
    </section>
  );
}