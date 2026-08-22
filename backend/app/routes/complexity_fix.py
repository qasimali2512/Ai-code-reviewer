import ast
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import Analysis

from app.analyzer.complexity import (
    calculate_python_complexity,
    detect_language,
)

from app.services.complexity_reducer import (
    generate_complexity_refactor,
)

from app.services.review_applier import (
    get_project_root,
)

from app.services.reanalysis_service import (
    reanalyze_project,
)


router = APIRouter(
    prefix="/api/complexity",
    tags=["Complexity Reducer"],
)


# =========================================================
# FIND TOP COMPLEX PYTHON FILES IN A PROJECT
# =========================================================

def _find_complex_python_files(
    project_root: Path,
    complexity_threshold: int = 20,
    hard_safety_cap: int = 200,
):
    """
    Find every Python file whose complexity is worth fixing —
    not a fixed top-N count.

    WHY: a fixed count (e.g. "top 5" or "top 25") doesn't scale.
    A project with 1 file needs at most 1 fix. A project with
    500 files might genuinely have 80 files worth fixing — capping
    at 25 would leave most of them untouched no matter how many
    times you click.

    Instead, EVERY file whose complexity is above
    `complexity_threshold` (a "this file is genuinely complex"
    cutoff, not a headcount) is included. `hard_safety_cap` only
    exists to prevent one single click from queuing an
    unreasonably large number of AI calls on a huge codebase —
    it is high enough to rarely matter, and the button can simply
    be clicked again afterward since already-simple files won't
    qualify anymore.
    """

    scored_files = []

    for path in project_root.rglob("*.py"):

        if any(
            part in {
                "__pycache__",
                "venv",
                ".venv",
                "node_modules",
                ".git",
            }
            for part in path.parts
        ):
            continue

        try:
            source = path.read_text(
                encoding="utf-8",
                errors="ignore",
            )
        except Exception:
            continue

        result = calculate_python_complexity(
            source
        )

        complexity = result.get(
            "complexity",
            0,
        )

        if complexity >= complexity_threshold:

            scored_files.append(
                (complexity, path, source)
            )

    scored_files.sort(
        key=lambda item: item[0],
        reverse=True,
    )

    return scored_files[:hard_safety_cap]


# =========================================================
# REDUCE COMPLEXITY OF ONE FILE (SHARED HELPER)
# =========================================================

def _reduce_file_complexity(
    file_path: Path,
    relative_path: str,
    source: str,
    current_complexity: int,
):
    """
    Asks the AI for a lower-complexity, behavior-preserving
    rewrite, then verifies it before touching the real file:

      1. Must still be valid Python (ast.parse succeeds).
      2. Recalculated complexity must have actually gone down.

    Only if BOTH checks pass is the real file overwritten.
    """

    language = detect_language(
        str(file_path)
    )

    fix = generate_complexity_refactor(
        source=source,
        language=language,
        file_path=relative_path,
        current_complexity=current_complexity,
    )

    if not fix.get("success"):

        return {
            "success": False,
            "message": fix.get(
                "message",
                "AI could not refactor this file.",
            ),
        }

    if not fix.get("changed"):

        return {
            "success": False,
            "message": (
                "AI determined no safe complexity "
                "reduction was possible for this file."
            ),
        }

    refactored_code = fix["refactored_code"]

    # ---------------------------------------------------
    # SAFETY CHECK 1: must still be valid Python
    # ---------------------------------------------------

    try:
        ast.parse(refactored_code)
    except SyntaxError as error:

        return {
            "success": False,
            "message": (
                "Rejected: AI's refactor was not valid "
                f"Python ({error})."
            ),
        }

    # ---------------------------------------------------
    # SAFETY CHECK 2: complexity must have actually dropped
    # ---------------------------------------------------

    new_complexity = calculate_python_complexity(
        refactored_code
    ).get("complexity", current_complexity)

    if new_complexity >= current_complexity:

        return {
            "success": False,
            "message": (
                "Rejected: refactor did not reduce "
                f"complexity ({current_complexity} -> "
                f"{new_complexity})."
            ),
        }

    try:
        file_path.write_text(
            refactored_code,
            encoding="utf-8",
        )
    except Exception as error:

        return {
            "success": False,
            "message": f"Could not write file: {error}",
        }

    return {
        "success": True,
        "file_path": relative_path,
        "before": current_complexity,
        "after": new_complexity,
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

        db.commit()
        db.refresh(analysis)

    return reanalysis


# =========================================================
# REDUCE COMPLEXITY FOR AN ANALYSIS (TOP N FILES)
# =========================================================

@router.post(
    "/analysis/{analysis_id}/reduce"
)
def reduce_analysis_complexity(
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

    project_result = get_project_root(
        analysis.upload_id
    )

    if not project_result.get("success"):

        raise HTTPException(
            status_code=400,
            detail=project_result.get(
                "message",
                "Project files not found.",
            ),
        )

    project_root = project_result["path"]

    complex_files = _find_complex_python_files(
        project_root=project_root,
    )

    if not complex_files:

        return {
            "success": True,
            "message": "No complex Python files found.",
            "total": 0,
            "fixed": 0,
            "failed": 0,
            "results": [],
            "score": analysis.score,
        }

    results = []
    fixed = 0
    failed = 0

    for complexity, file_path, source in complex_files:

        try:
            relative_path = str(
                file_path.relative_to(project_root)
            ).replace("\\", "/")
        except ValueError:
            relative_path = str(file_path)

        outcome = _reduce_file_complexity(
            file_path=file_path,
            relative_path=relative_path,
            source=source,
            current_complexity=complexity,
        )

        if outcome.get("success"):

            fixed += 1

        else:

            failed += 1

        results.append(
            {
                "file_path": relative_path,
                **outcome,
            }
        )

    reanalysis = _resync_analysis(
        db=db,
        analysis=analysis,
    )

    return {
        "success": True,
        "total": len(complex_files),
        "fixed": fixed,
        "failed": failed,
        "results": results,
        "score": analysis.score,
        "threshold_used": 20,
        "new_analysis_id": (
            reanalysis.get("analysis_id")
            if isinstance(reanalysis, dict)
            else None
        ),
    }