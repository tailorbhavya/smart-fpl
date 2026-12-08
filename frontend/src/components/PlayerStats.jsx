// Each stat is [label, function that turns a player into the text to show].
const KEY_STATS = [
  ["Points", (p) => p.points],
  ["Form", (p) => p.form.toFixed(1)],
  ["Goals", (p) => p.goals],
  ["Assists", (p) => p.assists],
  ["Minutes", (p) => p.minutes],
];

const GROUPS = [
  {
    title: "Performance",
    rows: [
      ["FPL Points", (p) => p.points],
      ["Points/Game", (p) => p.ppg.toFixed(1)],
      ["Form", (p) => p.form.toFixed(1)],
      ["Minutes", (p) => p.minutes],
      ["Starts", (p) => p.starts],
    ],
  },
  {
    title: "Attacking",
    rows: [
      ["Goals", (p) => p.goals],
      ["Assists", (p) => p.assists],
      ["xG", (p) => p.xG.toFixed(1)],
      ["xA", (p) => p.xA.toFixed(1)],
      ["Shots", (p) => p.shots],
      ["Big Chances", (p) => p.bigChances],
      ["Key Passes", (p) => p.keyPasses],
    ],
  },
  {
    title: "FPL",
    rows: [
      ["Price", (p) => `£${p.price.toFixed(1)}m`],
      ["Ownership", (p) => `${p.ownership.toFixed(1)}%`],
      ["Transfers", (p) => p.transfers],
      ["Bonus", (p) => p.bonus],
      ["ICT Index", (p) => p.ict.toFixed(1)],
    ],
  },
];

export default function PlayerStats({ player }) {
  return (
    <>
      <div className="stat-row">
        {KEY_STATS.map(([label, getValue]) => (
          <div className="stat-card" key={label}>
            <span className="stat-label">{label}</span>
            <span className="stat-value">{getValue(player)}</span>
          </div>
        ))}
      </div>

      <div className="group-grid">
        {GROUPS.map((group) => (
          <section className="panel-card" key={group.title}>
            <p className="eyebrow">{group.title}</p>
            <dl className="stat-list">
              {group.rows.map(([label, getValue]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{getValue(player)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
