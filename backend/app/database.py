import os

from dotenv import load_dotenv

from sqlalchemy import (
    create_engine,
)

from sqlalchemy.orm import (
    sessionmaker,
    DeclarativeBase,
)


# =========================================================
# ENVIRONMENT
# =========================================================

load_dotenv()


DATABASE_URL = os.getenv(
    "DATABASE_URL"
)


if not DATABASE_URL:

    raise RuntimeError(
        "DATABASE_URL is not configured."
    )


# =========================================================
# DATABASE ENGINE
# =========================================================

engine_kwargs = {
    "echo": False,
}


# SQLite requires this when used with
# FastAPI's request handling.

if DATABASE_URL.startswith(
    "sqlite"
):

    engine_kwargs[
        "connect_args"
    ] = {
        "check_same_thread": False,
    }


engine = create_engine(
    DATABASE_URL,
    **engine_kwargs,
)


# =========================================================
# SESSION
# =========================================================

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


# =========================================================
# BASE MODEL
# =========================================================

class Base(
    DeclarativeBase
):
    pass


# =========================================================
# DATABASE DEPENDENCY
# =========================================================

def get_db():
    """
    Provide a database session
    for a FastAPI request.
    """

    db = SessionLocal()

    try:

        yield db

    finally:

        db.close()