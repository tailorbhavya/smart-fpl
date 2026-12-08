from app.services.analytics_service import (
    get_squad_data,
    get_effective_rating,
    calculate_group_score,
    calculate_squad_score,
    VALID_FORMATIONS
)

from app.services.recommendation_service import (
    build_player_summary
)


def group_squad_players(players):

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

    for group in groups.values():

        group.sort(
            key=lambda player: (
                get_effective_rating(player)
                if get_effective_rating(player) is not None
                else -1
            ),
            reverse=True
        )

    return groups


def build_formation_lineup(groups, formation):

    defenders, midfielders, forwards = formation

    requirements = {
        "GK": 1,
        "DEF": defenders,
        "MID": midfielders,
        "FWD": forwards
    }

    starting_players = []

    for position, required in requirements.items():

        eligible = [
            player
            for player in groups[position]
            if get_effective_rating(player) is not None
        ]

        if len(eligible) < required:
            return None

        starting_players.extend(
            eligible[:required]
        )

    return starting_players


def evaluate_formations(all_players):

    groups = group_squad_players(all_players)

    results = []

    for formation in sorted(VALID_FORMATIONS):

        starting_players = build_formation_lineup(
            groups,
            formation
        )

        if starting_players is None:
            continue

        starting_ids = {
            player["id"]
            for player in starting_players
        }

        bench_players = [
            player
            for player in all_players
            if player["id"] not in starting_ids
        ]

        scores = calculate_squad_score(
            starting_players,
            bench_players
        )

        results.append({
            "formation": "-".join(
                str(count) for count in formation
            ),

            "startingXI": starting_players,

            "bench": bench_players,

            "scores": scores
        })

    results.sort(
        key=lambda result: result["scores"]["startingXI"],
        reverse=True
    )

    return results


def identify_lineup_changes(
    current_players,
    recommended_players
):

    current_ids = {
        player["id"]
        for player in current_players
    }

    recommended_ids = {
        player["id"]
        for player in recommended_players
    }

    promoted = [
        build_player_summary(player)
        for player in recommended_players
        if player["id"] not in current_ids
    ]

    benched = [
        build_player_summary(player)
        for player in current_players
        if player["id"] not in recommended_ids
    ]

    return {
        "promoted": promoted,
        "benched": benched,
        "totalChanges": len(promoted)
    }


def generate_lineup_recommendations(
    starting_xi_ids,
    bench_ids
):

    squad = get_squad_data(
        starting_xi_ids,
        bench_ids
    )

    current_starting = squad["startingXI"]
    current_bench = squad["bench"]

    all_players = current_starting + current_bench

    current_scores = calculate_squad_score(
        current_starting,
        current_bench
    )

    formations = evaluate_formations(all_players)

    if not formations:

        return {
            "currentFormation": squad["formation"],
            "currentScores": current_scores,
            "recommendedFormation": None,
            "recommendedScores": None,
            "recommendedStartingXI": [],
            "recommendedBench": [],
            "improvement": None,
            "overallImprovement": None,
            "changes": None,
            "evaluatedFormations": 0,
            "formationRankings": [],
            "message": "Insufficient rated players "
                       "for lineup optimisation."
        }

    best = formations[0]

    current_score = current_scores["startingXI"]
    recommended_score = best["scores"]["startingXI"]

    complete_current_ratings = all(
        get_effective_rating(player) is not None
        for player in current_starting
    )

    improvement = None

    if complete_current_ratings:

        improvement = round(
            recommended_score - current_score,
            2
        )

    overall_improvement = None

    complete_squad_ratings = all(
        get_effective_rating(player) is not None
        for player in all_players
    )

    if complete_squad_ratings:

        overall_improvement = round(
            best["scores"]["overall"]
            - current_scores["overall"],
            2
        )

    changes = identify_lineup_changes(
        current_starting,
        best["startingXI"]
    )

    if improvement is None:

        message = (
            "Recommended lineup based on available ratings. "
            "Current lineup has incomplete rating coverage."
        )

    elif improvement > 0:

        message = (
            "An improved starting XI has been identified."
        )

    elif changes["totalChanges"] > 0:

        message = (
            "An alternative lineup with equivalent "
            "starting XI strength has been identified."
        )

    else:

        message = (
            "Your current starting XI is already optimal "
            "according to the rating model."
        )

    return {
        "currentFormation": squad["formation"],

        "recommendedFormation": best["formation"],

        "currentScores": current_scores,

        "recommendedScores": best["scores"],

        "improvement": improvement,

        "overallImprovement": overall_improvement,

        "recommendedStartingXI": [
            build_player_summary(player)
            for player in best["startingXI"]
        ],

        "recommendedBench": [
            build_player_summary(player)
            for player in best["bench"]
        ],

        "changes": changes,

        "evaluatedFormations": len(formations),

        "formationRankings": [
            {
                "formation": result["formation"],
                "startingXIScore": result["scores"]["startingXI"],
                "benchScore": result["scores"]["bench"],
                "overallScore": result["scores"]["overall"]
            }
            for result in formations
        ],

        "message": message
    }