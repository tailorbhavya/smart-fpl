import { getClub } from "../data/fixtures.js";
import TeamCrest from "./TeamCrest.jsx";

function Side({ club, away = false }) {
  return (
    <div className={away ? "fx-side fx-side-away" : "fx-side"}>
      <TeamCrest team={club} size={56} />
      <span className="fx-side-name">{club.name}</span>
    </div>
  );
}

export default function LiveMatch({
  team,
  live,
  lastResult,
  nextFixture,
  teams = [],
}) {
  if (live) {
    // Find the opponent from the dynamic team list.
    const opponentData = getClub(live.oppShort, teams);

    const opponent = {
      ...opponentData,
      name:
        teams.find((club) => club.short === live.oppShort)?.name
        ?? live.opponent
        ?? opponentData.name,
      crest: opponentData.crest ?? live.opponentCrest,
    };

    const [homeClub, awayClub] = live.home
      ? [team, opponent]
      : [opponent, team];

    const [homeGoals, awayGoals] = live.home
      ? live.score
      : [...live.score].reverse();

    return (
      <section className="fx-live is-live" aria-label="Live match">
        <div className="fx-live-top">
          <span className="fx-live-pill">
            <span className="fx-pulse" aria-hidden="true" />
            Live
          </span>

          <span className="fx-live-comp">
            {live.competition}
          </span>
        </div>

        <div className="fx-scoreboard">
          <Side club={homeClub} />

          <div className="fx-score">
            <span className="fx-score-num">
              {homeGoals} — {awayGoals}
            </span>

            <span className="fx-minute">
              {live.minute}
            </span>
          </div>

          <Side club={awayClub} away />
        </div>
      </section>
    );
  }

  const resultText = lastResult?.score
    ? lastResult.home
      ? `${team.name} ${lastResult.score[0]} – ${lastResult.score[1]} ${lastResult.opponent}`
      : `${lastResult.opponent} ${lastResult.score[1]} – ${lastResult.score[0]} ${team.name}`
    : "No results yet";

  return (
    <section className="fx-live" aria-label="Match status">
      <div className="fx-live-top">
        <span className="fx-status-pill">
          Not in play
        </span>

        <span className="fx-live-comp">
          Premier League
        </span>
      </div>

      <div className="fx-status-grid">
        <div>
          <span className="fx-label">Last result</span>

          <span className="fx-status-main">
            {resultText}
          </span>

          {lastResult && (
            <span className="fx-status-sub">
              GW{lastResult.gw} · {lastResult.date}
            </span>
          )}
        </div>

        <div>
          <span className="fx-label">Next fixture</span>

          {nextFixture ? (
            <>
              <span className="fx-status-main">
                {nextFixture.opponent} (
                {nextFixture.home ? "Home" : "Away"})
              </span>

              <span className="fx-status-sub">
                GW{nextFixture.gw} · {nextFixture.date}
              </span>
            </>
          ) : (
            <span className="fx-status-main">
              No fixture available
            </span>
          )}
        </div>
      </div>
    </section>
  );
}