from collections import Counter

from app.services.player_service import get_cached_players
from app.services.rating_service import get_cached_ratings


VALID_FORMATIONS = {
    (3, 4, 3),
    (3, 5, 2),
    (4, 3, 3),
    (4, 4, 2),
    (4, 5, 1),
    (5, 2, 3),
    (5, 3, 2),
    (5, 4, 1)
}

def build_player_lookup():

    players = get_cached_players()

    return {
        player["id"]: player
        for player in players
    }

def build_rating_lookup():

    ratings = get_cached_ratings()

    return {
        rating["id"]: rating
        for rating in ratings
    }

def resolve_squad_players(player_ids, player_lookup):

    squad_players = []

    for player_id in player_ids:

        player = player_lookup.get(player_id)

        if player is None:
            raise ValueError(
                f"Player with ID {player_id} not found"
            )

        squad_players.append(player)

    return squad_players

def validate_formation(starting_players):

    positions = Counter(
        player["pos"]
        for player in starting_players
    )

    formation = (
        positions["DEF"],
        positions["MID"],
        positions["FWD"]
    )

    if (
        len(starting_players) != 11
        or positions["GK"] != 1
        or formation not in VALID_FORMATIONS
    ):
        raise ValueError(
            "Invalid starting XI formation"
        )

    return "-".join(
        str(count) for count in formation
    )

def attach_player_ratings(players, rating_lookup):

    enriched_players = []

    for player in players:

        rating = rating_lookup.get(player["id"])

        enriched_players.append({
            **player,
            "rating": rating
        })

    return enriched_players

def get_squad_data(starting_xi_ids, bench_ids):

    all_ids = starting_xi_ids + bench_ids

    if len(starting_xi_ids) != 11 or len(bench_ids) != 4:
        raise ValueError("Invalid squad size")

    if len(all_ids) != len(set(all_ids)):
        raise ValueError("Duplicate players are not allowed")

    player_lookup = build_player_lookup()

    starting_players = resolve_squad_players(
        starting_xi_ids,
        player_lookup
    )

    bench_players = resolve_squad_players(
        bench_ids,
        player_lookup
    )

    formation = validate_formation(starting_players)

    rating_lookup = build_rating_lookup()

    starting_players = attach_player_ratings(
        starting_players,
        rating_lookup
    )

    bench_players = attach_player_ratings(
        bench_players,
        rating_lookup
    )

    return {
        "formation": formation,
        "startingXI": starting_players,
        "bench": bench_players
    }

SQUAD_WEIGHTS = {
    "startingXI": 0.85,
    "bench": 0.15
}


def get_effective_rating(player):

    rating = player.get("rating")

    if rating is None:
        return None

    return rating.get("adjustedScore")


def calculate_group_score(players):

    scores = []

    for player in players:

        score = get_effective_rating(player)

        if score is not None:
            scores.append(score)

    if not scores:
        return None

    return round(sum(scores) / len(scores), 2)


def calculate_squad_score(starting_players, bench_players):

    starting_score = calculate_group_score(starting_players)
    bench_score = calculate_group_score(bench_players)

    overall_score = None

    if starting_score is not None and bench_score is not None:

        overall_score = round(
            starting_score * SQUAD_WEIGHTS["startingXI"]
            + bench_score * SQUAD_WEIGHTS["bench"],
            2
        )

    return {
        "overall": overall_score,
        "startingXI": starting_score,
        "bench": bench_score
    }


def classify_squad(score):

    if score is None:
        return "Insufficient data"

    if score >= 90:
        return "Elite"

    if score >= 80:
        return "Excellent"

    if score >= 70:
        return "Strong"

    if score >= 60:
        return "Balanced"

    if score >= 50:
        return "Average"

    if score >= 40:
        return "Below Average"

    return "Needs Improvement"


def calculate_positional_strength(players):

    positions = {
        "GK": [],
        "DEF": [],
        "MID": [],
        "FWD": []
    }

    for player in players:

        position = player["pos"]

        if position in positions:
            positions[position].append(player)

    return {
        position: {
            "playerCount": len(group),
            "score": calculate_group_score(group)
        }
        for position, group in positions.items()
    }


def calculate_rating_coverage(players):

    rated_players = sum(
        1 for player in players
        if get_effective_rating(player) is not None
    )

    total_players = len(players)

    return {
        "ratedPlayers": rated_players,
        "totalPlayers": total_players,
        "percentage": round(
            rated_players / total_players * 100, 2
        ) if total_players else 0
    }

