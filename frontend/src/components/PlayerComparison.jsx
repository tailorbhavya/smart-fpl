import Avatar from "./Avatar.jsx";
import PlayerSearch from "./PlayerSearch.jsx";

const STATS = [
  { key: "points", label: "Points", digits: 0 },
  { key: "ppg", label: "PPG", digits: 1 },
  { key: "form", label: "Form", digits: 1 },
  { key: "goals", label: "Goals", digits: 0 },
  { key: "assists", label: "Assists", digits: 0 },
  { key: "xG", label: "xG", digits: 1 },
  { key: "xA", label: "xA", digits: 1 },
  { key: "minutes", label: "Minutes", digits: 0 },
];
const BAR_KEYS = ["goals", "assists", "xG", "xA"];

// p1 / p2 are the two colour "slots" (Player 1 and Player 2).
function MiniProfile({ player, slot }) {
  return (
    <div className={`compare-card ${slot}`}>
      <Avatar player={player} />
      <div>
        <h2>{player.fullName}</h2>
        <p>
          {player.team} · {player.pos}
        </p>
      </div>
      <span className="compare-price">£{player.price.toFixed(1)}m</span>
    </div>
  );
}

function ComparisonTable({ left, right }) {
  return (
    <section className="panel-card">
      <div className="cmp-row cmp-head">
        <span />
        <span className="p1">{left.name}</span>
        <span className="p2">{right.name}</span>
      </div>
      {STATS.map(({ key, label, digits }) => (
        <div className="cmp-row" key={key}>
          <span className="cmp-label">{label}</span>
          {/* The higher number gets a soft highlight. Ties highlight neither. */}
          <span className={left[key] > right[key] ? "cmp-val p1 is-higher" : "cmp-val p1"}>
            {left[key].toFixed(digits)}
          </span>
          <span className={right[key] > left[key] ? "cmp-val p2 is-higher" : "cmp-val p2"}>
            {right[key].toFixed(digits)}
          </span>
        </div>
      ))}
    </section>
  );
}

function ComparisonBars({ left, right }) {
  return (
    <section className="panel-card">
      <p className="eyebrow">Visual comparison</p>
      <div className="bar-grid">
        {BAR_KEYS.map((key) => {
          const { label, digits } = STATS.find((stat) => stat.key === key);
          const max = Math.max(left[key], right[key], 1);
          return (
            <div key={key}>
              <h3>{label}</h3>
              {[
                ["p1", left],
                ["p2", right],
              ].map(([slot, player]) => (
                <div className={`bar-row ${slot}`} key={slot}>
                  <span className="bar-name">{player.name}</span>
                  <span className="bar-track">
                    <span className="bar-fill" style={{ width: `${(player[key] / max) * 100}%` }} />
                  </span>
                  <span className="bar-value">{player[key].toFixed(digits)}</span>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function PlayerComparison({ left, right, onLeftChange, onRightChange, players }) {
  return (
    <>
      <div className="compare-select">
        <div className="compare-col">
          <PlayerSearch
            players={players}
            selected={left}
            onSelect={onLeftChange}
            excludeId={right.id}
            placeholder="Search Player 1..."
            ariaLabel="Player 1"
          />
          <MiniProfile player={left} slot="p1" />
        </div>
        <span className="vs">VS</span>
        <div className="compare-col">
          <PlayerSearch
            players={players}
            selected={right}
            onSelect={onRightChange}
            excludeId={left.id}
            placeholder="Search Player 2..."
            ariaLabel="Player 2"
          />
          <MiniProfile player={right} slot="p2" />
        </div>
      </div>
      <ComparisonTable left={left} right={right} />
      <ComparisonBars left={left} right={right} />
    </>
  );
}
