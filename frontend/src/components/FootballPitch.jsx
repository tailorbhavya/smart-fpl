// The pitch surface and its markings, drawn with plain CSS boxes (see "Squad builder" in index.css).
// Whatever is passed in as children (the player rows) sits on top of the markings.
export default function FootballPitch({ children }) {
  return (
    <div className="sb-pitch">
      <div className="sb-goal sb-goal-top" aria-hidden="true" />
      <div className="sb-goal sb-goal-bottom" aria-hidden="true" />
      <div className="sb-markings" aria-hidden="true">
        <div className="sb-mark sb-halfway" />
        <div className="sb-mark sb-circle" />
        <div className="sb-mark sb-spot" />
        <div className="sb-mark sb-box sb-box-top" />
        <div className="sb-mark sb-box sb-box-bottom" />
        <div className="sb-mark sb-area sb-area-top" />
        <div className="sb-mark sb-area sb-area-bottom" />
      </div>
      {children}
    </div>
  );
}
