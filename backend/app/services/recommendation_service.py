from app.services.analytics_service import (
    get_squad_data,
    get_effective_rating,
    build_player_lookup,
    build_rating_lookup
)


MAX_TRANSFER_TARGETS = 3
MAX_ALTERNATIVES = 3

MIN_RATING_IMPROVEMENT = 5
MIN_CANDIDATE_MINUTES = 450
MIN_AVAILABILITY = 0.75


COMPONENT_LABELS = {
    "form": "Stronger recent form",
    "performance": "Better points per game",
    "fixtures": "More favourable upcoming fixtures",
    "underlying": "Stronger underlying statistics",
    "playing_time": "More consistent playing time"
}


def build_player_summary(player):

    rating = player.get("rating") or {}

    return {
        "id": player["id"],
        "name": player["name"],
        "team": player["team"],
        "position": player["pos"],
        "price": player["price"],
        "score": rating.get("score"),
        "adjustedScore": rating.get("adjustedScore"),
        "availability": rating.get("availability"),
        "form": player["form"],
        "ppg": player["ppg"],
        "points": player["points"]
    }


def identify_transfer_targets(starting_players):

    rated_players = [
        player
        for player in starting_players
        if get_effective_rating(player) is not None
    ]

    rated_players.sort(
        key=lambda player: get_effective_rating(player)
    )

    return rated_players[:MAX_TRANSFER_TARGETS]


def generate_transfer_reasons(outgoing, incoming):

    outgoing_rating = outgoing.get("rating") or {}
    incoming_rating = incoming.get("rating") or {}

    outgoing_components = (
        outgoing_rating.get("components") or {}
    )

    incoming_components = (
        incoming_rating.get("components") or {}
    )

    improvements = []

    for component, label in COMPONENT_LABELS.items():

        old_score = outgoing_components.get(component)
        new_score = incoming_components.get(component)

        if old_score is None or new_score is None:
            continue

        difference = new_score - old_score

        if difference >= 10:

            improvements.append({
                "component": component,
                "message": label,
                "improvement": round(difference, 2)
            })

    improvements.sort(
        key=lambda item: item["improvement"],
        reverse=True
    )

    reasons = [
        item["message"]
        for item in improvements[:3]
    ]

    old_availability = outgoing_rating.get("availability")
    new_availability = incoming_rating.get("availability")

    if (
        old_availability is not None
        and new_availability is not None
        and new_availability > old_availability
    ):
        reasons.insert(0, "Better player availability")

    if incoming["price"] < outgoing["price"]:
        reasons.append("Lower current market price")

    if not reasons:
        reasons.append("Higher overall adjusted player rating")

    return reasons[:4]


def find_transfer_alternatives(
    outgoing,
    all_players,
    rating_lookup,
    squad_ids
):

    outgoing_score = get_effective_rating(outgoing)

    if outgoing_score is None:
        return []

    alternatives = []

    for player in all_players:

        if player["id"] in squad_ids:
            continue

        if player["pos"] != outgoing["pos"]:
            continue

        if player["minutes"] < MIN_CANDIDATE_MINUTES:
            continue

        rating = rating_lookup.get(player["id"])

        if rating is None:
            continue

        availability = rating.get("availability")
        candidate_score = rating.get("adjustedScore")

        if availability is None:
            continue

        if availability < MIN_AVAILABILITY:
            continue

        if candidate_score is None:
            continue

        improvement = round(
            candidate_score - outgoing_score,
            2
        )

        if improvement < MIN_RATING_IMPROVEMENT:
            continue

        incoming = {
            **player,
            "rating": rating
        }

        alternatives.append({
            "player": build_player_summary(incoming),

            "ratingImprovement": improvement,

            "priceDifference": round(
                incoming["price"] - outgoing["price"],
                1
            ),

            "reasons": generate_transfer_reasons(
                outgoing,
                incoming
            )
        })

    alternatives.sort(
        key=lambda item: (
            -item["ratingImprovement"],
            item["priceDifference"]
        )
    )

    return alternatives[:MAX_ALTERNATIVES]


def generate_transfer_recommendations(
    starting_xi_ids,
    bench_ids
):

    squad = get_squad_data(
        starting_xi_ids,
        bench_ids
    )

    starting_players = squad["startingXI"]

    squad_ids = set(starting_xi_ids + bench_ids)

    all_players = list(
        build_player_lookup().values()
    )

    rating_lookup = build_rating_lookup()

    targets = identify_transfer_targets(
        starting_players
    )

    recommendations = []

    for outgoing in targets:

        alternatives = find_transfer_alternatives(
            outgoing,
            all_players,
            rating_lookup,
            squad_ids
        )

        if not alternatives:
            continue

        recommendations.append({
            "outgoing": build_player_summary(outgoing),
            "alternatives": alternatives,
            "bestImprovement": alternatives[0][
                "ratingImprovement"
            ]
        })

    recommendations.sort(
        key=lambda item: item["bestImprovement"],
        reverse=True
    )

    return {
        "totalRecommendations": len(recommendations),
        "recommendations": recommendations
    }