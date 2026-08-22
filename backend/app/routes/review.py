from pathlib import Path
from typing import Any

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from pydantic import BaseModel

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import (
    Analysis,
    AIReviewIssue,
    Issue,
)

# IMPORTANT:
# review_code() is defined inside ai_reviewer.py
from app.services.ai_reviewer import (
    review_code,
)

from app.services.review_applier import (
    apply_review_fix,
    apply_fix_to_file,
    apply_fix_to_project_file,
    reject_review_fix,
    get_project_root,
)

from app.services.reanalysis_service import (
    reanalyze_project,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/review",
    tags=["AI Code Review"],
)


# =========================================================
# REQUEST MODELS
# =========================================================

class ReviewRequest(BaseModel):
    analysis_id: int
    code: str
    language: str
    filename: str = ""


class ApplyReviewRequest(BaseModel):
    review_issue_id: int
    code: str
    issue: dict[str, Any]


class RejectReviewRequest(BaseModel):
    review_issue_id: int
    code: str
    issue: dict[str, Any]


class ApplyFileFixRequest(BaseModel):
    review_issue_id: int
    analysis_id: int | None = None
    upload_id: str | None = None
    file_path: str
    issue: dict[str, Any]


# =========================================================
# UPLOAD ID RESOLVER
# =========================================================

def _upload_id_has_file(
    upload_id: str,
    file_path: str,
) -> bool:
    """
    Check whether the given upload_id folder (normal
    upload, normal/project subfolder, or github upload)
    actually contains the requested file.
    """

    if not file_path or not str(file_path).strip():
        return False

    relative = Path(
        str(file_path).replace("\\", "/")
    )

    if relative.is_absolute() or ".." in relative.parts:
        return False

    uploads_root = Path("uploads").resolve()

    if not uploads_root.exists():
        return False

    candidate_dirs = [
        uploads_root / upload_id,
        uploads_root / upload_id / "project",
        uploads_root / "github" / upload_id,
    ]

    for directory in candidate_dirs:

        try:
            candidate = (directory / relative).resolve()
            candidate.relative_to(directory.resolve())
        except (ValueError, OSError):
            continue

        if candidate.is_file():
            return True

    return False


def resolve_upload_id(
    upload_id: str | None,
    file_path: str,
) -> str:
    """
    Resolve the upload ID used by the file-applier.

    Frontend should normally send upload_id directly.

    If upload_id is missing OR the given upload_id
    doesn't actually contain the requested file (e.g. a
    stale upload_id left over in localStorage from a
    different project), fall back to searching the
    uploads directory for the file.
    """

    # -----------------------------------------------------
    # 1. Direct upload ID — but VERIFY it actually
    #    contains this file before trusting it.
    # -----------------------------------------------------

    if upload_id and str(upload_id).strip():

        candidate_id = str(upload_id).strip()

        if _upload_id_has_file(candidate_id, file_path):
            return candidate_id

        # Stale/mismatched upload_id — fall through to search.

    # -----------------------------------------------------
    # 2. Validate file path
    # -----------------------------------------------------

    if not file_path or not str(file_path).strip():

        raise HTTPException(
            status_code=400,
            detail=(
                "File path is required to resolve "
                "the project upload."
            ),
        )

    # -----------------------------------------------------
    # 3. Normalize path
    # -----------------------------------------------------

    relative = Path(
        str(file_path).replace(
            "\\",
            "/",
        )
    )

    # -----------------------------------------------------
    # 4. Security validation
    # -----------------------------------------------------

    if (
        relative.is_absolute()
        or ".." in relative.parts
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid project file path.",
        )

    # -----------------------------------------------------
    # 5. Upload root
    # -----------------------------------------------------

    uploads_root = Path(
        "uploads"
    ).resolve()

    if not uploads_root.exists():

        raise HTTPException(
            status_code=404,
            detail="Uploads directory not found.",
        )

    candidates: list[
        tuple[float, str]
    ] = []

    # =====================================================
    # NORMAL UPLOADS
    # =====================================================

    for directory in uploads_root.iterdir():

        if (
            not directory.is_dir()
            or directory.name == "github"
        ):
            continue

        # uploads/{upload_id}/{file}
        direct_file = (
            directory / relative
        ).resolve()

        # uploads/{upload_id}/project/{file}
        project_file = (
            directory
            / "project"
            / relative
        ).resolve()

        for candidate in (
            direct_file,
            project_file,
        ):

            try:

                candidate.relative_to(
                    directory.resolve()
                )

            except ValueError:

                continue

            if candidate.is_file():

                candidates.append(
                    (
                        candidate.stat().st_mtime,
                        directory.name,
                    )
                )

    # =====================================================
    # GITHUB UPLOADS
    # =====================================================

    github_root = (
        uploads_root / "github"
    )

    if (
        github_root.exists()
        and github_root.is_dir()
    ):

        for directory in github_root.iterdir():

            if not directory.is_dir():
                continue

            candidate = (
                directory / relative
            ).resolve()

            try:

                candidate.relative_to(
                    directory.resolve()
                )

            except ValueError:

                continue

            if candidate.is_file():

                candidates.append(
                    (
                        candidate.stat().st_mtime,
                        directory.name,
                    )
                )

    # =====================================================
    # NO MATCH
    # =====================================================

    if not candidates:

        raise HTTPException(
            status_code=404,
            detail=(
                "Upload ID was not provided and "
                "the project file could not be located "
                "in the uploads directory."
            ),
        )

    # -----------------------------------------------------
    # Latest matching project
    # -----------------------------------------------------

    candidates.sort(
        key=lambda item: item[0],
        reverse=True,
    )

    return candidates[0][1]


