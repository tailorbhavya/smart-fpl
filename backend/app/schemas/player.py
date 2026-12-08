
from pydantic import BaseModel


class Fixture(BaseModel):
    opp: str
    home: bool
    fdr: int
    gw: int


class Player(BaseModel):
    # Player identity
    id: str
    name: str
    fullName: str
    team: str
    teamShort: str
    pos: str

    # FPL statistics
    price: float
    ppg: float
    ownership: float
    points: int
    form: float

    # Performance statistics
    goals: int
    assists: int
    minutes: int
    starts: int

    # Expected attacking statistics
    xG: float
    xA: float
    xGI: float

    # Per-90 statistics
    xGPer90: float
    xAPer90: float
    xGCPer90: float

    # Defensive statistics
    cleanSheets: int
    saves: int
    goalsConceded: int
    xGC: float

    # Player availability
    status: str
    chanceOfPlaying: int | None
    news: str

    # ICT statistics
    influence: float
    creativity: float
    threat: float
    ict: float

    # Placeholder statistics
    shots: int
    bigChances: int
    keyPasses: int

    # Additional FPL statistics
    transfers: str
    bonus: int

    # Historical and fixture data
    trend: list[int]
    fixtures: list[Fixture]
