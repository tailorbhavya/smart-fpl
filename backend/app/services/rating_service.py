from app.services.player_service import get_cached_players
import time
from app.services.fpl_service import (
    fetch_fpl_data,
    fetch_fpl_fixtures
)

from app.utils.normalization import (
    clamp,
    min_max_normalize,
    inverse_normalize,
    percentile_normalize
)


RATING_WEIGHTS = {
    "form": 0.30,
    "performance": 0.25,
    "fixtures": 0.20,
    "underlying": 0.15,
    "playing_time": 0.10
}


MIN_REFERENCE_MINUTES = 450

FIXTURE_WEIGHTS = [
    0.35,
    0.25,
    0.20,
    0.12,
    0.08
]

PLAYING_TIME_WEIGHTS = {
    "minutes": 0.60,
    "starts": 0.40
}

UNDERLYING_WEIGHTS = {
    "GK": {
        "savesPer90": 0.40,
        "cleanSheetRate": 0.30,
        "xGCPer90": 0.30
    },
    "DEF": {
        "cleanSheetRate": 0.30,
        "xGCPer90": 0.30,
        "xGPer90": 0.20,
        "xAPer90": 0.20
    },
    "MID": {
        "xGPer90": 0.60,
        "xAPer90": 0.40
    },
    "FWD": {
        "xGPer90": 0.80,
        "xAPer90": 0.20
    }
}

RATING_CACHE_DURATION = 1800

ratings_cache = []
ratings_cache_updated_at = 0

INVERSE_METRICS = {
    "xGCPer90"
}

def group_players_by_position(players):
    groups = {
        "GK": [],
        "DEF": [],
        "MID": [],
        "FWD": []
    }

    for player in players:
        position = player["pos"]

        if position in groups:
            groups[position].append(player)

    return groups


def get_reference_players(players):
    return [
        player for player in players
        if player["minutes"] >= MIN_REFERENCE_MINUTES
    ]


def get_position_reference(player, players):
    """
    Find eligible reference players
    belonging to the same position.
    """

    same_position = [
        candidate for candidate in players
        if candidate["pos"] == player["pos"]
    ]

    return get_reference_players(same_position)


def calculate_form_score(player, reference_players):
    """
    Calculate recent form percentile.
    """

    if player["minutes"] == 0:
        return None

    form_values = [
        candidate["form"]
        for candidate in reference_players
    ]

    return percentile_normalize(
        player["form"],
        form_values
    )


def calculate_performance_score(player, reference_players):
    """
    Calculate season performance percentile
    using points per game.
    """

    if player["minutes"] == 0:
        return None

    ppg_values = [
        candidate["ppg"]
        for candidate in reference_players
    ]

    return percentile_normalize(
        player["ppg"],
        ppg_values
    )
    

def calculate_fixture_score(player):
    """
    Calculate a weighted upcoming fixture score.

    Earlier fixtures receive greater importance.
    Easier fixtures receive higher scores.
    """

    fixtures = player.get("fixtures", [])

    if not fixtures:
        return None

    fixtures = fixtures[:5]

    weighted_difficulty = 0
    total_weight = 0

    for index, fixture in enumerate(fixtures):

        difficulty = fixture.get("fdr")

        if difficulty is None:
            continue

        if not 1 <= difficulty <= 5:
            continue

        weight = FIXTURE_WEIGHTS[index]

        weighted_difficulty += difficulty * weight

        total_weight += weight

    if total_weight == 0:
        return None

    average_difficulty = (
        weighted_difficulty / total_weight
    )

    return inverse_normalize(
        average_difficulty,
        1,
        5
    )

def get_underlying_metrics(player):
    """
    Extract and calculate underlying statistics.
    """

    minutes = player["minutes"]

    if minutes <= 0:
        return {}

    full_matches = minutes / 90

    return {
        "savesPer90": (
            player["saves"] / full_matches
        ),

        "cleanSheetRate": (
            player["cleanSheets"] / full_matches
        ),

        "xGCPer90": player["xGCPer90"],

        "xGPer90": player["xGPer90"],

        "xAPer90": player["xAPer90"]
    }
    
def calculate_metric_score(
    metric,
    value,
    reference_values
):
    """
    Normalize an individual underlying metric.
    """

    score = percentile_normalize(
        value,
        reference_values
    )

    if score is None:
        return None

    if metric in INVERSE_METRICS:
        score = 100 - score

    return round(score, 2)

def adjust_sample_confidence(score, minutes):
    """
    Reduce the influence of small sample sizes.
    """

    confidence = clamp(
        minutes / MIN_REFERENCE_MINUTES,
        0,
        1
    )

    adjusted_score = (
        50 + (score - 50) * confidence
    )

    return round(adjusted_score, 2)

def calculate_underlying_score(
    player,
    reference_players
):
    """
    Calculate position-specific underlying
    statistics score.
    """

    position = player["pos"]

    if position not in UNDERLYING_WEIGHTS:
        return None

    if player["minutes"] <= 0:
        return None

    weights = UNDERLYING_WEIGHTS[position]

    player_metrics = get_underlying_metrics(
        player
    )

    reference_metrics = [
        get_underlying_metrics(candidate)
        for candidate in reference_players
        if candidate["pos"] == position
        and candidate["minutes"] > 0
    ]

    weighted_score = 0
    total_weight = 0

    for metric, weight in weights.items():

        value = player_metrics.get(metric)

        if value is None:
            continue

        reference_values = [
            metrics[metric]
            for metrics in reference_metrics
            if metrics.get(metric) is not None
        ]

        score = calculate_metric_score(
            metric,
            value,
            reference_values
        )

        if score is None:
            continue

        weighted_score += score * weight
        total_weight += weight

    if total_weight == 0:
        return None

    final_score = (
        weighted_score / total_weight
    )

    return adjust_sample_confidence(
        final_score,
        player["minutes"]
    )

