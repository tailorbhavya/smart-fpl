
import { useEffect, useState } from "react";
import FullSeasonFixtures from "../components/FullSeasonFixtures.jsx";
import Link from "../components/Link.jsx";
import LiveMatch from "../components/LiveMatch.jsx";
import NextFixtures from "../components/NextFixtures.jsx";
import TeamCrest from "../components/TeamCrest.jsx";
import { buildTeams, getTeam } from "../data/fixtures.js";

function BackLink() {
  return (
    <Link to="/fixtures" className="fx-back">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m15 6-6 6 6 6" />
      </svg>
      Back to Fixtures
    </Link>
  );
}

export default function TeamFixtures({ slug }) {
  const [apiTeams, setApiTeams] = useState([]);
  const [fixturesLoading, setFixturesLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch fixtures and refresh automatically.
  useEffect(() => {
    let active = true;
    let timeoutId;

    const controller = new AbortController();

    async function fetchFixtures() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/teams/fixtures",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch team fixtures");
        }

        const data = await response.json();

        if (active) {
          setApiTeams(data);
          setError("");
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setError(error.message);
        }
      } finally {
        if (active) {
          setFixturesLoading(false);
          timeoutId = setTimeout(fetchFixtures, 30000);
        }
      }
    }

    fetchFixtures();

    return () => {
      active = false;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // Generate teams dynamically from backend data.
  const teams = buildTeams(apiTeams);

  // Find the selected team from the dynamic list.
  const team = getTeam(slug, teams);

  // Wait for API data before checking the team.
  if (fixturesLoading) {
    return (
      <div className="container fx-page">
        <BackLink />
        <p>Loading team fixtures...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container fx-page">
        <BackLink />
        <p>Unable to load fixtures: {error}</p>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="container fx-page">
        <BackLink />

        <header className="fx-head">
          <h1>Team not found</h1>
          <p>Pick a team from the Fixtures list.</p>
        </header>
      </div>
    );
  }

  // Complete season fixtures.
  const fullFixtures = team.fullFixtures || [];

  // Sort fixtures chronologically.
  const sortedFixtures = [...fullFixtures].sort(
    (a, b) =>
      (a.kickoff || "9999").localeCompare(
        b.kickoff || "9999"
      )
  );

  // Last completed match.
  const lastResult = sortedFixtures
    .filter((fixture) => fixture.played && fixture.score)
    .at(-1);

  // Next five upcoming fixtures.
  const nextFixtures = sortedFixtures
    .filter(
      (fixture) => !fixture.started && !fixture.played
    )
    .slice(0, 5);

  // Detect live match.
  const currentMatch = sortedFixtures.find(
    (fixture) => fixture.live
  );

  // Find opponent from the dynamic team list.
  const liveOpponent = teams.find(
    (item) => item.short === currentMatch?.oppShort
  );

  // Prepare live match data.
  const liveMatch = currentMatch
    ? {
        ...currentMatch,
        competition: "Premier League",
        minute: "In progress",
        score: currentMatch.score ?? ["–", "–"],
        opponentCrest: liveOpponent?.crest,
      }
    : null;

  return (
    <div className="container fx-page">
      <BackLink />

      <header className="fx-team-head">
        <TeamCrest team={team} size={88} />

        <div>
          <h1>{team.name}</h1>
          <p>
            {team.fullName} · {team.stadium}
          </p>
        </div>
      </header>

      <LiveMatch
        team={team}
        live={liveMatch}
        lastResult={lastResult}
        nextFixture={nextFixtures[0]}
        teams={teams}
      />

      <NextFixtures fixtures={nextFixtures} />

      <FullSeasonFixtures fixtures={fullFixtures} />
    </div>
  );
}