# =========================================================
# AI REVIEW
# =========================================================

@router.post("/")
def review_api(
    request: ReviewRequest,
    db: Session = Depends(get_db),
):
    """
    Review source code using AI and save
    generated suggestions to the database.
    """

    # =====================================================
    # 1. VALIDATE CODE
    # =====================================================

    if not request.code.strip():

        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty.",
        )

    # =====================================================
    # 2. VALIDATE LANGUAGE
    # =====================================================

    if not request.language.strip():

        raise HTTPException(
            status_code=400,
            detail="Language is required.",
        )

    # =====================================================
    # 3. CHECK ANALYSIS
    # =====================================================

    analysis = db.get(
        Analysis,
        request.analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Analysis with id "
                f"{request.analysis_id} "
                f"not found."
            ),
        )

    # =====================================================
    # 4. RUN AI REVIEW
    # =====================================================

    result = review_code(
        code=request.code,
        language=request.language,
        filename=request.filename,
    )

    # =====================================================
    # 5. CHECK AI RESULT
    # =====================================================

    if not result.get(
        "success",
        False,
    ):

        raise HTTPException(
            status_code=500,
            detail=result.get(
                "message",
                "AI review failed.",
            ),
        )

    # =====================================================
    # 6. SAVE AI ISSUES
    # =====================================================

    saved_issues = []

    for issue_data in result.get(
        "issues",
        [],
    ):

        if not isinstance(
            issue_data,
            dict,
        ):
            continue

        ai_issue = AIReviewIssue(
            analysis_id=analysis.id,

            file_path=(
                request.filename
                or "unknown"
            ),

            line=issue_data.get(
                "line"
            ),

            category=issue_data.get(
                "category",
                "general",
            ),

            severity=issue_data.get(
                "severity",
                "medium",
            ),

            title=issue_data.get(
                "title",
                "Code improvement",
            ),

            problem=issue_data.get(
                "problem",
                "",
            ),

            reason=issue_data.get(
                "reason",
                "",
            ),

            current_code=issue_data.get(
                "current_code",
                "",
            ),

            suggested_code=issue_data.get(
                "suggested_code",
                "",
            ),

            why_better=issue_data.get(
                "why_better",
                "",
            ),

            status="pending",
        )

        db.add(
            ai_issue
        )

        saved_issues.append(
            ai_issue
        )

    # =====================================================
    # 7. COMMIT
    # =====================================================

    db.commit()

    for issue in saved_issues:

        db.refresh(
            issue
        )

    # =====================================================
    # 8. RESPONSE
    # =====================================================

    return {
        "success": True,

        "analysis_id": analysis.id,

        "filename": request.filename,

        "language": request.language,

        "model": result.get(
            "model",
            "gpt-4o-mini",
        ),

        "summary": result.get(
            "summary",
            "",
        ),

        "quality": result.get(
            "quality",
            "fair",
        ),

        "total_issues": len(
            saved_issues
        ),

        "issues": [
            {
                "id": issue.id,

                "analysis_id": (
                    issue.analysis_id
                ),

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

                "title": issue.title,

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

            for issue in saved_issues
        ],
    }


# =========================================================
# APPLY AI FIX
# =========================================================

@router.post(
    "/apply-file"
)
def apply_file_review(
    request: ApplyFileFixRequest,
    db: Session = Depends(get_db),
):
    """
    Apply AI fix to actual project file,
    save accepted status,
    then re-analyze project.
    """

    # =====================================================
    # 1. FIND AI REVIEW ISSUE
    # =====================================================

    review_issue = db.get(
        AIReviewIssue,
        request.review_issue_id,
    )

    if not review_issue:

        raise HTTPException(
            status_code=404,
            detail="AI review issue not found.",
        )

    # =====================================================
    # 2. CHECK STATUS
    # =====================================================

    if review_issue.status != "pending":

        raise HTTPException(
            status_code=400,
            detail=(
                "This review issue is already "
                f"{review_issue.status}."
            ),
        )

    # =====================================================
    # 3. FIND ORIGINAL ANALYSIS
    # =====================================================

    analysis = db.get(
        Analysis,
        review_issue.analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail="Original analysis not found.",
        )

    # =====================================================
    # 4. RESOLVE UPLOAD ID
    #
    # The upload belonging to the ORIGINAL ANALYSIS is the
    # source of truth. Do not trust a stale localStorage upload
    # id or search globally by filename when the analysis already
    # knows exactly which upload produced the review.
    # =====================================================

    if (
        request.analysis_id is not None
        and int(request.analysis_id) != int(review_issue.analysis_id)
    ):
        raise HTTPException(
            status_code=409,
            detail=(
                "This AI suggestion belongs to a different analysis. "
                "Please refresh AI Review and try again."
            ),
        )

    if analysis.upload_id and _upload_id_has_file(
        analysis.upload_id,
        request.file_path,
    ):
        resolved_upload_id = analysis.upload_id
    else:
        resolved_upload_id = resolve_upload_id(
            request.upload_id,
            request.file_path,
        )

    # =====================================================
    # 5. BUILD SAFE ISSUE DATA
    # =====================================================

    issue_data = {
        "line": (
            review_issue.line
        ),

        "line_number": (
            review_issue.line
        ),

        "title": (
            review_issue.title
        ),

        "message": (
            review_issue.title
        ),

        "current_code": (
            review_issue.current_code
            or request.issue.get(
                "current_code",
                "",
            )
        ),

        "suggested_code": (
            review_issue.suggested_code
            or request.issue.get(
                "suggested_code",
                "",
            )
        ),

        "reason": (
            review_issue.reason
        ),

        "why_better": (
            review_issue.why_better
        ),
    }

    # =====================================================
    # 6. APPLY TO ACTUAL PROJECT FILE
    # =====================================================

    result = apply_fix_to_project_file(
        upload_id=resolved_upload_id,

        relative_path=request.file_path,

        issue=issue_data,
    )

    # =====================================================
    # 7. CHECK FILE RESULT
    # =====================================================

    if not result.get(
        "success",
        False,
    ):

        raise HTTPException(
            status_code=400,
            detail=result.get(
                "message",
                "Failed to apply AI suggestion.",
            ),
        )

    # =====================================================
    # 8. SAVE ACCEPTED STATUS
    # =====================================================

    review_issue.status = "accepted"

    db.commit()

    db.refresh(
        review_issue
    )

    # =====================================================
    # 9. FIND PROJECT ROOT
    # =====================================================

    project_result = get_project_root(
        resolved_upload_id
    )

    if not project_result.get(
        "success",
        False,
    ):

        raise HTTPException(
            status_code=404,
            detail=project_result.get(
                "message",
                "Project root not found.",
            ),
        )

    project_path = project_result[
        "path"
    ]

    # =====================================================
    # 10. RE-ANALYZE
    # =====================================================

    try:

        reanalysis = reanalyze_project(
            project_path=str(
                project_path
            ),

            project_id=(
                analysis.project_id
            ),

            db=db,

            upload_id=resolved_upload_id,
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "File was updated successfully, "
                "but re-analysis failed: "
                f"{str(error)}"
            ),
        )

    # =====================================================
    # 10b. SYNC THE ANALYSIS THE USER IS CURRENTLY VIEWING
    #
    # reanalyze_project() above always creates a brand-new
    # Analysis row (kept for History). But the AI Review /
    # Issues pages the user is looking at right now still
    # point at the ORIGINAL analysis_id, and that row's
    # score/stats never changed — which is why the score
    # looked "stuck" after accepting a fix, even on refresh.
    #
    # Mirror the fresh numbers onto the original analysis
    # too, and drop the issue that was just fixed from its
    # static issue list, so it's marked solved immediately
    # instead of sitting there forever.
    # =====================================================

    if isinstance(reanalysis, dict) and reanalysis.get("success"):

        analysis.score = reanalysis.get(
            "score", analysis.score
        )

        analysis.files_analyzed = reanalysis.get(
            "files_analyzed", analysis.files_analyzed
        )

        analysis.total_functions = reanalysis.get(
            "total_functions", analysis.total_functions
        )

        analysis.complexity = reanalysis.get(
            "complexity", analysis.complexity
        )

        analysis.security_issues = reanalysis.get(
            "security_issues", analysis.security_issues
        )

        resolved_issue_query = db.query(Issue).filter(
            Issue.analysis_id == analysis.id,
            Issue.file_path == review_issue.file_path,
            Issue.status == "open",
        )

        if review_issue.line is not None:
            resolved_issue_query = resolved_issue_query.filter(
                Issue.line_number == review_issue.line
            )

        # Marked "resolved" instead of deleted, so the fix
        # still shows up (as solved) rather than vanishing
        # without a trace.
        resolved_issue_query.update(
            {"status": "resolved"},
            synchronize_session=False,
        )

        db.commit()
        db.refresh(analysis)

    # =====================================================
    # 11. RESPONSE
    # =====================================================

    return {
        "success": True,

        "message": (
            "AI suggestion applied "
            "and project re-analyzed successfully."
        ),

        "review_issue_id": (
            review_issue.id
        ),

        "review_status": (
            review_issue.status
        ),

        "upload_id": (
            resolved_upload_id
        ),

        # Score of the analysis the user is currently
        # viewing, now kept in sync (see 10b above).
        "score": analysis.score,

        "file": result.get(
            "file"
        ),

        "relative_path": result.get(
            "relative_path",
            request.file_path,
        ),

        "updated_code": result.get(
            "updated_code"
        ),

        "analysis": reanalysis,

        "new_analysis_id": (
            reanalysis.get(
                "analysis_id"
            )
            if isinstance(
                reanalysis,
                dict,
            )
            else None
        ),
    }


