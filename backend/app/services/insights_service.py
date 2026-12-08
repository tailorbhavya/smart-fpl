
POSITION_NAMES = {
    "GK": "Goalkeepers",
    "DEF": "Defence",
    "MID": "Midfield",
    "FWD": "Attack"
}


def create_insight(category, severity, title, message):

    return {
        "category": category,
        "severity": severity,
        "title": title,
        "message": message
    }


def analyse_squad_strength(analytics):

    insights = []

    score = analytics["scores"]["overall"]

    if score is None:
        return insights

    if score >= 80:

        insights.append(create_insight(
            "squad",
            "positive",
            "Strong overall squad",
            f"Your squad has an overall rating of {score}/100."
        ))

    elif score < 60:

        insights.append(create_insight(
            "squad",
            "warning",
            "Squad needs improvement",
            f"Your overall squad rating is {score}/100, "
            "suggesting room for improvement."
        ))

    else:

        insights.append(create_insight(
            "squad",
            "neutral",
            "Moderate squad strength",
            f"Your squad has an overall rating of {score}/100."
        ))

    return insights


def analyse_positional_strength(analytics):

    insights = []

    positions = analytics["positionalStrength"]

    valid_positions = [
        (position, data["score"])
        for position, data in positions.items()
        if data["score"] is not None
    ]

    if len(valid_positions) < 2:
        return insights

    strongest = max(
        valid_positions,
        key=lambda item: item[1]
    )

    weakest = min(
        valid_positions,
        key=lambda item: item[1]
    )

    difference = strongest[1] - weakest[1]

    if difference >= 10:

        insights.append(create_insight(
            "position",
            "neutral",
            "Strongest positional group",
            f"{POSITION_NAMES[strongest[0]]} is your strongest "
            f"positional group with a rating of {strongest[1]}."
        ))

        insights.append(create_insight(
            "position",
            "warning",
            "Weakest positional group",
            f"{POSITION_NAMES[weakest[0]]} has a rating of "
            f"{weakest[1]}, which is {difference:.2f} points "
            "below your strongest positional group."
        ))

    else:

        insights.append(create_insight(
            "position",
            "positive",
            "Balanced positional strength",
            "Your starting XI has relatively similar ratings "
            "across its positional groups."
        ))

    return insights


def analyse_bench_strength(analytics):

    insights = []

    starting_score = analytics["scores"]["startingXI"]
    bench_score = analytics["scores"]["bench"]

    if starting_score is None or bench_score is None:
        return insights

    difference = starting_score - bench_score

    if bench_score < 50 or difference >= 25:

        insights.append(create_insight(
            "bench",
            "warning",
            "Limited bench depth",
            f"Your bench rating is {bench_score}, compared "
            f"with a starting XI rating of {starting_score}."
        ))

    elif bench_score >= 70:

        insights.append(create_insight(
            "bench",
            "positive",
            "Strong bench depth",
            f"Your substitutes have an average rating "
            f"of {bench_score}/100."
        ))

    if bench_score - starting_score >= 10:

        insights.append(create_insight(
            "bench",
            "neutral",
            "Review your starting XI",
            "Your bench has a higher average rating than "
            "your starting XI. Consider reviewing your lineup."
        ))

    return insights


def analyse_recent_form(analytics):

    insights = []

    form = analytics["performance"]["startingXI"]["averageForm"]

    if form >= 5:

        insights.append(create_insight(
            "form",
            "positive",
            "Strong recent form",
            f"Your starting XI has an average FPL form "
            f"of {form}."
        ))

    elif form < 3:

        insights.append(create_insight(
            "form",
            "warning",
            "Poor recent form",
            f"Your starting XI has an average FPL form "
            f"of {form}, indicating weaker recent returns."
        ))

    return insights


def analyse_upcoming_fixtures(analytics):

    insights = []

    fixture_data = analytics["fixtureAnalysis"]

    score = fixture_data["fixtureScore"]
    difficulty = fixture_data["averageDifficulty"]

    if score is None or difficulty is None:
        return insights

    if score >= 65:

        insights.append(create_insight(
            "fixtures",
            "positive",
            "Favourable upcoming fixtures",
            f"Your starting XI has a fixture score of {score} "
            f"and an average difficulty of {difficulty}/5."
        ))

    elif score < 40:

        insights.append(create_insight(
            "fixtures",
            "warning",
            "Difficult upcoming fixtures",
            f"Your starting XI has a fixture score of {score}, "
            "indicating a challenging upcoming schedule."
        ))

    return insights


def analyse_player_availability(analytics):

    insights = []

    availability = analytics["availability"]["startingXI"]

    unavailable = availability["unavailable"]
    at_risk = availability["atRisk"]
    unknown = availability["unknown"]

    if unavailable > 0:

        insights.append(create_insight(
            "availability",
            "critical",
            "Unavailable starting players",
            f"{unavailable} starting player(s) are classified "
            "as unavailable by the current availability model."
        ))

    if at_risk > 0:

        insights.append(create_insight(
            "availability",
            "warning",
            "Starting players at risk",
            f"{at_risk} starting player(s) have reduced "
            "availability for the upcoming gameweek."
        ))

    if unknown > 0:

        insights.append(create_insight(
            "availability",
            "neutral",
            "Unknown player availability",
            f"Availability information is missing for "
            f"{unknown} starting player(s)."
        ))

    if unavailable == 0 and at_risk == 0 and unknown == 0:

        insights.append(create_insight(
            "availability",
            "positive",
            "No known availability concerns",
            "All starting players are currently classified "
            "as available."
        ))

    return insights


def analyse_data_coverage(analytics):

    coverage = analytics["ratingCoverage"]["overall"]

    if coverage["percentage"] < 100:

        return [create_insight(
            "data",
            "warning",
            "Incomplete rating coverage",
            f"Only {coverage['ratedPlayers']} out of "
            f"{coverage['totalPlayers']} players have usable "
            "ratings. Squad scores may be less representative."
        )]

    return []


def generate_squad_insights(analytics):

    insights = []

    insights.extend(analyse_squad_strength(analytics))
    insights.extend(analyse_positional_strength(analytics))
    insights.extend(analyse_bench_strength(analytics))
    insights.extend(analyse_recent_form(analytics))
    insights.extend(analyse_upcoming_fixtures(analytics))
    insights.extend(analyse_player_availability(analytics))
    insights.extend(analyse_data_coverage(analytics))

    severity_order = {
        "critical": 0,
        "warning": 1,
        "positive": 2,
        "neutral": 3
    }

    insights.sort(
        key=lambda insight: severity_order.get(
            insight["severity"], 4
        )
    )

    return {
        "totalInsights": len(insights),

        "summary": {
            "critical": sum(
                i["severity"] == "critical" for i in insights
            ),
            "warnings": sum(
                i["severity"] == "warning" for i in insights
            ),
            "positives": sum(
                i["severity"] == "positive" for i in insights
            ),
            "neutral": sum(
                i["severity"] == "neutral" for i in insights
            )
        },

        "items": insights
    }