def analyse_squad(starting_xi_ids, bench_ids):

    squad = get_squad_data(
        starting_xi_ids,
        bench_ids
    )

    starting_players = squad["startingXI"]
    bench_players = squad["bench"]

    all_players = starting_players + bench_players

    scores = calculate_squad_score(
        starting_players,
        bench_players
    )

    return {
        "formation": squad["formation"],

        "scores": scores,

        "classification": classify_squad(
            scores["overall"]
        ),

        "positionalStrength": calculate_positional_strength(
            starting_players
        ),

        "ratingCoverage": {
            "overall": calculate_rating_coverage(all_players),
            "startingXI": calculate_rating_coverage(starting_players),
            "bench": calculate_rating_coverage(bench_players)
        },

        "performance": {
            "overall": calculate_performance_metrics(all_players),
            "startingXI": calculate_performance_metrics(starting_players),
            "bench": calculate_performance_metrics(bench_players)
        },

        "fixtureAnalysis": calculate_fixture_analysis(
            starting_players
        ),

        "availability": {
            "overall": calculate_availability_analysis(all_players),
            "startingXI": calculate_availability_analysis(starting_players),
            "bench": calculate_availability_analysis(bench_players)
        }
    }

def calculate_performance_metrics(players):

    if not players:
        return None

    player_count = len(players)

    return {
        "playerCount": player_count,

        "totalPoints": sum(
            p["points"] for p in players
        ),

        "averagePoints": round(
            sum(p["points"] for p in players) / player_count, 2
        ),

        "averageForm": round(
            sum(p["form"] for p in players) / player_count, 2
        ),

        "averagePPG": round(
            sum(p["ppg"] for p in players) / player_count, 2
        ),

        "totalGoals": sum(
            p["goals"] for p in players
        ),

        "totalAssists": sum(
            p["assists"] for p in players
        ),

        "totalCleanSheets": sum(
            p["cleanSheets"] for p in players
        ),

        "totalXG": round(
            sum(p["xG"] for p in players), 2
        ),

        "totalXA": round(
            sum(p["xA"] for p in players), 2
        ),

        "totalXGI": round(
            sum(p["xGI"] for p in players), 2
        ),

        "squadValue": round(
            sum(p["price"] for p in players), 1
        ),

        "averageOwnership": round(
            sum(p["ownership"] for p in players) / player_count, 2
        )
    }

def calculate_fixture_analysis(players):

    fixture_scores = []
    difficulties = []

    favourable = 0
    moderate = 0
    difficult = 0

    player_fixtures = []

    for player in players:

        rating = player.get("rating") or {}
        components = rating.get("components") or {}

        fixture_score = components.get("fixtures")

        if fixture_score is not None:
            fixture_scores.append(fixture_score)

        fixtures = player.get("fixtures", [])[:5]

        valid_difficulties = []

        for fixture in fixtures:

            fdr = fixture.get("fdr")

            if fdr is None or not 1 <= fdr <= 5:
                continue

            difficulties.append(fdr)
            valid_difficulties.append(fdr)

            if fdr <= 2:
                favourable += 1

            elif fdr == 3:
                moderate += 1

            else:
                difficult += 1

        average_fdr = (
            round(
                sum(valid_difficulties) / len(valid_difficulties),
                2
            )
            if valid_difficulties else None
        )

        player_fixtures.append({
            "id": player["id"],
            "name": player["name"],
            "team": player["team"],
            "position": player["pos"],
            "fixtureScore": fixture_score,
            "averageDifficulty": average_fdr,
            "fixtures": fixtures
        })

    total_fixtures = len(difficulties)

    return {
        "fixtureScore": round(
            sum(fixture_scores) / len(fixture_scores), 2
        ) if fixture_scores else None,

        "averageDifficulty": round(
            sum(difficulties) / total_fixtures, 2
        ) if total_fixtures else None,

        "totalFixtures": total_fixtures,

        "distribution": {
            "favourable": favourable,
            "moderate": moderate,
            "difficult": difficult
        },

        "players": player_fixtures
    }

def calculate_availability_analysis(players):

    available = 0
    at_risk = 0
    unavailable = 0
    unknown = 0

    risk_players = []

    for player in players:

        rating = player.get("rating") or {}

        availability = rating.get("availability")

        if availability is None:

            unknown += 1
            classification = "Unknown"

        elif availability == 1:

            available += 1
            classification = "Available"

        elif availability == 0:

            unavailable += 1
            classification = "Unavailable"

        else:

            at_risk += 1
            classification = "At Risk"

        if classification != "Available":

            risk_players.append({
                "id": player["id"],
                "name": player["name"],
                "team": player["team"],
                "position": player["pos"],
                "status": player.get("status"),
                "availability": availability,
                "chanceOfPlaying": player.get("chanceOfPlaying"),
                "classification": classification,
                "news": player.get("news", "")
            })

    risk_players.sort(
        key=lambda p: (
            p["availability"]
            if p["availability"] is not None
            else 2
        )
    )

    return {
        "totalPlayers": len(players),
        "available": available,
        "atRisk": at_risk,
        "unavailable": unavailable,
        "unknown": unknown,
        "riskPlayers": risk_players
    }
