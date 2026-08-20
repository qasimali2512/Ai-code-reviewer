from app.analyzer.scanner import (
    scan_project,
)

from app.analyzer.language_analyzer import (
    analyze_file,
)

from app.analyzer.project_detector import (
    detect_project,
)

from app.services.quality_score import (
    calculate_quality_score,
)


# =========================================================
# ANALYZE COMPLETE PROJECT
# =========================================================

def analyze_project(
    project_path: str,
):
    """
    Analyze a complete project.

    Pipeline:

        Project Detection
              ↓
        Project Scanner
              ↓
        Language Analyzer
              ↓
        Complexity
              ↓
        Security
              ↓
        Comments
              ↓
        Quality Score
              ↓
        Complete Results

    Supports multiple programming languages
    and project types.
    """

    # =====================================================
    # 1. DETECT PROJECT
    # =====================================================

    project_info = detect_project(
        project_path
    )

    # -----------------------------------------------------
    # Make sure project info is always a dictionary
    # -----------------------------------------------------

    if not isinstance(
        project_info,
        dict,
    ):

        project_info = {
            "success": False,
            "message": (
                "Project detection failed."
            ),
        }

    # =====================================================
    # 2. SCAN PROJECT FILES
    # =====================================================

    files = scan_project(
        project_path
    )

    # -----------------------------------------------------
    # Make sure scanner always returns a list
    # -----------------------------------------------------

    if not isinstance(
        files,
        list,
    ):

        files = []

    # =====================================================
    # 3. INITIAL STATISTICS
    # =====================================================

    results = []

    total_functions = 0

    total_complexity = 0

    total_security_issues = 0

    total_comments = 0

    total_issues = 0

    language_counts = {}

    analyzed_language_counts = {}

    # =====================================================
    # 4. ANALYZE EVERY SOURCE FILE
    # =====================================================

    for item in files:

        # -------------------------------------------------
        # File path
        # -------------------------------------------------

        file_path = item.get(
            "path"
        )

        if not file_path:
            continue

        # -------------------------------------------------
        # Analyze file
        # -------------------------------------------------

        try:

            analysis = analyze_file(
                file_path
            )

        except Exception as error:

            # Do not stop the complete project
            # analysis because one file failed.

            analysis = {
                "language": "Unknown",
                "analyzed": False,
                "error": str(error),
                "security": [],
                "comments": [],
                "issues": [],
            }

        # -------------------------------------------------
        # Ensure dictionary
        # -------------------------------------------------

        if not isinstance(
            analysis,
            dict,
        ):

            analysis = {
                "language": "Unknown",
                "analyzed": False,
                "security": [],
                "comments": [],
                "issues": [],
            }

        # =================================================
        # 5. LANGUAGE
        # =================================================

        language = analysis.get(
            "language",
            "Unknown",
        )

        if not language:
            language = "Unknown"

        # -------------------------------------------------
        # Count detected files
        # -------------------------------------------------

        language_counts[language] = (
            language_counts.get(
                language,
                0,
            )
            + 1
        )

        # -------------------------------------------------
        # Count successfully analyzed files
        # -------------------------------------------------

        if analysis.get(
            "analyzed",
            False,
        ):

            analyzed_language_counts[
                language
            ] = (
                analyzed_language_counts.get(
                    language,
                    0,
                )
                + 1
            )

        # =================================================
        # 6. COMPLEXITY
        # =================================================

        complexity = analysis.get(
            "complexity"
        )

        if isinstance(
            complexity,
            dict,
        ):

            total_complexity += (
                complexity.get(
                    "complexity",
                    0,
                )
                or 0
            )

            total_functions += (
                complexity.get(
                    "functions",
                    0,
                )
                or 0
            )

        # =================================================
        # 7. SECURITY
        # =================================================

        security = analysis.get(
            "security",
            [],
        )

        if not isinstance(
            security,
            list,
        ):

            security = []

        total_security_issues += len(
            security
        )

        # =================================================
        # 8. COMMENTS
        # =================================================

        comments = analysis.get(
            "comments",
            [],
        )

        if not isinstance(
            comments,
            list,
        ):

            comments = []

        total_comments += len(
            comments
        )

        # =================================================
        # 9. ALL ISSUES
        # =================================================

        issues = analysis.get(
            "issues",
            [],
        )

        if not isinstance(
            issues,
            list,
        ):

            issues = []

        # -------------------------------------------------
        # If analyzer doesn't provide a combined
        # issues list, build it from security + comments.
        # -------------------------------------------------

        if not issues:

            issues = [
                *security,
                *comments,
            ]

        total_issues += len(
            issues
        )

        # =================================================
        # 10. STORE FILE RESULT
        # =================================================

        results.append(
            {
                "file": item.get(
                    "name",
                    "unknown",
                ),

                "path": item.get(
                    "path",
                    "",
                ),

                "relative_path": item.get(
                    "relative_path",
                    item.get(
                        "name",
                        "unknown",
                    ),
                ),

                "extension": item.get(
                    "extension",
                    "",
                ),

                **analysis,
            }
        )

    # =====================================================
    # 11. PROJECT TYPE
    # =====================================================

    project_type = project_info.get(
        "project_type"
    )

    # =====================================================
    # 12. FRAMEWORKS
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
    # 13. QUALITY SCORE
    # =====================================================

    quality_score = calculate_quality_score(
        files_analyzed=len(results),

        total_functions=total_functions,

        complexity=total_complexity,

        security_issues=total_security_issues,

        total_issues=total_issues,
    )

    # =====================================================
    # 14. RETURN COMPLETE RESULT
    # =====================================================

    return {

        # -------------------------------------------------
        # Project
        # -------------------------------------------------

        "project": project_info,

        "project_type": project_type,

        "frameworks": frameworks,

        # -------------------------------------------------
        # Files
        # -------------------------------------------------

        "files_analyzed": len(
            results
        ),

        # -------------------------------------------------
        # Languages
        # -------------------------------------------------

        "languages": language_counts,

        "analyzed_languages": (
            analyzed_language_counts
        ),

        # -------------------------------------------------
        # Statistics
        # -------------------------------------------------

        "total_functions": (
            total_functions
        ),

        "complexity": (
            total_complexity
        ),

        "security_issues": (
            total_security_issues
        ),

        "comments": (
            total_comments
        ),

        "total_issues": (
            total_issues
        ),

        # -------------------------------------------------
        # Quality
        # -------------------------------------------------

        "score": quality_score,

        # -------------------------------------------------
        # File-level results
        # -------------------------------------------------

        "files": results,
    }