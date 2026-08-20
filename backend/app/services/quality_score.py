def calculate_quality_score(
    files_analyzed: int,
    total_functions: int,
    complexity: int,
    security_issues: int,
    total_issues: int,
) -> int:
    """
    Calculate an overall code quality score from 0-100.

    Higher score = better code quality.
    """

    # No source files
    if files_analyzed <= 0:
        return 0

    score = 100.0

    # -----------------------------------------------------
    # Security penalty
    # -----------------------------------------------------

    security_penalty = min(
        security_issues * 10,
        40,
    )

    score -= security_penalty

    # -----------------------------------------------------
    # Complexity penalty
    # -----------------------------------------------------

    complexity_per_file = (
        complexity / files_analyzed
    )

    if complexity_per_file > 20:
        score -= 20

    elif complexity_per_file > 10:
        score -= 12

    elif complexity_per_file > 5:
        score -= 6

    # -----------------------------------------------------
    # General issue penalty
    # -----------------------------------------------------

    issue_penalty = min(
        total_issues * 3,
        20,
    )

    score -= issue_penalty

    # -----------------------------------------------------
    # Keep score between 0 and 100
    # -----------------------------------------------------

    score = max(
        0,
        min(
            100,
            score,
        ),
    )

    return round(score)