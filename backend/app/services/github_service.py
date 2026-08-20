from pathlib import Path
import re
import shutil
import subprocess
import uuid
from typing import List, Optional, Tuple
from urllib.parse import urlparse

from fastapi import HTTPException


# =========================================================
# GITHUB URL VALIDATION
# =========================================================

GITHUB_URL_PATTERN = re.compile(
    r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$"
)


def normalize_github_url(github_url: str) -> str:
    """
    Validate and normalize a public GitHub repository URL.

    Supported examples:
        https://github.com/user/repository
        https://github.com/user/repository.git
        https://www.github.com/user/repository
    """

    if not isinstance(github_url, str):
        raise HTTPException(
            status_code=400,
            detail="GitHub repository URL must be a string.",
        )

    github_url = github_url.strip()

    if not github_url:
        raise HTTPException(
            status_code=400,
            detail="GitHub repository URL is required.",
        )

    parsed = urlparse(github_url)

    # Only HTTPS GitHub URLs are accepted.
    if parsed.scheme.lower() != "https":
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid GitHub repository URL. "
                "Use an HTTPS URL such as "
                "https://github.com/user/repository"
            ),
        )

    hostname = (parsed.hostname or "").lower()

    if hostname not in {"github.com", "www.github.com"}:
        raise HTTPException(
            status_code=400,
            detail=(
                "Only github.com repository URLs are supported."
            ),
        )

    # Query strings and fragments are not valid repository URLs.
    if parsed.query or parsed.fragment:
        raise HTTPException(
            status_code=400,
            detail=(
                "GitHub repository URL must not contain "
                "query parameters or fragments."
            ),
        )

    path = parsed.path.strip("/")

    # Accept .git URLs but normalize them before cloning.
    if path.lower().endswith(".git"):
        path = path[:-4].rstrip("/")

    if not GITHUB_URL_PATTERN.fullmatch(path):
        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid GitHub repository URL. "
                "Example: https://github.com/user/repository"
            ),
        )

    owner, repository = path.split("/", 1)

    # Reject special/invalid path values.
    if owner in {".", ".."} or repository in {".", ".."}:
        raise HTTPException(
            status_code=400,
            detail="Invalid GitHub repository URL.",
        )

    return f"https://github.com/{owner}/{repository}.git"


# =========================================================
# REPOSITORY DIRECTORY
# =========================================================

# Keep repositories in the backend working directory instead
# of depending on whichever directory starts Uvicorn.
BASE_DIR = Path(__file__).resolve().parents[2]

REPOSITORY_DIR = BASE_DIR / "uploads" / "github"

REPOSITORY_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# =========================================================
# RUN GIT COMMAND
# =========================================================

def _run_git(
    args: List[str],
    timeout: int = 120,
) -> subprocess.CompletedProcess:
    """
    Run a Git command safely without shell=True.
    """

    try:
        return subprocess.run(
            args,
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail=(
                "Git is not installed or is not available "
                "in PATH."
            ),
        )

    except subprocess.TimeoutExpired:
        raise HTTPException(
            status_code=408,
            detail="Git operation timed out.",
        )


# =========================================================
# GET REPOSITORY BRANCHES
# =========================================================

def get_repository_branches(
    github_url: str,
) -> List[str]:
    """
    Return public branches from a GitHub repository.

    This uses `git ls-remote`, so the repository does not need
    to be cloned just to populate the branch selector.
    """

    normalized_url = normalize_github_url(github_url)

    result = _run_git(
        [
            "git",
            "ls-remote",
            "--heads",
            normalized_url,
        ],
        timeout=30,
    )

    if result.returncode != 0:
        error_message = (
            result.stderr.strip()
            or result.stdout.strip()
            or "Unable to read GitHub branches."
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "Could not load GitHub repository branches: "
                f"{error_message}"
            ),
        )

    branches: List[str] = []

    for line in result.stdout.splitlines():
        parts = line.split("\t", 1)

        if len(parts) != 2:
            continue

        ref = parts[1].strip()

        if not ref.startswith("refs/heads/"):
            continue

        branch = ref[len("refs/heads/"):]

        if branch:
            branches.append(branch)

    # Keep the result predictable for the frontend.
    branches = sorted(
        set(branches),
        key=lambda value: (
            value.lower() != "main",
            value.lower() != "master",
            value.lower(),
        ),
    )

    if not branches:
        raise HTTPException(
            status_code=400,
            detail=(
                "No public branches were found in this "
                "GitHub repository."
            ),
        )

    return branches


