import requests
import time

FPL_FIXTURES_URL = "https://fantasy.premierleague.com/api/fixtures/"
FPL_API_URL = "https://fantasy.premierleague.com/api/bootstrap-static/"
FPL_PLAYER_SUMMARY_URL = (
    "https://fantasy.premierleague.com/api/element-summary/"
)
fixtures_cache = {
    "data": None,
    "timestamp": 0
}

FIXTURES_CACHE_DURATION = 30

def fetch_fpl_data():
    response = requests.get(FPL_API_URL, timeout=15)

    response.raise_for_status()

    return response.json()

def fetch_fpl_fixtures():
    current_time = time.monotonic()

    # Return cached data if it is still fresh
    if (
        fixtures_cache["data"] is not None
        and current_time - fixtures_cache["timestamp"]
        < FIXTURES_CACHE_DURATION
    ):
        return fixtures_cache["data"]

    # Fetch fresh fixture data
    response = requests.get(
        FPL_FIXTURES_URL,
        timeout=15
    )

    response.raise_for_status()

    data = response.json()

    # Update the cache
    fixtures_cache["data"] = data
    fixtures_cache["timestamp"] = time.monotonic()

    return data


def fetch_player_history(player_id):
    url = f"{FPL_PLAYER_SUMMARY_URL}{player_id}/"

    response = requests.get(url, timeout=15)
    response.raise_for_status()

    return response.json()

def get_player_trend(player_id):
    data = fetch_player_history(player_id)

    history = data["history"]

    history.sort(key=lambda gameweek: gameweek["round"])

    recent_gameweeks = history[-8:]

    return [
        {
            "gameweek": gameweek["round"],
            "points": gameweek["total_points"]
        }
        for gameweek in recent_gameweeks
    ]


def build_team_fixtures(fixtures, teams):
    from datetime import datetime

    team_names = {
        team["id"]: {
            "name": team["name"],
            "short_name": team["short_name"]
        }
        for team in teams
    }

    team_fixtures = {
        team_id: []
        for team_id in team_names
    }

    upcoming = [
        fixture for fixture in fixtures
        if not fixture.get("finished")
        and not fixture.get("finished_provisional")
        and not fixture.get("started")
        and fixture["event"] is not None
    ]

    upcoming.sort(
        key=lambda fixture: (
            fixture["event"],
            fixture["kickoff_time"] or "9999"
        )
    )

    for fixture in upcoming:
        home_id = fixture["team_h"]
        away_id = fixture["team_a"]

        kickoff = fixture["kickoff_time"]

        if kickoff:
            date = datetime.fromisoformat(
                kickoff.replace("Z", "+00:00")
            ).strftime("%a %d %b")
        else:
            date = "Date TBC"

        # Home team's fixture
        team_fixtures[home_id].append({
            "gw": fixture["event"],
            "opponent": team_names[away_id]["name"],
            "oppShort": team_names[away_id]["short_name"],
            "home": True,
            "date": date,
            "difficulty": fixture["team_h_difficulty"],
            "played": False,

            # Compatibility with Player schema
            "opp": team_names[away_id]["short_name"],
            "fdr": fixture["team_h_difficulty"]
        })

        # Away team's fixture
        team_fixtures[away_id].append({
            "gw": fixture["event"],
            "opponent": team_names[home_id]["name"],
            "oppShort": team_names[home_id]["short_name"],
            "home": False,
            "date": date,
            "difficulty": fixture["team_a_difficulty"],
            "played": False,

            # Compatibility with Player schema
            "opp": team_names[home_id]["short_name"],
            "fdr": fixture["team_a_difficulty"]
        })

    return {
        team_id: matches[:5]
        for team_id, matches in team_fixtures.items()
    }