def calculate_playing_time_score(player, matches_played):
    """
    Calculate season-long playing-time reliability
    using minutes and starting frequency.
    """

    if matches_played <= 0:
        return None

    maximum_minutes = matches_played * 90

    minutes_score = min_max_normalize(
        player["minutes"],
        0,
        maximum_minutes
    )

    starts_score = min_max_normalize(
        player["starts"],
        0,
        matches_played
    )

    score = (
        minutes_score * PLAYING_TIME_WEIGHTS["minutes"]
        + starts_score * PLAYING_TIME_WEIGHTS["starts"]
    )

    return round(clamp(score), 2)

def calculate_availability_factor(player):
    """
    Estimate next-round availability using
    FPL status and chance of playing.
    """

    status = player.get("status")

    chance = player.get("chanceOfPlaying")

    if status in {"s", "u", "n"}:
        return 0.0

    if chance is not None:
        return round(
            clamp(chance / 100, 0, 1),
            2
        )

    if status == "a":
        return 1.0

    if status == "d":
        return 0.5

    if status == "i":
        return 0.0

    return None

def get_team_matches_played(fixtures):
    """
    Count completed Premier League matches
    for every team.
    """

    matches_played = {}

    for fixture in fixtures:

        if not fixture.get("finished"):
            continue

        home_team = fixture["team_h"]
        away_team = fixture["team_a"]

        matches_played[home_team] = (
            matches_played.get(home_team, 0) + 1
        )

        matches_played[away_team] = (
            matches_played.get(away_team, 0) + 1
        )

    return matches_played

def calculate_player_rating(
    player,
    reference_players,
    matches_played
):
    """
    Calculate the complete Smart FPL Score
    for an individual player.
    """

    components = {
        "form": calculate_form_score(
            player,
            reference_players
        ),

        "performance": calculate_performance_score(
            player,
            reference_players
        ),

        "fixtures": calculate_fixture_score(
            player
        ),

        "underlying": calculate_underlying_score(
            player,
            reference_players
        ),

        "playing_time": calculate_playing_time_score(
            player,
            matches_played
        )
    }

    weighted_score = 0
    total_weight = 0

    for component, score in components.items():

        if score is None:
            continue

        weight = RATING_WEIGHTS[component]

        weighted_score += score * weight
        total_weight += weight

    base_score = None

    if (
        total_weight > 0
        and player["minutes"] > 0
        and components["form"] is not None
        and components["performance"] is not None
    ):
        base_score = round(
            clamp(weighted_score / total_weight),
            2
        )

    availability = calculate_availability_factor(
        player
    )

    adjusted_score = None

    if base_score is not None and availability is not None:
        adjusted_score = round(
            base_score * availability,
            2
        )

    return {
        "id": player["id"],
        "name": player["name"],
        "team": player["team"],
        "position": player["pos"],
        "price": player["price"],

        "score": base_score,
        "adjustedScore": adjusted_score,

        "availability": availability,
        "dataCoverage": round(total_weight * 100, 2),

        "components": components
    }

def get_all_player_ratings():
    """
    Generate Smart FPL Scores for every player
    in the current FPL database.
    """

    players = get_cached_players()

    bootstrap_data = fetch_fpl_data()
    fixtures = fetch_fpl_fixtures()

    matches_by_team = get_team_matches_played(
        fixtures
    )

    team_ids = {
        team["name"]: team["id"]
        for team in bootstrap_data["teams"]
    }

    position_groups = group_players_by_position(
        players
    )

    reference_groups = {
        position: get_reference_players(group)
        for position, group in position_groups.items()
    }

    ratings = []

    for player in players:

        position = player["pos"]

        reference = reference_groups.get(
            position,
            []
        )

        team_id = team_ids.get(
            player["team"]
        )

        matches_played = matches_by_team.get(
            team_id,
            0
        )

        rating = calculate_player_rating(
            player,
            reference,
            matches_played
        )

        ratings.append(rating)

    ratings.sort(
        key=lambda player: (
            player["score"]
            if player["score"] is not None
            else -1
        ),
        reverse=True
    )

    return ratings

def get_cached_ratings():
    """
    Return cached player ratings.

    Recalculate ratings when the cache expires.
    """

    global ratings_cache
    global ratings_cache_updated_at

    current_time = time.monotonic()

    if (
        not ratings_cache
        or current_time - ratings_cache_updated_at
        >= RATING_CACHE_DURATION
    ):
        print("Calculating fresh player ratings")

        ratings_cache = get_all_player_ratings()

        ratings_cache_updated_at = time.monotonic()

    else:
        print("Returning cached player ratings")

    return ratings_cache


def get_player_rating_by_id(player_id: str):
    """
    Retrieve the rating of an individual player.
    """

    ratings = get_cached_ratings()

    for player in ratings:

        if player["id"] == player_id:
            return player

    return None
