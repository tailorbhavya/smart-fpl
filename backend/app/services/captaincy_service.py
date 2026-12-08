from app.services.analytics_service import get_squad_data

from app.services.recommendation_service import (
    build_player_summary
)

from app.utils.normalization import inverse_normalize


CAPTAINCY_WEIGHTS = {
    "fixtures": 0.30,
    "form": 0.30,
    "underlying": 0.20,
    "playing_time": 0.15,
    "home_advantage": 0.05
}

MAX_CAPTAINCY_CANDIDATES = 5
MIN_CAPTAINCY_AVAILABILITY = 0.75


def get_next_gameweek_fixtures(player):

    fixtures = [
        fixture
        for fixture in player.get("fixtures", [])
        if fixture.get("gw") is not None
    ]

    if not fixtures:
        return []

    next_gw = min(
        fixture["gw"] for fixture in fixtures
    )

    return [
        fixture
        for fixture in fixtures
        if fixture["gw"] == next_gw
    ]


def calculate_next_fixture_score(fixtures):

    scores = []

    for fixture in fixtures:

        difficulty = fixture.get("fdr")

        if difficulty is None or not 1 <= difficulty <= 5:
            continue

        scores.append(
            inverse_normalize(difficulty, 1, 5)
        )

    if not scores:
        return None

    return round(sum(scores) / len(scores), 2)


def calculate_home_advantage(fixtures):

    if not fixtures:
        return None

    home_matches = sum(
        fixture["home"] for fixture in fixtures
    )

    return round(
        home_matches / len(fixtures) * 100,
        2
    )


def generate_captaincy_reasons(components, fixtures):

    reasons = []

    if (components.get("form") or 0) >= 75:
        reasons.append("Strong recent form")

    if (components.get("fixtures") or 0) >= 75:
        reasons.append("Favourable upcoming opponent")

    if (components.get("underlying") or 0) >= 75:
        reasons.append("Strong underlying statistics")

    if (components.get("playing_time") or 0) >= 85:
        reasons.append("Consistent playing time")

    if components.get("home_advantage") == 100:
        reasons.append("Home fixture advantage")

    if len(fixtures) > 1:
        reasons.append("Multiple upcoming gameweek fixtures")

    if not reasons:
        reasons.append("Competitive overall captaincy rating")

    return reasons


def calculate_captaincy_score(player, target_gw):

    rating = player.get("rating") or {}

    availability = rating.get("availability")

    if (
        availability is None
        or availability < MIN_CAPTAINCY_AVAILABILITY
    ):
        return None

    if rating.get("score") is None:
        return None

    rating_components = rating.get("components") or {}

    fixtures = [
        fixture
        for fixture in get_next_gameweek_fixtures(player)
        if fixture["gw"] == target_gw
    ]

    if not fixtures:
        return None

    components = {
        "fixtures": calculate_next_fixture_score(fixtures),
        "form": rating_components.get("form"),
        "underlying": rating_components.get("underlying"),
        "playing_time": rating_components.get("playing_time"),
        "home_advantage": calculate_home_advantage(fixtures)
    }

    if (
        components["fixtures"] is None
        or components["form"] is None
    ):
        return None

    weighted_score = 0
    total_weight = 0

    for component, score in components.items():

        if score is None:
            continue

        weight = CAPTAINCY_WEIGHTS[component]

        weighted_score += score * weight
        total_weight += weight

    if total_weight == 0:
        return None

    base_score = weighted_score / total_weight

    captaincy_score = round(
        base_score * availability,
        2
    )

    return {
        "player": build_player_summary(player),

        "captaincyScore": captaincy_score,

        "baseCaptaincyScore": round(base_score, 2),

        "dataCoverage": round(total_weight * 100, 2),

        "components": components,

        "fixtures": fixtures,

        "reasons": generate_captaincy_reasons(
            components,
            fixtures
        )
    }


def generate_captaincy_recommendations(
    starting_xi_ids,
    bench_ids
):

    squad = get_squad_data(
        starting_xi_ids,
        bench_ids
    )

    starting_players = squad["startingXI"]

    upcoming_gameweeks = [
        fixture["gw"]
        for player in starting_players + squad["bench"]
        for fixture in player.get("fixtures", [])
        if fixture.get("gw") is not None
    ]

    target_gw = (
        min(upcoming_gameweeks)
        if upcoming_gameweeks else None
    )

    candidates = []

    for player in starting_players:

        candidate = calculate_captaincy_score(
            player,
            target_gw
        )

        if candidate is not None:
            candidates.append(candidate)

    candidates.sort(
        key=lambda candidate: (
            candidate["captaincyScore"]
        ),
        reverse=True
    )

    candidates = candidates[:MAX_CAPTAINCY_CANDIDATES]

    return {
        "gameweek": target_gw,

        "captain": (
            candidates[0]
            if len(candidates) >= 1
            else None
        ),

        "viceCaptain": (
            candidates[1]
            if len(candidates) >= 2
            else None
        ),

        "totalCandidates": len(candidates),

        "candidates": candidates
    }