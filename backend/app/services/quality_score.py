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

    ---------------------------------------------------------
    WHY THIS WAS REWRITTEN
    ---------------------------------------------------------
    The old version used HARD CAPS with a single step, e.g.:

        security_penalty = min(security_issues * 10, 40)

    Once security_issues reached 4, the penalty was already
    stuck at the max (40) — fixing issue #5, #6, #7... changed
    NOTHING, because the penalty was already saturated. The
    same was true for total_issues (capped at 20) and for
    complexity, which used hard buckets (>20, >10, >5) instead
    of a continuous scale. If a project happened to sit at the
    worst tier of all three (very possible on a messy project),
    the score was pinned at its floor (100-40-20-20=20) and NO
    amount of fixing would move it until *every* metric dropped
    below its threshold at once. That's exactly why the score
    stayed at 20 -> 20 after fixing 2 issues.

    This version uses smooth, continuously-diminishing penalties
    (exponential decay toward the same max penalty) so that:
      - Every single issue fixed always moves the score, even
        starting from a bad state.
      - The score still can't be pushed below 0 or above 100.
      - The same max penalty weights (40 / 20 / 20) are kept,
        so scores stay on a familiar, comparable scale.
    """

    # No source files
    if files_analyzed <= 0:
        return 0

    score = 100.0

    # -----------------------------------------------------
    # Security penalty
    # Approaches (but never fully saturates at) 40 points.
    # Each additional security issue still costs something,
    # even after the count is already high.
    # -----------------------------------------------------

    security_penalty = 40 * (
        1 - 0.80 ** max(0, security_issues)
    )

    score -= security_penalty

    # -----------------------------------------------------
    # Complexity penalty
    # Continuous instead of stepped, so a small reduction in
    # average complexity always shows up as a small score
    # improvement instead of "nothing until you cross 20/10/5".
    # -----------------------------------------------------

    complexity_per_file = (
        complexity / files_analyzed
    )

    complexity_over_baseline = max(
        0.0,
        complexity_per_file - 5,
    )

    complexity_penalty = 20 * (
        1 - 0.92 ** complexity_over_baseline
    )

    score -= complexity_penalty

    # -----------------------------------------------------
    # General issue penalty
    # Approaches (but never fully saturates at) 20 points.
    # -----------------------------------------------------

    issue_penalty = 20 * (
        1 - 0.85 ** max(0, total_issues)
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