import PlayerSlot from "./PlayerSlot.jsx";

export const BENCH_SIZE = 4;

export default function SubstituteBench({
  bench,
  open,
  onOpen,
  playerById,
}) {
  return (
    <section className="sb-bench" aria-label="Substitutes">
      <h2 className="sb-bench-title">Bench</h2>

      <div className="sb-bench-slots">
        {bench.map((playerId, index) => (
          <PlayerSlot
            key={index}
            pos="SUB"
            index={index}
            player={playerById[playerId]}
            isOpen={
              open?.pos === "SUB" && open?.index === index
            }
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}