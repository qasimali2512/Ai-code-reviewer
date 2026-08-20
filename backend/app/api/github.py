from datetime import datetime
from urllib.parse import urlparse

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.services.github_service import (
    clone_repository,
    get_repository_branches,
)
from app.database import get_db
from app.models.models import (
    Project,
    Analysis,
    Issue,
)
from app.core.auth_dependency import get_current_user
from app.models.models import User

from app.services.github_service import (
    clone_repository,
)

from app.services.analysis_service import (
    analyze_project,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/github",
    tags=["GitHub Analysis"],
)


# =========================================================
# REQUEST MODEL
# =========================================================

class GitHubAnalysisRequest(BaseModel):
    project_id: int
    github_url: str
    branch: str | None = None

    github_url: str = Field(
        ...,
        min_length=1,
        max_length=500,
    )


# =========================================================
# HELPERS
# =========================================================

def normalize_github_url(
    github_url: str,
) -> str:
    """
    Normalize a GitHub repository URL before saving it.

    Accepted examples:
        https://github.com/user/repository
        https://www.github.com/user/repository/
    """

    github_url = github_url.strip()

    parsed = urlparse(
        github_url
    )

    if (
        parsed.scheme.lower() != "https"
        or parsed.netloc.lower() not in {
            "github.com",
            "www.github.com",
        }
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid GitHub repository URL. "
                "Use a URL such as "
                "https://github.com/user/repository"
            ),
        )

    parts = [
        part
        for part in parsed.path.split("/")
        if part
    ]

    if len(parts) != 2:
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid GitHub repository URL. "
                "The URL must contain an owner "
                "and repository name."
            ),
        )

    owner, repository = parts

    if (
        not owner.strip()
        or not repository.strip()
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub repository URL.",
        )

    # Remove an optional .git suffix.
    repository = repository.removesuffix(
        ".git"
    )

    if not repository:
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub repository name.",
        )

    return (
        f"https://github.com/"
        f"{owner}/{repository}"
    )


def get_repository_name(
    github_url: str,
) -> str:
    """
    Extract repository name from a normalized
    GitHub URL.
    """

    path = urlparse(
        github_url
    ).path.strip("/")

    repository = path.split("/")[-1]

    return repository.removesuffix(
        ".git"
    )


def add_issue(
    db: Session,
    analysis_id: int,
    file_name: str,
    issue_data: dict,
    default_category: str,
    default_severity: str,
    default_message: str,
    default_recommendation: str | None = None,
):
    """
    Convert an analyzer issue dictionary into
    a database Issue record.
    """

    if not isinstance(
        issue_data,
        dict,
    ):
        return

    issue = Issue(
        analysis_id=analysis_id,

        file_path=file_name,

        line_number=issue_data.get(
            "line"
        ),

        severity=issue_data.get(
            "severity",
            default_severity,
        ),

        category=issue_data.get(
            "type",
            default_category,
        ),

        message=issue_data.get(
            "message",
            default_message,
        ),

        recommendation=issue_data.get(
            "recommendation",
            default_recommendation,
        ),
    )

    db.add(
        issue
    )


# =========================================================
# ANALYZE GITHUB REPOSITORY
# =========================================================
@router.get("/branches")
def get_github_branches(
    github_url: str,
):
    """
    Get public branches from a GitHub repository
    without cloning the repository.
    """

    branches = get_repository_branches(
        github_url
    )

    return {
        "success": True,
        "github_url": github_url,
        "branches": branches,
    }
