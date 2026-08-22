from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import (
    Project,
    Analysis,
    Issue,
    AIReviewIssue,
)

from app.services.ai_review_runner import (
    generate_ai_review_for_analysis,
    ai_review_issue_matches_current_source,
)



router = APIRouter(
    prefix="/api",
    tags=["Analysis History"],
)


# =========================================================
# PROJECT ANALYSIS HISTORY
# =========================================================

@router.get(
    "/projects/{project_id}/analyses"
)
def get_project_analyses(
    project_id: int,
    db: Session = Depends(get_db),
):
    """
    Get all previous analyses for a project.
    """

    # =====================================================
    # 1. CHECK PROJECT
    # =====================================================

    project = db.get(
        Project,
        project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Project with id "
                f"{project_id} not found."
            ),
        )

    # =====================================================
    # 2. GET ANALYSES
    # =====================================================

    analyses = (
        db.query(Analysis)
        .filter(
            Analysis.project_id
            == project_id
        )
        .order_by(
            Analysis.created_at.desc()
        )
        .all()
    )

    # =====================================================
    # 3. RETURN HISTORY
    # =====================================================

    return {
        "success": True,

        "project_id": project_id,

        "project_name": project.name,

        "total": len(
            analyses
        ),

        "analyses": [
            {
                "id": analysis.id,

                "status": analysis.status,

                # -----------------------------------------
                # Quality
                # -----------------------------------------

                "score": analysis.score,

                # -----------------------------------------
                # Project information
                # -----------------------------------------

                "project_type": (
                    analysis.project_type
                ),

                "languages": (
                    analysis.languages
                    or {}
                ),

                "frameworks": (
                    analysis.frameworks
                    or []
                ),

                # -----------------------------------------
                # Statistics
                # -----------------------------------------

                "files_analyzed": (
                    analysis.files_analyzed
                ),

                "total_functions": (
                    analysis.total_functions
                ),

                "complexity": (
                    analysis.complexity
                ),

                "security_issues": (
                    analysis.security_issues
                ),

                # -----------------------------------------
                # Dates
                # -----------------------------------------

                "created_at": (
                    analysis.created_at
                ),

                "completed_at": (
                    analysis.completed_at
                ),
            }

            for analysis in analyses
        ],
    }


# =========================================================
# LATEST ANALYSIS
# =========================================================

@router.get(
    "/analyses/latest"
)
def get_latest_analysis(
    db: Session = Depends(get_db),
):
    """
    Return the newest analysis so the global AI Review
    navigation can open a real analysis after refresh.
    """

    analysis = (
        db.query(Analysis)
        .order_by(
            Analysis.created_at.desc()
        )
        .first()
    )

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail=(
                "No analysis is available yet. "
                "Run a project or GitHub analysis first."
            ),
        )

    return {
        "success": True,
        "analysis_id": analysis.id,
        "analysis": {
            "id": analysis.id,
            "project_id": analysis.project_id,
            "upload_id": analysis.upload_id,
            "status": analysis.status,
            "score": analysis.score,
            "created_at": analysis.created_at,
            "completed_at": analysis.completed_at,
        },
    }

# =========================================================
# ANALYSIS ISSUES
# =========================================================

@router.get(
    "/analyses/{analysis_id}/issues"
)
def get_analysis_issues(
    analysis_id: int,
    db: Session = Depends(get_db),
):
    """
    Get all static-analysis issues
    found during an analysis.
    """

    # =====================================================
    # 1. CHECK ANALYSIS
    # =====================================================

    analysis = db.get(
        Analysis,
        analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Analysis with id "
                f"{analysis_id} not found."
            ),
        )

    # =====================================================
    # 2. GET ISSUES
    # =====================================================

    issues = (
        db.query(Issue)
        .filter(
            Issue.analysis_id
            == analysis_id
        )
        .order_by(
            Issue.line_number.asc()
        )
        .all()
    )

    # =====================================================
    # 3. RETURN ISSUES
    # =====================================================

    return {
        "success": True,

        "analysis_id": analysis_id,

        # -----------------------------------------------
        # Analysis information
        # -----------------------------------------------

        "analysis": {
            "id": analysis.id,

            "status": analysis.status,

            "score": analysis.score,

            "files_analyzed": (
                analysis.files_analyzed
            ),

            "total_functions": (
                analysis.total_functions
            ),

            "complexity": (
                analysis.complexity
            ),

            "security_issues": (
                analysis.security_issues
            ),

            "project_type": (
                analysis.project_type
            ),

            "languages": (
                analysis.languages
                or {}
            ),

            "frameworks": (
                analysis.frameworks
                or []
            ),

            "created_at": (
                analysis.created_at
            ),

            "completed_at": (
                analysis.completed_at
            ),
        },

        # -----------------------------------------------
        # Static issues
        # -----------------------------------------------

        "total": len(
            issues
        ),

        "issues": [
            {
                "id": issue.id,

                "file_path": (
                    issue.file_path
                ),

                "line_number": (
                    issue.line_number
                ),

                "severity": (
                    issue.severity
                ),

                "category": (
                    issue.category
                ),

                "message": (
                    issue.message
                ),

                "recommendation": (
                    issue.recommendation
                ),

                "status": (
                    issue.status
                    or "open"
                ),

                "created_at": (
                    issue.created_at
                ),
            }

            for issue in issues
        ],
    }


