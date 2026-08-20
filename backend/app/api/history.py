from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.models import (
    Analysis,
    DownloadRecord,
    Project,
    User,
)
from app.core.auth_dependency import get_current_user


router = APIRouter(
    prefix="/api/history",
    tags=["History"],
)


# =========================================================
# SERIALIZER
# =========================================================


def serialize_analysis(analysis: Analysis) -> dict:
    """
    Convert an Analysis SQLAlchemy object into
    a JSON-safe dictionary.
    """
    project = analysis.project

    return {
        "id": analysis.id,
        "analysis_id": analysis.id,
        "project_id": analysis.project_id,
        "upload_id": analysis.upload_id,
        "project_name": (
            project.name
            if project
            else "Unknown Project"
        ),
        "github_url": (
            project.github_url
            if project
            else None
        ),
        "status": analysis.status,
        "score": analysis.score,
        "project_type": analysis.project_type,
        "languages": (
            analysis.languages
            if analysis.languages
            else {}
        ),
        "frameworks": (
            analysis.frameworks
            if analysis.frameworks
            else []
        ),
        "files_analyzed": (
            analysis.files_analyzed or 0
        ),
        "total_functions": (
            analysis.total_functions or 0
        ),
        "complexity": (
            analysis.complexity or 0
        ),
        "security_issues": (
            analysis.security_issues or 0
        ),
        "total_issues": len(
            analysis.issues
            if analysis.issues
            else []
        ),
        "created_at": (
            analysis.created_at.isoformat()
            if analysis.created_at
            else None
        ),
        "completed_at": (
            analysis.completed_at.isoformat()
            if analysis.completed_at
            else None
        ),
    }


# =========================================================
# GET ALL HISTORY
# =========================================================


@router.get("/")
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return only the authenticated user's analysis history.

    Latest analysis appears first.
    """
    analyses = (
        db.query(Analysis)
        .join(
            Project,
            Analysis.project_id == Project.id,
        )
        .options(
            joinedload(Analysis.project),
            joinedload(Analysis.issues),
        )
        .filter(
            Project.user_id == current_user.id
        )
        .order_by(
            Analysis.created_at.desc()
        )
        .all()
    )

    return {
        "success": True,
        "count": len(analyses),
        "history": [
            serialize_analysis(analysis)
            for analysis in analyses
        ],
    }


# =========================================================
# DELETE ALL HISTORY
# =========================================================


@router.delete("/")
def delete_all_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete all analysis records owned by the authenticated user.

    Related Analysis children such as issues, AI review issues,
    and upload records are removed through the existing SQLAlchemy
    cascade relationships. Download records are removed explicitly
    because they reference Analysis without a delete cascade.
    """
    analyses = (
        db.query(Analysis)
        .join(
            Project,
            Analysis.project_id == Project.id,
        )
        .filter(
            Project.user_id == current_user.id
        )
        .all()
    )

    deleted_count = len(analyses)

    try:
        for analysis in analyses:
            db.query(DownloadRecord).filter(
                DownloadRecord.analysis_id == analysis.id
            ).delete(
                synchronize_session=False
            )

            db.delete(analysis)

        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete analysis history.",
        )

    return {
        "success": True,
        "message": "Analysis history deleted successfully.",
        "deleted_count": deleted_count,
    }


# =========================================================
# GET SINGLE HISTORY ITEM
# =========================================================


@router.get("/{analysis_id}")
def get_history_item(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return one analysis belonging to the authenticated user.
    """
    analysis = (
        db.query(Analysis)
        .join(
            Project,
            Analysis.project_id == Project.id,
        )
        .options(
            joinedload(Analysis.project),
            joinedload(Analysis.issues),
        )
        .filter(
            Analysis.id == analysis_id,
            Project.user_id == current_user.id,
        )
        .first()
    )

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found.",
        )

    return {
        "success": True,
        "analysis": serialize_analysis(
            analysis
        ),
    }


# =========================================================
# DELETE SINGLE HISTORY ITEM
# =========================================================


@router.delete("/{analysis_id}")
def delete_history_item(
    analysis_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete one analysis belonging to the authenticated user.
    """
    analysis = (
        db.query(Analysis)
        .join(
            Project,
            Analysis.project_id == Project.id,
        )
        .filter(
            Analysis.id == analysis_id,
            Project.user_id == current_user.id,
        )
        .first()
    )

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found.",
        )

    try:
        db.query(DownloadRecord).filter(
            DownloadRecord.analysis_id == analysis.id
        ).delete(
            synchronize_session=False
        )

        db.delete(analysis)
        db.commit()

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to delete this analysis.",
        )

    return {
        "success": True,
        "message": "Analysis deleted successfully.",
        "analysis_id": analysis_id,
    }