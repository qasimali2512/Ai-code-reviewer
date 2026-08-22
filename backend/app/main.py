from fastapi import (
    FastAPI,
    Depends,
)

from fastapi.middleware.cors import CORSMiddleware

from app.api.history import (
    router as history_router,
)

from sqlalchemy import (
    text,
    inspect,
)

from sqlalchemy.orm import Session

from app.database import (
    Base,
    engine,
    get_db,
)

from app.models import models

from app.models.models import (
    User,
    Project,
    Analysis,
    Issue,
    DownloadRecord,
)


# =========================================================
# ROUTES
# =========================================================

from app.routes.auth import (
    router as auth_router,
)

from app.routes.analyze import (
    router as analyze_router,
)

from app.routes.download import (
    router as download_router,
)

from app.routes.clean import (
    router as clean_router,
)

from app.routes.review import (
    router as review_router,
)

from app.routes.static_fix import (
    router as static_fix_router,
)

from app.routes.complexity_fix import (
    router as complexity_fix_router,
)

from app.api.analysis import (
    router as analysis_router,
)

from app.api.projects import (
    router as projects_router,
)

from app.api.github import (
    router as github_router,
)


# =========================================================
# SETTINGS ROUTE
# =========================================================

from app.api.settings import (
    router as settings_router,
)


# =========================================================
# DATABASE TABLES
# =========================================================

Base.metadata.create_all(
    bind=engine
)


# =========================================================
# LIGHTWEIGHT AUTO-MIGRATION
#
# Base.metadata.create_all() only creates tables that do
# not exist yet.
#
# It does NOT add missing columns to existing tables.
#
# These migrations safely add newer database structures
# without deleting existing data.
# =========================================================

def run_lightweight_migrations() -> None:

    try:

        inspector = inspect(
            engine
        )

        table_names = (
            inspector.get_table_names()
        )


        # =================================================
        # ANALYSES TABLE
        # =================================================

        if "analyses" in table_names:

            existing_columns = {
                column["name"]
                for column in inspector.get_columns(
                    "analyses"
                )
            }


            # ---------------------------------------------
            # ADD upload_id IF MISSING
            # ---------------------------------------------

            if "upload_id" not in existing_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE analyses "
                            "ADD COLUMN upload_id "
                            "VARCHAR(255)"
                        )
                    )

                print(
                    "Migration applied: "
                    "analyses.upload_id"
                )


        # =================================================
        # USER SETTINGS TABLE
        #
        # UserSettings is now part of models.py.
        #
        # Existing databases may not have this table yet,
        # so create it without touching existing data.
        # =================================================

        if "user_settings" not in table_names:

            models.UserSettings.__table__.create(
                bind=engine,
                checkfirst=True,
            )

            print(
                "Migration applied: "
                "user_settings table"
            )


        # =================================================
        # USER SETTINGS COLUMNS
        #
        # This protects databases where user_settings
        # already exists but was created with an older
        # version of the model.
        # =================================================

        if "user_settings" in inspector.get_table_names():

            settings_columns = {
                column["name"]
                for column in inspector.get_columns(
                    "user_settings"
                )
            }


            # ---------------------------------------------
            # theme
            # ---------------------------------------------

            if "theme" not in settings_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN theme "
                            "VARCHAR(30) "
                            "DEFAULT 'dark'"
                        )
                    )


            # ---------------------------------------------
            # language
            # ---------------------------------------------

            if "language" not in settings_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN language "
                            "VARCHAR(50) "
                            "DEFAULT 'English'"
                        )
                    )


            # ---------------------------------------------
            # compact_mode
            # ---------------------------------------------

            if "compact_mode" not in settings_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN compact_mode "
                            "BOOLEAN "
                            "DEFAULT FALSE"
                        )
                    )


            # ---------------------------------------------
            # email_notifications
            # ---------------------------------------------

            if (
                "email_notifications"
                not in settings_columns
            ):

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN email_notifications "
                            "BOOLEAN "
                            "DEFAULT TRUE"
                        )
                    )


            # ---------------------------------------------
            # analysis_notifications
            # ---------------------------------------------

            if (
                "analysis_notifications"
                not in settings_columns
            ):

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN analysis_notifications "
                            "BOOLEAN "
                            "DEFAULT TRUE"
                        )
                    )


            # ---------------------------------------------
            # security_alerts
            # ---------------------------------------------

            if (
                "security_alerts"
                not in settings_columns
            ):

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN security_alerts "
                            "BOOLEAN "
                            "DEFAULT TRUE"
                        )
                    )


            # ---------------------------------------------
            # marketing_emails
            # ---------------------------------------------

            if (
                "marketing_emails"
                not in settings_columns
            ):

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN marketing_emails "
                            "BOOLEAN "
                            "DEFAULT FALSE"
                        )
                    )


            # ---------------------------------------------
            # created_at
            # ---------------------------------------------

            if "created_at" not in settings_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN created_at "
                            "TIMESTAMP"
                        )
                    )


            # ---------------------------------------------
            # updated_at
            # ---------------------------------------------

            if "updated_at" not in settings_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE user_settings "
                            "ADD COLUMN updated_at "
                            "TIMESTAMP"
                        )
                    )


        # =================================================
        # ISSUES TABLE
        #
        # Adds a "status" column so static issues can be
        # marked resolved / ignored, instead of only ever
        # being a frozen read-only list.
        # =================================================

        if "issues" in table_names:

            issue_columns = {
                column["name"]
                for column in inspector.get_columns(
                    "issues"
                )
            }

            if "status" not in issue_columns:

                with engine.begin() as connection:

                    connection.execute(
                        text(
                            "ALTER TABLE issues "
                            "ADD COLUMN status "
                            "VARCHAR(30) "
                            "DEFAULT 'open'"
                        )
                    )

                    connection.execute(
                        text(
                            "UPDATE issues "
                            "SET status = 'open' "
                            "WHERE status IS NULL"
                        )
                    )

                print(
                    "Migration applied: "
                    "issues.status"
                )

    except Exception as error:

        # -------------------------------------------------
        # NEVER CRASH STARTUP
        #
        # Migration is best-effort.
        # Existing application should still start.
        # -------------------------------------------------

        print(
            "Lightweight migration skipped:",
            str(error),
        )