@router.post("/analyze")
def analyze_github_repository(
    request: GitHubAnalysisRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    """
    Clone a public GitHub repository, analyze it
    with the existing static analyzers, save the
    complete result in the database, and return
    the saved analysis.

    No OpenAI/LLM call is made by this endpoint.
    """

    # =====================================================
    # 1. NORMALIZE + VALIDATE GITHUB URL
    # =====================================================

    github_url = normalize_github_url(
        request.github_url
    )

    # =====================================================
    # 2. VALIDATE PROJECT + OWNERSHIP
    # =====================================================

    project = db.get(
        Project,
        request.project_id,
    )

    if not project:

        raise HTTPException(
            status_code=404,
            detail=(
                f"Project with id "
                f"{request.project_id} not found."
            ),
        )

    # A user must never be able to analyze or overwrite
    # another user's project by guessing its ID.
    if project.user_id != current_user.id:

        raise HTTPException(
            status_code=403,
            detail=(
                "You do not have permission "
                "to analyze this project."
            ),
        )

    # =====================================================
    # 3. UPDATE PROJECT GITHUB INFORMATION
    # =====================================================

    project.github_url = github_url

    # Use repository name as the project language-independent
    # name only when the existing project name is empty.
    if not project.name.strip():

        project.name = get_repository_name(
            github_url
        )

    # =====================================================
    # 4. CLONE GITHUB REPOSITORY
    # =====================================================

    try:

        repository_id, repository_path = (
    clone_repository(
        request.github_url,
        request.branch,
    )
)

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to clone the GitHub "
                f"repository: {str(error)}"
            ),
        )

    # =====================================================
    # 5. ANALYZE REPOSITORY
    # =====================================================

    try:

        result = analyze_project(
            repository_path
        )

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Analysis failed: "
                f"{str(error)}"
            ),
        )

    # =====================================================
    # 6. NORMALIZE ANALYZER RESULT
    # =====================================================

    if not isinstance(
        result,
        dict,
    ):
        raise HTTPException(
            status_code=500,
            detail=(
                "The analysis service returned "
                "an invalid result."
            ),
        )

    project_info = result.get(
        "project",
        {},
    )

    if not isinstance(
        project_info,
        dict,
    ):
        project_info = {}

    languages = result.get(
        "languages",
        {},
    )

    if not isinstance(
        languages,
        dict,
    ):
        languages = {}

    frameworks = result.get(
        "frameworks",
        project_info.get(
            "frameworks",
            [],
        ),
    )

    if not isinstance(
        frameworks,
        list,
    ):
        frameworks = []

    project_type = result.get(
        "project_type",
        project_info.get(
            "project_type"
        ),
    )

    score = result.get(
        "score",
        0,
    )

    try:
        score = int(
            score or 0
        )
    except (
        TypeError,
        ValueError,
    ):
        score = 0

    # Keep score in the expected 0-100 range.
    score = max(
        0,
        min(
            100,
            score,
        ),
    )

    files_analyzed = result.get(
        "files_analyzed",
        0,
    )

    total_functions = result.get(
        "total_functions",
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

    # =====================================================
    # 7. CREATE DATABASE ANALYSIS
    # =====================================================

    analysis = Analysis(
        project_id=request.project_id,

        upload_id=repository_id,

        status="completed",

        score=score,

        project_type=project_type,

        languages=languages,

        frameworks=frameworks,

        files_analyzed=files_analyzed,

        total_functions=total_functions,

        complexity=complexity,

        security_issues=security_issues,

        completed_at=datetime.utcnow(),
    )

    db.add(
        analysis
    )

    try:

        db.flush()

        # =================================================
        # 8. SAVE FILE ISSUES
        # =================================================

        for file_result in result.get(
            "files",
            [],
        ):

            if not isinstance(
                file_result,
                dict,
            ):
                continue

            file_name = file_result.get(
                "relative_path",
                file_result.get(
                    "file",
                    "unknown",
                ),
            )

            # ---------------------------------------------
            # SECURITY ISSUES
            # ---------------------------------------------

            for security_issue in file_result.get(
                "security",
                [],
            ):

                add_issue(
                    db=db,
                    analysis_id=analysis.id,
                    file_name=file_name,
                    issue_data=security_issue,
                    default_category="security",
                    default_severity="medium",
                    default_message=(
                        "Security issue detected."
                    ),
                    default_recommendation=(
                        "Review this security issue "
                        "and apply an appropriate "
                        "secure fix."
                    ),
                )

            # ---------------------------------------------
            # COMMENT ISSUES
            # ---------------------------------------------

            for comment_issue in file_result.get(
                "comments",
                [],
            ):

                add_issue(
                    db=db,
                    analysis_id=analysis.id,
                    file_name=file_name,
                    issue_data=comment_issue,
                    default_category="comment",
                    default_severity="info",
                    default_message=(
                        "Comment issue detected."
                    ),
                )

            # ---------------------------------------------
            # GENERAL ISSUES
            # ---------------------------------------------

            for general_issue in file_result.get(
                "issues",
                [],
            ):

                if not isinstance(
                    general_issue,
                    dict,
                ):
                    continue

                issue_type = general_issue.get(
                    "type",
                    "issue",
                )

                # The analyzer may already expose these
                # in dedicated arrays. Avoid saving the same
                # finding twice.
                if issue_type in {
                    "security",
                    "comment",
                    "todo",
                    "fixme",
                    "hack",
                    "xxx",
                    "hardcoded_secret",
                    "dangerous_eval",
                    "dangerous_dynamic_execution",
                    "dynamic_sql",
                }:
                    continue

                add_issue(
                    db=db,
                    analysis_id=analysis.id,
                    file_name=file_name,
                    issue_data=general_issue,
                    default_category=issue_type,
                    default_severity="medium",
                    default_message="Issue detected.",
                )

        # ---------------------------------------------
        # SAVE PROJECT + ANALYSIS + ISSUES
        # ---------------------------------------------

        db.commit()

    except Exception as error:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save GitHub analysis "
                f"to the database: {str(error)}"
            ),
        )

    # =====================================================
    # 9. REFRESH DATABASE RECORD
    # =====================================================

    db.refresh(
        analysis
    )

    # =====================================================
    # 10. CALCULATE SAVED ISSUE COUNT
    # =====================================================

    saved_issue_count = (
        db.query(Issue)
        .filter(
            Issue.analysis_id
            == analysis.id
        )
        .count()
    )

    # =====================================================
    # 11. RETURN COMPLETE RESULT
    # =====================================================

    return {
        "success": True,

        "project_id": project.id,

        "analysis_id": analysis.id,

        "repository_id": repository_id,

        "upload_id": repository_id,

        "github_url": github_url,

        "project": project_info,

        "summary": {

            "score": score,

            "files_analyzed": files_analyzed,

            "languages": languages,

            "analyzed_languages": result.get(
                "analyzed_languages",
                {},
            ),

            "frameworks": frameworks,

            "project_type": project_type,

            "functions": total_functions,

            "complexity": complexity,

            "security_issues": security_issues,

            "total_issues": result.get(
                "total_issues",
                saved_issue_count,
            ),

            "saved_issues": saved_issue_count,
        },

        "files": result.get(
            "files",
            [],
        ),
    }