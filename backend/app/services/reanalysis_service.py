from datetime import datetime

from sqlalchemy.orm import Session

from app.models.models import (
    Analysis,
    Issue,
)

from app.services.analysis_service import (
    analyze_project,
)

from app.services.quality_score import (
    calculate_quality_score,
)


# =========================================================
# SCORE CALCULATION
#
# IMPORTANT: this used to be a SECOND, separately-written
# scoring formula that gave different numbers than the one
# used for the very first analysis (app/services/quality_score.py).
# That mismatch is why the score shown after a re-analysis
# (e.g. after accepting an AI suggestion) never matched the
# score shown for the original analysis in History.
#
# There must be exactly ONE scoring formula in the whole
# app, so this now simply calls the shared function that the
# initial analysis also uses. Kept as a thin wrapper so
# nothing else in this file has to change.
# =========================================================

def calculate_score(
    files_analyzed: int,
    complexity: int,
    security_issues: int,
    total_issues: int,
    total_functions: int = 0,
) -> int:
    """
    Calculate overall code quality score.

    Delegates to app.services.quality_score.calculate_quality_score
    so re-analysis produces a score on the exact same scale as the
    original analysis.
    """

    return calculate_quality_score(
        files_analyzed=files_analyzed,
        total_functions=total_functions,
        complexity=complexity,
        security_issues=security_issues,
        total_issues=total_issues,
    )


# =========================================================
# SAVE ANALYSIS ISSUES
# =========================================================

def save_analysis_issues(
    db: Session,
    analysis_id: int,
    analysis_result: dict,
) -> None:
    """
    Save static analysis issues into the Issue table.
    """

    for file_result in analysis_result.get(
        "files",
        [],
    ):

        if not isinstance(
            file_result,
            dict,
        ):
            continue

        # -------------------------------------------------
        # File name
        # -------------------------------------------------

        file_name = file_result.get(
            "relative_path",
            file_result.get(
                "file",
                "unknown",
            ),
        )

        # =================================================
        # SECURITY ISSUES
        # =================================================

        security_issues = file_result.get(
            "security",
            [],
        )

        if not isinstance(
            security_issues,
            list,
        ):
            security_issues = []

        for security_issue in security_issues:

            if not isinstance(
                security_issue,
                dict,
            ):
                continue

            issue = Issue(
                analysis_id=analysis_id,

                file_path=file_name,

                line_number=security_issue.get(
                    "line"
                ),

                severity=security_issue.get(
                    "severity",
                    "medium",
                ),

                category=security_issue.get(
                    "type",
                    "security",
                ),

                message=security_issue.get(
                    "message",
                    "Security issue detected.",
                ),

                recommendation=security_issue.get(
                    "recommendation",
                    (
                        "Review this security "
                        "issue and use secure "
                        "configuration practices."
                    ),
                ),
            )

            db.add(issue)

        # =================================================
        # COMMENT ISSUES
        # =================================================

        comment_issues = file_result.get(
            "comments",
            [],
        )

        if not isinstance(
            comment_issues,
            list,
        ):
            comment_issues = []

        for comment_issue in comment_issues:

            if not isinstance(
                comment_issue,
                dict,
            ):
                continue

            issue = Issue(
                analysis_id=analysis_id,

                file_path=file_name,

                line_number=comment_issue.get(
                    "line"
                ),

                severity=comment_issue.get(
                    "severity",
                    "info",
                ),

                category=comment_issue.get(
                    "type",
                    "comment",
                ),

                message=comment_issue.get(
                    "message",
                    "Comment detected.",
                ),

                recommendation=comment_issue.get(
                    "recommendation"
                ),
            )

            db.add(issue)


# =========================================================
# PROJECT TYPE
# =========================================================

def determine_project_type(
    project_info: dict,
) -> str:
    """
    Determine whether the project is
    Frontend, Backend, Full-Stack, or General.
    """

    if not isinstance(
        project_info,
        dict,
    ):
        return "General"

    frontend = project_info.get(
        "frontend",
        {},
    )

    backend = project_info.get(
        "backend",
        {},
    )

    if not isinstance(
        frontend,
        dict,
    ):
        frontend = {}

    if not isinstance(
        backend,
        dict,
    ):
        backend = {}

    frontend_dirs = frontend.get(
        "directories",
        [],
    )

    backend_dirs = backend.get(
        "directories",
        [],
    )

    if not isinstance(
        frontend_dirs,
        list,
    ):
        frontend_dirs = []

    if not isinstance(
        backend_dirs,
        list,
    ):
        backend_dirs = []

    if (
        frontend_dirs
        and backend_dirs
    ):
        return "Full-Stack"

    if frontend_dirs:
        return "Frontend"

    if backend_dirs:
        return "Backend"

    return "General"


# =========================================================
# RE-ANALYZE PROJECT
# =========================================================

