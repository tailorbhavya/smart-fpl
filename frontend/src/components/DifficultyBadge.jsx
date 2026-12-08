// Fixture difficulty from 1 (easiest) to 5 (hardest): a number plus five small bars.
export default function DifficultyBadge({ level }) {
  return (
    <span className={`diff diff-${level}`} role="img" aria-label={`Fixture difficulty ${level} out of 5`}>
      <span className="diff-num">{level}</span>
      <span className="diff-bar" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <i key={step} className={step <= level ? "on" : ""} />
        ))}
      </span>
    </span>
  );
}
