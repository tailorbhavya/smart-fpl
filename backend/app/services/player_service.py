import time

from app.services.fpl_service import (
    get_fpl_players,
    get_player_trend,
    fetch_fpl_data,
    fetch_fpl_fixtures,
    build_full_team_fixtures
)

# History cache storage
history_cache = {}

# Cache settings
CACHE_DURATION = 1800  # 30 minutes

# Cache storage
players_cache = []
cache_updated_at = 0


def get_cached_players():
    global players_cache, cache_updated_at

    current_time = time.monotonic()

    # Fetch fresh data if cache is empty or expired
    if not players_cache or current_time - cache_updated_at >= CACHE_DURATION:
        players_cache = get_fpl_players()
        cache_updated_at = time.monotonic()

    return players_cache


def get_player_by_id(player_id: str):
    players = get_cached_players()

    for player in players:
        if player["id"] == player_id:
            return player

    return None


def get_all_players():
    return get_cached_players()


def search_players_by_name(name: str):
    players = get_cached_players()
    search_term = name.lower()

    return [
        player for player in players
        if search_term in player["name"].lower()
        or search_term in player["fullName"].lower()
    ]
    
def get_player_history(player_id: str):
    current_time = time.monotonic()

    # Check whether this player's history is already cached.
    if player_id in history_cache:
        cached_data, cached_time = history_cache[player_id]

        if current_time - cached_time < CACHE_DURATION:
            print(f"Returning cached history for player {player_id}")
            return cached_data
    
    print(f"Fetching fresh history for player {player_id}")

    # Fetch fresh history if cache is empty or expired.
    history = get_player_trend(player_id)

    history_cache[player_id] = (history, time.monotonic())

    return history

def get_all_team_fixtures():
    bootstrap_data = fetch_fpl_data()
    fixtures_data = fetch_fpl_fixtures()

    fpl_teams = bootstrap_data["teams"]

    full_fixtures = build_full_team_fixtures(
        fixtures_data,
        fpl_teams
    )

    teams = []

    for team in fpl_teams:
        team_id = team["id"]
        team_code = team["code"]

        team_schedule = full_fixtures[team_id]

        team_schedule.sort(
            key=lambda fixture: fixture["kickoff"] or "9999"
        )

        upcoming_fixtures = [
            fixture
            for fixture in team_schedule
            if not fixture["started"]
            and not fixture["played"]
        ][:5]

        teams.append({
            "team": team["name"],
            "teamShort": team["short_name"],
            "code": team_code,
            "crest": (
                "https://resources.premierleague.com/"
                f"premierleague/badges/100/t{team_code}.png"
            ),
            "fixtures": upcoming_fixtures,
            "fullFixtures": team_schedule
        })

    return teams