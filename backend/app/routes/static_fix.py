from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import (
    Analysis,
    Issue,
)

from app.services.static_issue_fixer import (
    generate_fix_for_static_issue,
)

from app.services.review_applier import (
    apply_review_fix,
    get_safe_project_path,
    get_project_root,
)

from app.services.reanalysis_service import (
    reanalyze_project,
)


router = APIRouter(
    prefix="/api/static-issues",
    tags=["Static Issue AI Fix"],
)


# =========================================================
# LANGUAGE FROM FILE EXTENSION
# =========================================================

EXTENSION_LANGUAGE_MAP = {
    ".py": "Python",
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".ts": "TypeScript",
    ".tsx": "TypeScript",
    ".java": "Java",
    ".go": "Go",
    ".rb": "Ruby",
    ".php": "PHP",
    ".c": "C",
    ".cpp": "C++",
    ".cs": "C#",
    ".html": "HTML",
    ".css": "CSS",
}


def _language_from_path(
    file_path: str,
) -> str:

    extension = Path(
        file_path or ""
    ).suffix.lower()

    return EXTENSION_LANGUAGE_MAP.get(
        extension,
        "Unknown",
    )


# =========================================================
# FIX A SINGLE ISSUE (SHARED HELPER)
#
# Writes the fix to disk and marks the Issue row resolved.
# Does NOT re-analyze — callers decide when (once per single
# fix, or once per batch for "Fix All").
# =========================================================

def _fix_single_issue(
    analysis: Analysis,
    issue: Issue,
) -> dict:

    if issue.status != "open":

        return {
            "success": False,
            "skipped": True,
            "message": "Issue already handled.",
        }

    path_result = get_safe_project_path(
        upload_id=analysis.upload_id,
        relative_path=issue.file_path,
    )

    if not path_result.get("success"):

        return {
            "success": False,
            "message": path_result.get(
                "message",
                "File not found.",
            ),
        }

    file_path = path_result["path"]

    try:
        source = file_path.read_text(
            encoding="utf-8",
            errors="ignore",
        )
    except Exception as error:

        return {
            "success": False,
            "message": f"Could not read file: {error}",
        }

    language = _language_from_path(
        issue.file_path
    )

    fix = generate_fix_for_static_issue(
        full_source=source,
        language=language,
        file_path=issue.file_path,
        issue={
            "line_number": issue.line_number,
            "category": issue.category,
            "severity": issue.severity,
            "message": issue.message,
            "recommendation": issue.recommendation,
        },
    )

    if not fix.get("success"):

        return {
            "success": False,
            "message": fix.get(
                "message",
                "AI could not fix this issue.",
            ),
        }

    apply_result = apply_review_fix(
        code=source,
        issue={
            "current_code": fix["current_code"],
            "suggested_code": fix["suggested_code"],
            "line": issue.line_number,
        },
    )

    if not apply_result.get("success"):

        return {
            "success": False,
            "message": apply_result.get(
                "message",
                "Could not locate the code to fix.",
            ),
        }

    try:
        file_path.write_text(
            apply_result["updated_code"],
            encoding="utf-8",
        )
    except Exception as error:

        return {
            "success": False,
            "message": f"Could not write file: {error}",
        }

    issue.status = "resolved"

    return {
        "success": True,
        "file_path": issue.file_path,
    }


# =========================================================
# RE-ANALYZE + SYNC ANALYSIS ROW (SHARED HELPER)
# =========================================================

def _resync_analysis(
    db: Session,
    analysis: Analysis,
):

    project_result = get_project_root(
        analysis.upload_id
    )

    if not project_result.get("success"):

        return None

    try:

        reanalysis = reanalyze_project(
            project_path=str(
                project_result["path"]
            ),
            project_id=analysis.project_id,
            db=db,
            upload_id=analysis.upload_id,
        )

    except Exception:

        return None

    if (
        isinstance(reanalysis, dict)
        and reanalysis.get("success")
    ):

        analysis.score = reanalysis.get(
            "score",
            analysis.score,
        )

        analysis.files_analyzed = reanalysis.get(
            "files_analyzed",
            analysis.files_analyzed,
        )

        analysis.total_functions = reanalysis.get(
            "total_functions",
            analysis.total_functions,
        )

        analysis.complexity = reanalysis.get(
            "complexity",
            analysis.complexity,
        )

        analysis.security_issues = reanalysis.get(
            "security_issues",
            analysis.security_issues,
        )

        db.commit()
        db.refresh(analysis)

    return reanalysis


# =========================================================
# FIX ONE STATIC ISSUE WITH AI
# =========================================================

@router.post(
    "/{issue_id}/ai-fix"
)
def ai_fix_single_static_issue(
    issue_id: int,
    db: Session = Depends(get_db),
):

    issue = db.get(Issue, issue_id)

    if not issue:

        raise HTTPException(
            status_code=404,
            detail="Issue not found.",
        )

    analysis = db.get(
        Analysis,
        issue.analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail="Analysis not found.",
        )

    result = _fix_single_issue(
        analysis=analysis,
        issue=issue,
    )

    if not result.get("success"):

        raise HTTPException(
            status_code=400,
            detail=result.get(
                "message",
                "Could not fix issue.",
            ),
        )

    db.commit()
    db.refresh(issue)

    reanalysis = _resync_analysis(
        db=db,
        analysis=analysis,
    )

    return {
        "success": True,
        "issue_id": issue.id,
        "status": issue.status,
        "score": analysis.score,
        "new_analysis_id": (
            reanalysis.get("analysis_id")
            if isinstance(reanalysis, dict)
            else None
        ),
    }


# =========================================================
# FIX ALL OPEN STATIC ISSUES FOR AN ANALYSIS WITH AI
# =========================================================

@router.post(
    "/analysis/{analysis_id}/ai-fix-all"
)
def ai_fix_all_static_issues(
    analysis_id: int,
    db: Session = Depends(get_db),
):

    analysis = db.get(
        Analysis,
        analysis_id,
    )

    if not analysis:

        raise HTTPException(
            status_code=404,
            detail="Analysis not found.",
        )

    open_issues = (
        db.query(Issue)
        .filter(
            Issue.analysis_id == analysis_id,
            Issue.status == "open",
        )
        .all()
    )

    if not open_issues:

        return {
            "success": True,
            "message": "No open issues to fix.",
            "total": 0,
            "fixed": 0,
            "failed": 0,
            "failures": [],
            "score": analysis.score,
        }

    fixed = 0
    failed = 0
    failures = []

    for issue in open_issues:

        result = _fix_single_issue(
            analysis=analysis,
            issue=issue,
        )

        if result.get("success"):

            fixed += 1
            db.commit()

        elif not result.get("skipped"):

            failed += 1

            failures.append(
                {
                    "issue_id": issue.id,
                    "file_path": issue.file_path,
                    "message": result.get("message"),
                }
            )

            db.rollback()

    reanalysis = _resync_analysis(
        db=db,
        analysis=analysis,
    )

    return {
        "success": True,
        "total": len(open_issues),
        "fixed": fixed,
        "failed": failed,
        "failures": failures,
        "score": analysis.score,
        "new_analysis_id": (
            reanalysis.get("analysis_id")
            if isinstance(reanalysis, dict)
            else None
        ),
    }