"""
Real AI review generation for an analysis.

This replaces the old behaviour where
GET /api/analyses/{id}/ai-review, when no AIReviewIssue
rows existed yet, FAKED suggestions out of static Issue
records using placeholder text like:

    "current_code": f"// Location: {file_path}:{line_num}..."
    "suggested_code": f"// Suggested fix for {file_path}:..."

That placeholder text is exactly what the frontend's
handleApply() guard rejects with:

    "This suggestion does not contain real replacement
    code. Please run AI review again."

This module actually reads the real uploaded source files
and calls review_code() (the OpenAI-backed reviewer) on
them, then persists REAL suggestions as AIReviewIssue rows.
"""

from pathlib import Path

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.analyzer.language_analyzer import detect_language
from app.models.models import (
    Analysis,
    Issue,
    AIReviewIssue,
)
from app.routes.review import resolve_upload_id
from app.services.ai_reviewer import review_code
from app.services.review_applier import (
    get_safe_project_path,
    clean_ai_code,
    find_code_span,
)


# =========================================================
# LIMITS
# =========================================================
#
# Each file review is a real OpenAI call. Cap how many
# files get reviewed per generation run so a single page
# load can't trigger dozens of API calls.
#
# =========================================================

MAX_FILES_PER_RUN = 8
MAX_FILE_SIZE_CHARS = 20000  # skip huge files


# =========================================================
# UPLOAD VALIDATION
# =========================================================

def _upload_id_has_file_local(
    upload_id: str,
    file_path: str,
) -> bool:
    """Check a specific upload before generating AI suggestions."""
    if not upload_id or not file_path:
        return False

    try:
        resolved = get_safe_project_path(
            upload_id=upload_id,
            relative_path=file_path,
        )
    except Exception:
        return False

    return bool(
        resolved.get("success")
        and resolved.get("path")
        and resolved["path"].is_file()
    )


# =========================================================
# STALE REVIEW CHECK
# =========================================================

def ai_review_issue_matches_current_source(
    analysis: Analysis,
    issue: AIReviewIssue,
) -> bool:
    """Return True only when a pending suggestion still targets the current file."""
    if issue.status != "pending":
        return True

    if not analysis.upload_id:
        return False

    resolved = get_safe_project_path(
        upload_id=analysis.upload_id,
        relative_path=issue.file_path,
    )

    if not resolved.get("success"):
        return False

    path = resolved.get("path")
    if not path or not path.is_file():
        return False

    try:
        source = path.read_text(
            encoding="utf-8",
            errors="ignore",
        )
    except Exception:
        return False

    return (
        find_code_span(
            source=source,
            snippet=issue.current_code or "",
            line_hint=issue.line,
        )
        is not None
    )


# =========================================================
# GENERATE AI REVIEW FOR AN ANALYSIS
# =========================================================

def generate_ai_review_for_analysis(
    analysis_id: int,
    db: Session,
) -> list[AIReviewIssue]:
    """
    Run a real AI code review for an analysis by reading
    the actual uploaded source files and calling
    review_code() on each one. Persists results as
    AIReviewIssue rows and returns them.

    Returns an empty list if the analysis has no files,
    the files can't be located on disk, or no real
    issues were found.
    """

    analysis = db.get(
        Analysis,
        analysis_id,
    )

    if not analysis:
        return []

    # -----------------------------------------------------
    # Which files actually have known problems?
    # (Reuse the static-scan file list — those are the
    # files worth spending an AI review call on.)
    # -----------------------------------------------------

    rows = (
        db.query(Issue.file_path)
        .filter(Issue.analysis_id == analysis_id)
        .distinct()
        .all()
    )

    file_paths = [row[0] for row in rows if row[0]]

    if not file_paths:
        return []

    file_paths = file_paths[:MAX_FILES_PER_RUN]

    saved_issues: list[AIReviewIssue] = []

    for file_path in file_paths:

        # ---------------------------------------------
        # Locate which upload/project this file lives in
        # ---------------------------------------------

        # The analysis.upload_id is authoritative.
        # The previous implementation searched ALL uploads for the
        # filename, so if the same filename existed in another upload
        # the AI review could be generated from one project while the
        # Apply endpoint edited another project.
        upload_id = None

        if analysis.upload_id and _upload_id_has_file_local(
            analysis.upload_id,
            file_path,
        ):
            upload_id = analysis.upload_id
        else:
            try:
                upload_id = resolve_upload_id(
                    None,
                    file_path,
                )
            except HTTPException:
                continue

        resolved = get_safe_project_path(
            upload_id,
            file_path,
        )

        if not resolved.get("success"):
            continue

        abs_path: Path = resolved["path"]

        # ---------------------------------------------
        # Read the REAL source code from disk
        # ---------------------------------------------

        try:
            code = abs_path.read_text(
                encoding="utf-8",
                errors="ignore",
            )
        except Exception:
            continue

        if not code.strip():
            continue

        source_code = code

        if len(source_code) > MAX_FILE_SIZE_CHARS:
            code = source_code[:MAX_FILE_SIZE_CHARS]
        else:
            code = source_code

        language = (
            detect_language(file_path)
            or "Unknown"
        )

        # ---------------------------------------------
        # Call the real AI reviewer
        # ---------------------------------------------

        result = review_code(
            code=code,
            language=language,
            filename=file_path,
        )

        if not result.get("success"):
            # Don't fail the whole run because one file
            # failed (e.g. OpenAI hiccup) — just skip it.
            continue

        for issue_data in result.get("issues", []):

            if not isinstance(issue_data, dict):
                continue

            current_code = clean_ai_code(
                issue_data.get("current_code", "")
            )
            suggested_code = clean_ai_code(
                issue_data.get("suggested_code", "")
            )

            if not current_code or not suggested_code:
                # Never persist an unappliable suggestion.
                continue

            # IMPORTANT: store the exact source span from the real file,
            # not a reformatted version returned by the model. This makes
            # later Apply operations deterministic.
            span = find_code_span(
                source=code,
                snippet=current_code,
                line_hint=issue_data.get("line"),
            )

            if span is None:
                # The model failed to quote the original source verbatim.
                # Do not save a suggestion that can never be applied safely.
                continue

            start, end = span
            canonical_current_code = code[start:end]

            ai_issue = AIReviewIssue(
                analysis_id=analysis_id,
                file_path=file_path,
                line=issue_data.get("line"),
                category=issue_data.get("category", "general"),
                severity=issue_data.get("severity", "medium"),
                title=issue_data.get("title", "Code improvement"),
                problem=issue_data.get("problem", ""),
                reason=issue_data.get("reason", ""),
                current_code=canonical_current_code,
                suggested_code=suggested_code,
                why_better=issue_data.get("why_better", ""),
                status="pending",
            )

            db.add(ai_issue)
            saved_issues.append(ai_issue)

    if saved_issues:
        db.commit()

        for issue in saved_issues:
            db.refresh(issue)

    return saved_issues