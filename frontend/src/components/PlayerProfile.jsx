import Avatar from "./Avatar.jsx";

export default function PlayerProfile({ player, onCompare }) {
  return (
    <section className="panel-card profile">
      <p className="eyebrow">Player profile</p>
      <div className="profile-body">
        <Avatar player={player} large />
        <div>
          <h2>{player.fullName}</h2>
          <div className="chips">
            <span className="chip">{player.team}</span>
            <span className="chip chip-pos">{player.pos}</span>
          </div>
          <button type="button" className="btn-outline" onClick={() => onCompare(player)}>
            + Compare
          </button>
        </div>
        <div className="profile-metrics">
          <div className="metric">
            <span className="metric-value">£{player.price.toFixed(1)}m</span>
            <span className="metric-label">Price</span>
          </div>
          <div className="metric">
            <span className="metric-value">{player.ppg.toFixed(1)}</span>
            <span className="metric-label">PPG</span>
          </div>
          <div className="metric">
            <span className="metric-value">{player.ownership.toFixed(0)}%</span>
            <span className="metric-label">Ownership</span>
          </div>
        </div>
      </div>
    </section>
  );
}
