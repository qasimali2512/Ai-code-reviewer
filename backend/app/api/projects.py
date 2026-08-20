from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Project


router = APIRouter(
    prefix="/api",
    tags=["Projects"],
)


# =========================================================
# GET ALL PROJECTS
# =========================================================

@router.get(
    "/projects"
)
def get_projects(
    user_id: int,
    db: Session = Depends(get_db),
):
    """
    Get all projects belonging to a specific user.

    The frontend uses this endpoint to show the user their
    projects and automatically select the correct project ID.
    """

    # -----------------------------------------------------
    # Find all projects for user
    # -----------------------------------------------------

    projects = (
        db.query(Project)
        .filter(
            Project.user_id == user_id
        )
        .order_by(
            Project.id.desc()
        )
        .all()
    )

    # -----------------------------------------------------
    # Build response
    # -----------------------------------------------------

    result = []

    for project in projects:

        result.append(
            {
                "id": project.id,

                "name": project.name,

                "user_id": project.user_id,

                "github_url": project.github_url,

                "language": project.language,

                "created_at": (
                    project.created_at.isoformat()
                    if project.created_at
                    else None
                ),
            }
        )

    # -----------------------------------------------------
    # Response
    # -----------------------------------------------------

    return {
        "success": True,

        "user_id": user_id,

        "total": len(result),

        "projects": result,
    }


# =========================================================
# GET PROJECT
# =========================================================

@router.get(
    "/projects/{project_id}"
)
def get_project(
    project_id: int,
    db: Session = Depends(get_db),
):
    """
    Get a project by ID.
    """

    # -----------------------------------------------------
    # Find project
    # -----------------------------------------------------

    project = db.get(
        Project,
        project_id,
    )

    # -----------------------------------------------------
    # Project not found
    # -----------------------------------------------------

    if not project:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Project with id "
                f"{project_id} not found."
            ),
        )

    # -----------------------------------------------------
    # Response
    # -----------------------------------------------------

    return {
        "success": True,

        "id": project.id,

        "name": project.name,

        "user_id": project.user_id,

        "github_url": project.github_url,

        "language": project.language,

        "created_at": (
            project.created_at.isoformat()
            if project.created_at
            else None
        ),
    }