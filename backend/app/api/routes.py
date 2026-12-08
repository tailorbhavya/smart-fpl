
from fastapi import APIRouter, HTTPException

from app.schemas.player import Player

from app.services.player_service import (
    get_player_by_id,
    get_all_players,
    search_players_by_name,
    get_player_history,
    get_all_team_fixtures
)

from app.services.rating_service import (
    get_cached_ratings,
    get_player_rating_by_id
)

from app.schemas.squad import SquadRequest
from app.services.analytics_service import analyse_squad
from app.services.insights_service import generate_squad_insights
from app.services.recommendation_service import (
    generate_transfer_recommendations
)
from app.services.captaincy_service import (
    generate_captaincy_recommendations
)
from app.services.lineup_service import (
    generate_lineup_recommendations
)

router = APIRouter()


@router.get("/")
def read_root():
    return {"message": "Smart FPL API is running!"}


@router.get("/health")
def health_check():
    return {"status": "healthy"}


@router.get("/players", response_model=list[Player])
def get_players():
    return get_all_players()


@router.get("/players/search", response_model=list[Player])
def search_players(name: str):
    return search_players_by_name(name)


# Smart FPL Score leaderboard
@router.get("/players/ratings")
def read_player_ratings():
    return get_cached_ratings()


@router.get("/teams/fixtures")
def read_team_fixtures():
    return get_all_team_fixtures()


@router.get("/players/{player_id}", response_model=Player)
def get_player(player_id: str):
    player = get_player_by_id(player_id)

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return player


@router.get(
    "/players/{player_id}/history",
    response_model=list[dict[str, int]]
)
def read_player_history(player_id: str):
    player = get_player_by_id(player_id)

    if player is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return get_player_history(player_id)


# Individual Smart FPL Score
@router.get("/players/{player_id}/rating")
def read_player_rating(player_id: str):
    rating = get_player_rating_by_id(player_id)

    if rating is None:
        raise HTTPException(
            status_code=404,
            detail="Player not found"
        )

    return rating

@router.post("/squad/analytics")
def read_squad_analytics(squad: SquadRequest):

    try:

        analytics = analyse_squad(
            squad.startingXI,
            squad.bench
        )

        analytics["insights"] = generate_squad_insights(
            analytics
        )

        return analytics

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

@router.post("/squad/recommendations")
def read_squad_recommendations(squad: SquadRequest):

    try:

        return generate_transfer_recommendations(
            squad.startingXI,
            squad.bench
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

@router.post("/squad/captaincy")
def read_squad_captaincy(squad: SquadRequest):

    try:

        return generate_captaincy_recommendations(
            squad.startingXI,
            squad.bench
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

@router.post("/squad/lineup")
def read_squad_lineup(squad: SquadRequest):

    try:

        return generate_lineup_recommendations(
            squad.startingXI,
            squad.bench
        )

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error
