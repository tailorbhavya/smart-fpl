"""Database configuration placeholder.

PostgreSQL is planned but NOT required yet. The engine is only created when
get_engine() is called, so the app starts fine without DATABASE_URL.
"""

from sqlalchemy import Engine, create_engine
from sqlalchemy.orm import DeclarativeBase

from app.config import settings


class Base(DeclarativeBase):
    """Future SQLAlchemy models will inherit from this class."""


def get_engine() -> Engine:
    if not settings.database_url:
        raise RuntimeError("DATABASE_URL is not set. Add it to your .env file.")
    return create_engine(settings.database_url)