def reanalyze_project(
    project_path: str,
    project_id: int,
    db: Session,
    upload_id: str | None = None,
) -> dict:
    """
    Re-analyze a modified project.

    A NEW Analysis record is created so the previous
    analysis remains available as history.

    The analysis always runs against the CURRENT files
    on disk.
    """

    # =====================================================
    # 1. VALIDATE PROJECT PATH
    # =====================================================

    if not project_path:

        raise ValueError(
            "Project path is required."
        )

    # =====================================================
    # 2. RUN ANALYSIS ON CURRENT FILES
    # =====================================================

    result = analyze_project(
        project_path
    )

    if not isinstance(
        result,
        dict,
    ):

        raise ValueError(
            "Analysis service returned "
            "an invalid result."
        )

    # =====================================================
    # 3. GET ANALYSIS METRICS
    # =====================================================

    files_analyzed = result.get(
        "files_analyzed",
        0,
    )

    complexity = result.get(
        "complexity",
        0,
    )

    security_issues = result.get(
        "security_issues",
        0,
    )

    total_issues = result.get(
        "total_issues",
        0,
    )

    # -----------------------------------------------------
    # Normalize metrics
    # -----------------------------------------------------

    try:
        files_analyzed = int(
            files_analyzed or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        files_analyzed = 0

    try:
        complexity = int(
            complexity or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        complexity = 0

    try:
        security_issues = int(
            security_issues or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        security_issues = 0

    try:
        total_issues = int(
            total_issues or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        total_issues = 0

    # =====================================================
    # 3b. TOTAL FUNCTIONS (needed for the score formula,
    #     so this is pulled forward — same field used
    #     further down when saving the Analysis row)
    # =====================================================

    total_functions = result.get(
        "total_functions",
        0,
    )

    try:
        total_functions = int(
            total_functions or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        total_functions = 0

    # =====================================================
    # 4. CALCULATE SCORE
    #
    # Uses the SAME formula/thresholds as the original,
    # first-time analysis (app/services/quality_score.py),
    # so a re-analysis score is directly comparable to the
    # score already shown for this project in History.
    # =====================================================

    score = calculate_score(
        files_analyzed=files_analyzed,
        complexity=complexity,
        security_issues=security_issues,
        total_issues=total_issues,
        total_functions=total_functions,
    )

    # =====================================================
    # 5. PROJECT INFORMATION
    # =====================================================

    project_info = result.get(
        "project",
        {},
    )

    if not isinstance(
        project_info,
        dict,
    ):
        project_info = {}

    project_type = determine_project_type(
        project_info
    )

    # =====================================================
    # 6. LANGUAGES
    # =====================================================

    languages = result.get(
        "languages",
        {},
    )

    if not isinstance(
        languages,
        dict,
    ):
        languages = {}

    # =====================================================
    # 7. FRAMEWORKS
    # =====================================================

    frameworks = project_info.get(
        "frameworks",
        [],
    )

    if not isinstance(
        frameworks,
        list,
    ):
        frameworks = []

    # =====================================================
    # 8. TOTAL FUNCTIONS
    #
    # (already computed above, in step 3b, so the score
    # calculation could use it too)
    # =====================================================

    # =====================================================
    # 9. CREATE NEW ANALYSIS
    # =====================================================

    now = datetime.utcnow()

    analysis = Analysis(

        project_id=project_id,

        upload_id=upload_id,

        status="completed",

        score=score,

        project_type=project_type,

        languages=languages,

        frameworks=frameworks,

        files_analyzed=files_analyzed,

        total_functions=total_functions,

        complexity=complexity,

        security_issues=security_issues,

        created_at=now,

        completed_at=now,
    )

    db.add(
        analysis
    )

    # -----------------------------------------------------
    # Get generated analysis ID
    # -----------------------------------------------------

    db.flush()

    # =====================================================
    # 10. SAVE FRESH ISSUES
    # =====================================================

    save_analysis_issues(
        db=db,

        analysis_id=analysis.id,

        analysis_result=result,
    )

    # =====================================================
    # 11. COMMIT EVERYTHING
    # =====================================================

    try:

        db.commit()

    except Exception:

        db.rollback()

        raise

    # =====================================================
    # 12. REFRESH ANALYSIS
    # =====================================================

    db.refresh(
        analysis
    )

    # =====================================================
    # 13. RETURN RESULT
    # =====================================================

    return {

        "success": True,

        "analysis_id": analysis.id,

        "project_id": project_id,

        "status": analysis.status,

        "score": analysis.score,

        "project_type": analysis.project_type,

        "languages": analysis.languages,

        "frameworks": analysis.frameworks,

        "files_analyzed": analysis.files_analyzed,

        "total_functions": (
            analysis.total_functions
        ),

        "complexity": analysis.complexity,

        "security_issues": (
            analysis.security_issues
        ),

        "total_issues": total_issues,

        "created_at": analysis.created_at,

        "completed_at": analysis.completed_at,
    }