def build_full_team_fixtures(fixtures, teams):
    from datetime import datetime

    team_names = {
        team["id"]: {
            "name": team["name"],
            "short_name": team["short_name"]
        }
        for team in teams
    }

    team_fixtures = {
        team_id: []
        for team_id in team_names
    }

    for fixture in fixtures:
        home_id = fixture["team_h"]
        away_id = fixture["team_a"]

        kickoff = fixture["kickoff_time"]

        if kickoff:
            date = datetime.fromisoformat(
                kickoff.replace("Z", "+00:00")
            ).strftime("%a %d %b")
        else:
            date = "Date TBC"

        # Match status detection
        started = fixture.get("started", False)
        finished = fixture.get("finished", False)
        finished_provisional = fixture.get(
            "finished_provisional", False
        )

        played = finished or finished_provisional

        is_live = bool(started and not played)

        # Match scores
        home_score = fixture.get("team_h_score")
        away_score = fixture.get("team_a_score")

        has_score = (
            home_score is not None
            and away_score is not None
        )

        # Home team's fixture
        team_fixtures[home_id].append({
            "gw": fixture["event"],
            "opponent": team_names[away_id]["name"],
            "oppShort": team_names[away_id]["short_name"],
            "home": True,
            "date": date,
            "kickoff": kickoff,
            "difficulty": fixture["team_h_difficulty"],
            "played": played,
            "started": bool(started),
            "live": is_live,
            "score": [
                home_score,
                away_score
            ] if has_score and (is_live or played) else None
        })

        # Away team's fixture
        team_fixtures[away_id].append({
            "gw": fixture["event"],
            "opponent": team_names[home_id]["name"],
            "oppShort": team_names[home_id]["short_name"],
            "home": False,
            "date": date,
            "kickoff": kickoff,
            "difficulty": fixture["team_a_difficulty"],
            "played": played,
            "started": bool(started),
            "live": is_live,
            "score": [
                away_score,
                home_score
            ] if has_score and (is_live or played) else None
        })

    return team_fixtures

def transform_player_data(data, team_fixtures=None):
    if team_fixtures is None:
        team_fixtures = {}
    
    teams = {
        team["id"]: team
        for team in data["teams"]
    }

    positions = {
        1: "GK",
        2: "DEF",
        3: "MID",
        4: "FWD"
    }

    transformed_players = []

    for player in data["elements"]:
        team = teams[player["team"]]

        transformed_player = {
            "id": str(player["id"]),
            "name": player["web_name"],
            "fullName": f'{player["first_name"]} {player["second_name"]}',
            "team": team["name"],
            "teamShort": team["short_name"],
            "pos": positions[player["element_type"]],

            "price": player["now_cost"] / 10,
            "ppg": float(player["points_per_game"]),
            "ownership": float(player["selected_by_percent"]),
            "points": player["total_points"],
            "form": float(player["form"]),

            "goals": player["goals_scored"],
            "assists": player["assists"],
            "minutes": player["minutes"],
            "starts": player["starts"],

            
# Attacking statistics
"xG": float(player["expected_goals"]),
"xA": float(player["expected_assists"]),
"xGI": float(player["expected_goal_involvements"]),

# Per-90 statistics
"xGPer90": float(player["expected_goals_per_90"]),
"xAPer90": float(player["expected_assists_per_90"]),
"xGCPer90": float(player["expected_goals_conceded_per_90"]),

# Defensive statistics
"cleanSheets": player["clean_sheets"],
"saves": player["saves"],
"goalsConceded": player["goals_conceded"],
"xGC": float(player["expected_goals_conceded"]),

# Availability
"status": player["status"],
"chanceOfPlaying": player["chance_of_playing_next_round"],
"news": player["news"],

# ICT components
"influence": float(player["influence"]),
"creativity": float(player["creativity"]),
"threat": float(player["threat"]),

            # Temporary placeholders: these aren't in bootstrap-static.
            "shots": 0,
            "bigChances": 0,
            "keyPasses": 0,

            "transfers": str(player["transfers_in_event"]),
            "bonus": player["bonus"],
            "ict": float(player["ict_index"]),

            # We'll populate these using additional FPL endpoints.
            "trend": [],
            "fixtures": team_fixtures.get(player["team"], [])
        }

        transformed_players.append(transformed_player)

    return transformed_players

def get_fpl_players():
    data = fetch_fpl_data()

    fixtures = fetch_fpl_fixtures()

    team_fixtures = build_team_fixtures(
        fixtures,
        data["teams"]
    )

    return transform_player_data(data, team_fixtures)

if __name__ == "__main__":
    trend = get_player_trend(1)

    print("Raya's recent performance:")
    print(trend)