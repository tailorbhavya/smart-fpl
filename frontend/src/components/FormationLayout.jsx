import PlayerSlot from "./PlayerSlot.jsx";

const GK_TOP = 9;
const LAST_LINE_TOP = 79;

export default function FormationLayout({
  lines,
  squad,
  open,
  onOpen,
  playerById,
}) {
  const steps = lines.length - 1;

  return lines.map((line, i) => (
    <div
      className="sb-line"
      key={`${line.pos}-${i}`}
      style={{
        top: `${GK_TOP + (i * (LAST_LINE_TOP - GK_TOP)) / steps}%`,
        "--count": line.slots.length,
      }}
    >
      {line.slots.map(({ pos, index }) => (
        <PlayerSlot
          key={`${pos}-${index}`}
          pos={pos}
          index={index}
          player={playerById[squad[pos][index]]}
          isOpen={
            open?.pos === pos && open?.index === index
          }
          onOpen={onOpen}
        />
      ))}
    </div>
  ));
}