const SEVERITY_LABELS = {
  critical: "Critical",
  warning: "Warning",
  positive: "Positive",
  neutral: "Observation",
};

export default function SquadInsights({ insights }) {
  if (!insights) return null;

  return (
    <section className="si-section">
      <h3>Squad insights</h3>

      <p className="si-description">
        Strengths, weaknesses and potential concerns
        identified from your squad analysis.
      </p>

      <div className="si-insight-summary">
        <span>
          {insights.summary.critical} critical
        </span>

        <span>
          {insights.summary.warnings} warnings
        </span>

        <span>
          {insights.summary.positives} positives
        </span>

        <span>
          {insights.summary.neutral} observations
        </span>
      </div>

      <div className="si-insight-list">
        {insights.items.length === 0 && (
          <p className="si-description">
            No additional insights available.
          </p>
        )}

        {insights.items.map((insight, index) => (
          <article
            className="si-insight"
            key={`${insight.category}-${index}`}
          >
            <div className="si-insight-heading">
              <h4>{insight.title}</h4>

              <span
                className={
                  `si-severity si-severity--${insight.severity}`
                }
              >
                {SEVERITY_LABELS[insight.severity]
                  ?? insight.severity}
              </span>
            </div>

            <p>{insight.message}</p>
          </article>
        ))}
      </div>
    </section>
  );
}