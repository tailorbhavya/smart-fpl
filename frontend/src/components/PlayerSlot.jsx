import { POSITION_LABELS } from "../data/squadPlayers.js";
import Avatar from "./Avatar.jsx";

// One position on the pitch (or one bench slot, pos "SUB"): a plus button when empty, a compact
// player tile when filled.
// It is always a single <button>, so the picker panel can return focus to it when it closes.
export default function PlayerSlot({ pos, index, player, isOpen, onOpen }) {
  const isSub = pos === "SUB";
  const label = isSub ? "Substitute" : POSITION_LABELS[pos];
  const name = player
    ? `${player.fullName}, ${player.club}, ${POSITION_LABELS[player.pos]}. Change or remove`
    : `Add ${label.toLowerCase()}${pos === "GK" ? "" : ` ${index + 1}`}`;

  return (
    <button
      type="button"
      className={`sb-slot ${player ? "is-filled" : "is-empty"}${isOpen ? " is-open" : ""}`}
      data-slot={`${pos}-${index}`}
      data-player={player?.id}
      aria-label={name}
      title={player?.fullName}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      onClick={(event) => onOpen(pos, index, event.currentTarget)}
    >
      {player ? (
        <>
          <Avatar player={player} />
          <span className="sb-name">{player.name}</span>
          <span className="sb-meta">
            {player.clubShort} · {player.pos}
          </span>
        </>
      ) : (
        <>
          <span className="sb-plus">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
          <span className="sb-pos">{pos}</span>
        </>
      )}
    </button>
  );
}
