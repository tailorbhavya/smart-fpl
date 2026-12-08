import { useEffect, useState } from "react";
import Link from "../components/Link.jsx";
import TeamCrest from "../components/TeamCrest.jsx";
import { buildTeams } from "../data/fixtures.js";

export default function Fixtures() {
  const [teamFixtures, setTeamFixtures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchFixtures() {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/teams/fixtures"
        );

        if (!response.ok) {
          throw new Error("Failed to fetch team fixtures");
        }

        const data = await response.json();
        setTeamFixtures(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchFixtures();
  }, []);

  // Generate the team list dynamically from API data.
  const teams = buildTeams(teamFixtures);

  if (loading) {
    return (
      <div className="container fx-page">
        <p>Loading fixtures...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container fx-page">
        <h1>Fixtures</h1>
        <p>Unable to load fixtures: {error}</p>
      </div>
    );
  }

  return (
    <div className="container fx-page">
      <header className="fx-head">
        <h1>Fixtures</h1>
        <p>Explore upcoming fixtures for Premier League teams.</p>
      </header>

      {teams.length === 0 ? (
        <p>No teams available.</p>
      ) : (
        <ul className="team-list">
          {teams.map((team, i) => {
            const next = team.fixtures?.[0];

            return (
              <li key={team.slug} style={{ "--i": i }}>
                <Link
                  to={`/fixtures/${team.slug}`}
                  className="team-row"
                >
                  <span className="team-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <TeamCrest team={team} size={52} />

                  <span className="team-name">
                    {team.name}
                    <small>{team.stadium}</small>
                  </span>

                  <span className="team-next">
                    {next
                      ? `Next: ${next.opponent} (${next.home ? "H" : "A"})`
                      : "No upcoming fixture"}
                  </span>

                  <svg
                    className="team-chevron"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}