# =========================================================
# REJECT AI FIX
# =========================================================

@router.post(
    "/reject"
)
def reject_review(
    request: RejectReviewRequest,
    db: Session = Depends(get_db),
):
    """
    Reject an AI suggestion and save
    rejected status in the database.
    """

    # =====================================================
    # 1. FIND AI REVIEW ISSUE
    # =====================================================

    review_issue = db.get(
        AIReviewIssue,
        request.review_issue_id,
    )

    # =====================================================
    # 2. FALLBACK TO STATIC ISSUE
    # =====================================================

    if not review_issue:

        static_issue = db.get(
            Issue,
            request.review_issue_id,
        )

        if static_issue:

            review_issue = AIReviewIssue(
                analysis_id=(
                    static_issue.analysis_id
                ),

                file_path=(
                    static_issue.file_path
                ),

                line=(
                    static_issue.line_number
                ),

                category=(
                    static_issue.category
                ),

                severity=(
                    static_issue.severity
                ),

                title=(
                    static_issue.message
                ),

                problem=(
                    static_issue.message
                ),

                reason=(
                    static_issue.recommendation
                    or ""
                ),

                current_code=(
                    request.code
                    or ""
                ),

                suggested_code="",

                why_better="",

                status="rejected",
            )

            db.add(
                review_issue
            )

            db.commit()

            db.refresh(
                review_issue
            )

            return {
                "success": True,

                "message": (
                    "AI suggestion rejected."
                ),

                "review_issue_id": (
                    review_issue.id
                ),

                "status": "rejected",

                "rejected": True,
            }

        return {
            "success": True,

            "message": (
                "AI suggestion rejected."
            ),

            "review_issue_id": (
                request.review_issue_id
            ),

            "status": "rejected",

            "rejected": True,
        }

    # =====================================================
    # 3. CHECK STATUS
    # =====================================================

    if review_issue.status != "pending":

        raise HTTPException(
            status_code=400,
            detail=(
                "This review issue is already "
                f"{review_issue.status}."
            ),
        )

    # =====================================================
    # 4. SAVE REJECTED
    # =====================================================

    review_issue.status = "rejected"

    db.commit()

    db.refresh(
        review_issue
    )

    # =====================================================
    # 5. RESPONSE
    # =====================================================

    return {
        "success": True,

        "message": (
            "AI suggestion rejected."
        ),

        "review_issue_id": (
            review_issue.id
        ),

        "status": (
            review_issue.status
        ),

        "rejected": True,
    }