# =========================================================
# AI REVIEW ISSUES
# =========================================================

@router.get(
    "/analyses/{analysis_id}/ai-review"
)
def get_ai_review_issues(
    analysis_id: int,
    db: Session = Depends(get_db),
):
    """
    Get AI-generated code review suggestions
    for an analysis.
    """

    # =====================================================
    # 1. CHECK ANALYSIS
    # =====================================================

    analysis = db.get(
        Analysis,
        analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Analysis with id "
                f"{analysis_id} not found."
            ),
        )

    # =====================================================
    # 2. GET AI REVIEW ISSUES
    #
    # If none exist yet, actually RUN a real AI review
    # against the project's real source files and persist
    # the results — instead of faking suggestions out of
    # static Issue records (that produced placeholder code
    # like "// Suggested fix for ..." which the frontend
    # correctly rejects as fake).
    # =====================================================

    ai_issues = (
        db.query(AIReviewIssue)
        .filter(AIReviewIssue.analysis_id == analysis_id)
        .all()
    )

    if not ai_issues:

        ai_issues = generate_ai_review_for_analysis(
            analysis_id=analysis_id,
            db=db,
        )
    else:
        # Older AI-review rows may have been generated against a
        # different upload with the same filename. Automatically
        # rebuild only stale pending suggestions so the page does
        # not keep showing an unappliable review after a refresh.
        pending_issues = [
            issue
            for issue in ai_issues
            if issue.status == "pending"
        ]

        has_stale_issue = any(
            not ai_review_issue_matches_current_source(
                analysis,
                issue,
            )
            for issue in pending_issues
        )

        if has_stale_issue:
            db.query(AIReviewIssue).filter(
                AIReviewIssue.analysis_id == analysis_id,
                AIReviewIssue.status == "pending",
            ).delete(synchronize_session=False)
            db.commit()

            ai_issues = (
                db.query(AIReviewIssue)
                .filter(AIReviewIssue.analysis_id == analysis_id)
                .all()
            )

            fresh_issues = generate_ai_review_for_analysis(
                analysis_id=analysis_id,
                db=db,
            )

            ai_issues.extend(fresh_issues)

    # =====================================================
    # 3. RETURN AI REVIEW
    # =====================================================

    return {
        "success": True,

        "analysis_id": analysis_id,

        "project_id": (
            analysis.project_id
        ),

        "upload_id": (
            analysis.upload_id
        ),

        # -----------------------------------------------
        # Real, persisted code-quality score for THIS
        # analysis record (same value shown in History).
        # The frontend must use this instead of a
        # hardcoded/guessed number.
        # -----------------------------------------------
        "score": (
            analysis.score
        ),

        "total": len(
            ai_issues
        ),

        "issues": [
            {
                "id": issue.id,

                "file_path": (
                    issue.file_path
                ),

                "line": issue.line,

                "category": (
                    issue.category
                ),

                "severity": (
                    issue.severity
                ),

                "title": (
                    issue.title
                ),

                "problem": (
                    issue.problem
                ),

                "reason": (
                    issue.reason
                ),

                "current_code": (
                    issue.current_code
                ),

                "suggested_code": (
                    issue.suggested_code
                ),

                "why_better": (
                    issue.why_better
                ),

                "status": (
                    issue.status
                ),

                "created_at": (
                    issue.created_at
                ),

                "updated_at": (
                    issue.updated_at
                ),
            }

            for issue in ai_issues
        ],
    }


# =========================================================
# RESCAN — regenerate AI review from scratch
# =========================================================

@router.post(
    "/analyses/{analysis_id}/ai-review/rescan"
)
def rescan_ai_review(
    analysis_id: int,
    db: Session = Depends(get_db),
):
    """
    Delete existing AI review issues for this analysis
    and generate a fresh set by re-reading the actual
    source files. Used by the "Rescan" button on the
    Refactoring page.
    """

    analysis = db.get(
        Analysis,
        analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Analysis with id "
                f"{analysis_id} not found."
            ),
        )

    db.query(AIReviewIssue).filter(
        AIReviewIssue.analysis_id
        == analysis_id
    ).delete()

    db.commit()

    fresh_issues = (
        generate_ai_review_for_analysis(
            analysis_id=analysis_id,
            db=db,
        )
    )

    return {
        "success": True,

        "analysis_id": analysis_id,

        "upload_id": analysis.upload_id,

        "total": len(fresh_issues),

        "issues": [
            {
                "id": issue.id,
                "file_path": issue.file_path,
                "line": issue.line,
                "category": issue.category,
                "severity": issue.severity,
                "title": issue.title,
                "problem": issue.problem,
                "reason": issue.reason,
                "current_code": (
                    issue.current_code
                ),
                "suggested_code": (
                    issue.suggested_code
                ),
                "why_better": (
                    issue.why_better
                ),
                "status": issue.status,
                "created_at": (
                    issue.created_at
                ),
                "updated_at": (
                    issue.updated_at
                ),
            }
            for issue in fresh_issues
        ],
    }