# =========================================================
# RUN MIGRATIONS
# =========================================================

run_lightweight_migrations()


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="CodeLensAI API",
    version="1.0.0",
    description=(
        "AI-powered multi-language "
        "code analysis and review API."
    ),
)


# =========================================================
# CORS
# =========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "*"
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ],
)


# =========================================================
# ROUTERS
# =========================================================


# ---------------------------------------------------------
# Analysis
# ---------------------------------------------------------

app.include_router(
    analyze_router
)


# ---------------------------------------------------------
# Analysis History / Details
# ---------------------------------------------------------

app.include_router(
    analysis_router
)


# ---------------------------------------------------------
# Projects
# ---------------------------------------------------------

app.include_router(
    projects_router
)


# ---------------------------------------------------------
# Download
# ---------------------------------------------------------

app.include_router(
    download_router
)


# ---------------------------------------------------------
# GitHub
# ---------------------------------------------------------

app.include_router(
    github_router
)


# ---------------------------------------------------------
# History
# ---------------------------------------------------------

app.include_router(
    history_router
)


# ---------------------------------------------------------
# AI Review
#
# review.py already contains:
#
# prefix="/api/review"
#
# Therefore DO NOT add another prefix here.
# ---------------------------------------------------------

app.include_router(
    review_router
)


# ---------------------------------------------------------
# Static Issue AI Fix
#
# static_fix_router already defines its own
# prefix="/api/static-issues"
#
# Therefore DO NOT add another prefix here.
# ---------------------------------------------------------

app.include_router(
    static_fix_router
)


# ---------------------------------------------------------
# Complexity Reducer
#
# complexity_fix_router already defines its own
# prefix="/api/complexity"
#
# Therefore DO NOT add another prefix here.
# ---------------------------------------------------------

app.include_router(
    complexity_fix_router
)


# ---------------------------------------------------------
# Clean / Refactoring
# ---------------------------------------------------------

app.include_router(
    clean_router
)


# ---------------------------------------------------------
# Authentication
# ---------------------------------------------------------

app.include_router(
    auth_router
)


# ---------------------------------------------------------
# Settings
#
# settings.py already contains:
#
# prefix="/api/settings"
#
# Therefore the final endpoints are:
#
# GET  /api/settings/me
# PUT  /api/settings/profile
# PUT  /api/settings/password
# PUT  /api/settings/preferences
# ---------------------------------------------------------

app.include_router(
    settings_router
)


# =========================================================
# ROOT
# =========================================================

@app.get("/")
def root():

    return {
        "success": True,

        "message": (
            "CodeLensAI API is running"
        ),
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health():

    return {
        "success": True,

        "status": "healthy",
    }


# =========================================================
# DATABASE TEST
# =========================================================

@app.get("/db-test")
def db_test():

    try:

        with engine.connect() as connection:

            result = connection.execute(
                text("SELECT 1")
            )

            return {
                "success": True,

                "database": "connected",

                "result": result.scalar(),
            }


    except Exception as error:

        return {
            "success": False,

            "database": "error",

            "message": str(error),
        }


# =========================================================
# CREATE USER
# =========================================================

@app.post("/users")
def create_user(
    name: str,
    email: str,
    password: str,
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # Check existing email
    # -----------------------------------------------------

    existing_user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )


    if existing_user:

        return {
            "success": False,

            "message": (
                "A user with this "
                "email already exists."
            ),
        }


    # -----------------------------------------------------
    # Create user
    # -----------------------------------------------------

    user = User(
        name=name,

        email=email,

        password_hash=password,
    )


    db.add(user)

    db.commit()

    db.refresh(user)


    # -----------------------------------------------------
    # Create default settings
    #
    # This keeps every newly created user ready for the
    # Settings page.
    # -----------------------------------------------------

    settings = models.UserSettings(
        user_id=user.id,

        theme="dark",

        language="English",

        compact_mode=False,

        email_notifications=True,

        analysis_notifications=True,

        security_alerts=True,

        marketing_emails=False,
    )


    db.add(settings)

    db.commit()


    return {
        "success": True,

        "id": user.id,

        "name": user.name,

        "email": user.email,
    }


# =========================================================
# CREATE PROJECT
# =========================================================

@app.post("/projects")
def create_project(
    name: str,
    user_id: int,
    github_url: str | None = None,
    language: str | None = None,
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # Check user
    # -----------------------------------------------------

    user = db.get(
        User,
        user_id,
    )


    if not user:

        return {
            "success": False,

            "message": (
                f"User with id "
                f"{user_id} not found."
            ),
        }


    # -----------------------------------------------------
    # Create project
    # -----------------------------------------------------

    project = Project(
        name=name,

        user_id=user_id,

        github_url=github_url,

        language=language,
    )


    db.add(project)

    db.commit()

    db.refresh(project)


    return {
        "success": True,

        "id": project.id,

        "name": project.name,

        "user_id": project.user_id,

        "github_url": project.github_url,

        "language": project.language,
    }