# =========================================================
# CLONE REPOSITORY
# =========================================================

def clone_repository(
    github_url: str,
    branch: Optional[str] = None,
) -> Tuple[str, str]:
    """
    Clone a public GitHub repository.

    Parameters:
        github_url:
            Public GitHub repository URL.

        branch:
            Optional branch name. If omitted, GitHub's default
            branch is cloned.

    Returns:
        (
            repository_id,
            local_repository_path,
        )
    """

    normalized_url = normalize_github_url(
        github_url
    )

    # =====================================================
    # VALIDATE BRANCH
    # =====================================================

    if branch is not None:
        branch = branch.strip()

        if not branch:
            branch = None

        # Do not allow a branch value containing control chars.
        if branch and any(
            ord(character) < 32
            for character in branch
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid GitHub branch name.",
            )

    # =====================================================
    # CREATE UNIQUE REPOSITORY ID
    # =====================================================

    repository_id = str(
        uuid.uuid4()
    )

    repository_path = (
        REPOSITORY_DIR / repository_id
    )

    # =====================================================
    # BUILD GIT COMMAND
    # =====================================================

    git_command = [
        "git",
        "clone",
        "--depth",
        "1",
    ]

    if branch:
        git_command.extend(
            [
                "--branch",
                branch,
            ]
        )

    git_command.extend(
        [
            normalized_url,
            str(repository_path),
        ]
    )

    # =====================================================
    # CLONE REPOSITORY
    # =====================================================

    try:
        result = subprocess.run(
            git_command,
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )

    except FileNotFoundError:
        raise HTTPException(
            status_code=500,
            detail=(
                "Git is not installed or is not available "
                "in PATH."
            ),
        )

    except subprocess.TimeoutExpired:
        if repository_path.exists():
            shutil.rmtree(
                repository_path,
                ignore_errors=True,
            )

        raise HTTPException(
            status_code=408,
            detail=(
                "GitHub repository clone timed out."
            ),
        )

    # =====================================================
    # GIT ERROR
    # =====================================================

    if result.returncode != 0:
        if repository_path.exists():
            shutil.rmtree(
                repository_path,
                ignore_errors=True,
            )

        error_message = (
            result.stderr.strip()
            or result.stdout.strip()
            or "Unknown Git error."
        )

        # Give a cleaner message for a branch that does not exist.
        if branch and (
            "Remote branch" in error_message
            or "couldn't find remote ref" in error_message
            or "does not exist" in error_message
        ):
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Branch '{branch}' was not found "
                    "in the GitHub repository."
                ),
            )

        raise HTTPException(
            status_code=400,
            detail=(
                "Could not clone GitHub repository: "
                f"{error_message}"
            ),
        )

    # =====================================================
    # VERIFY CLONE
    # =====================================================

    if not repository_path.exists():
        raise HTTPException(
            status_code=500,
            detail=(
                "Git clone completed but repository "
                "directory was not found."
            ),
        )

    if not repository_path.is_dir():
        raise HTTPException(
            status_code=500,
            detail=(
                "Cloned repository path is invalid."
            ),
        )

    # =====================================================
    # RETURN
    # =====================================================

    return (
        repository_id,
        str(repository_path),
    )


# =========================================================
# CLEANUP REPOSITORY
# =========================================================

def cleanup_repository(
    repository_id: str,
) -> None:
    """
    Delete a cloned repository after analysis.

    This is optional. Keep the repository when the application
    needs the files for later report/details screens.
    """

    if not repository_id:
        return

    # UUID validation prevents deleting an arbitrary path.
    try:
        uuid.UUID(repository_id)
    except ValueError:
        return

    repository_path = (
        REPOSITORY_DIR / repository_id
    )

    if repository_path.exists():
        shutil.rmtree(
            repository_path,
            ignore_errors=True,
        )