from __future__ import annotations

import re
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.services.project_cleaner import (
    clean_project,
    zip_directory,
)


# =========================================================
# GITHUB URL VALIDATION
# =========================================================

GITHUB_PATTERN = re.compile(
    r"^https://(?:www\.)?github\.com/"
    r"[^/\s]+/"
    r"[^/\s]+"
    r"(?:/)?$",
    re.IGNORECASE,
)


# =========================================================
# NORMALIZE GITHUB URL
# =========================================================

def normalize_github_url(
    url: str,
) -> str:

    url = (url or "").strip()

    url = url.rstrip("/")

    if url.lower().endswith(".git"):
        url = url[:-4]

    if not GITHUB_PATTERN.fullmatch(url):

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid GitHub repository URL. "
                "Use: "
                "https://github.com/user/repository"
            ),
        )

    return url + ".git"


# =========================================================
# GET GITHUB DEFAULT BRANCH
# =========================================================

def get_default_branch(
    github_url: str,
) -> str | None:
    """
    Detect the GitHub repository default branch.

    Example git output:

        ref: refs/heads/master    HEAD
        abc123...                  HEAD

    Returns:

        master
    """

    command = [
        "git",
        "ls-remote",
        "--symref",
        github_url,
        "HEAD",
    ]

    try:

        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )

    except FileNotFoundError:

        return None

    except subprocess.TimeoutExpired:

        return None

    if result.returncode != 0:
        return None

    # -----------------------------------------------------
    # Parse:
    #
    # ref: refs/heads/master    HEAD
    #
    # We only want:
    #
    # master
    # -----------------------------------------------------

    for line in result.stdout.splitlines():

        line = line.strip()

        if line.startswith(
            "ref: refs/heads/"
        ):

            branch_part = line[
                len("ref: refs/heads/"):
            ]

            # Remove everything after whitespace.
            # This changes:
            #
            # master HEAD
            #
            # into:
            #
            # master
            #
            branch = branch_part.split(
                whitespace=True
            )[0] if False else branch_part.split()[0]

            if branch:
                return branch

    return None

# =========================================================
# CLONE REPOSITORY
# =========================================================

def clone_repository(
    github_url: str,
    repo_dir: Path,
    branch: str | None = None,
) -> str:
    """
    Clone repository.

    If a branch is supplied and does not exist,
    automatically falls back to GitHub's default branch.

    Returns the actual branch used.
    """

    # -----------------------------------------------------
    # Determine default branch
    # -----------------------------------------------------

    default_branch = get_default_branch(
        github_url
    )

    # -----------------------------------------------------
    # Select requested branch
    # -----------------------------------------------------

    requested_branch = (
        branch.strip()
        if branch and branch.strip()
        else None
    )

    # -----------------------------------------------------
    # If requested branch is same as known
    # default branch, use it.
    # -----------------------------------------------------

    branch_to_use = requested_branch

    if (
        branch_to_use
        and default_branch
        and branch_to_use == default_branch
    ):
        branch_to_use = default_branch

    # -----------------------------------------------------
    # Build clone command
    # -----------------------------------------------------

    command = [
        "git",
        "clone",
        "--depth",
        "1",
    ]

    if branch_to_use:

        command.extend(
            [
                "--branch",
                branch_to_use,
            ]
        )

    command.extend(
        [
            github_url,
            str(repo_dir),
        ]
    )

    # -----------------------------------------------------
    # First clone attempt
    # -----------------------------------------------------

    try:

        result = subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=120,
            check=False,
        )

    except FileNotFoundError:

        raise HTTPException(
            status_code=500,
            detail=(
                "Git is not installed "
                "or is not available in PATH."
            ),
        )

    except subprocess.TimeoutExpired:

        raise HTTPException(
            status_code=408,
            detail=(
                "GitHub repository clone "
                "timed out."
            ),
        )

    # -----------------------------------------------------
    # Successful clone
    # -----------------------------------------------------

    if result.returncode == 0:

        return (
            branch_to_use
            or default_branch
            or "default"
        )

    # -----------------------------------------------------
    # Branch doesn't exist
    #
    # Example:
    # fatal: Remote branch main not found
    # -----------------------------------------------------

    branch_error = (
        result.stderr.lower()
    )

    remote_branch_missing = (
        "remote branch" in branch_error
        and "not found" in branch_error
    )

    # -----------------------------------------------------
    # Remove failed clone before retry
    # -----------------------------------------------------

    if repo_dir.exists():

        shutil.rmtree(
            repo_dir,
            ignore_errors=True,
        )

    # -----------------------------------------------------
    # Retry using detected default branch
    # -----------------------------------------------------

    if (
        remote_branch_missing
        and default_branch
        and default_branch != branch_to_use
    ):

        retry_command = [
            "git",
            "clone",
            "--depth",
            "1",
            "--branch",
            default_branch,
            github_url,
            str(repo_dir),
        ]

        try:

            retry_result = subprocess.run(
                retry_command,
                capture_output=True,
                text=True,
                timeout=120,
                check=False,
            )

        except subprocess.TimeoutExpired:

            raise HTTPException(
                status_code=408,
                detail=(
                    "GitHub repository clone "
                    "timed out."
                ),
            )

        if retry_result.returncode == 0:

            return default_branch

        retry_error = (
            retry_result.stderr.strip()
            or retry_result.stdout.strip()
            or "Unable to clone repository."
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "Could not clone GitHub repository "
                f"using default branch "
                f"'{default_branch}': "
                f"{retry_error}"
            ),
        )

    # -----------------------------------------------------
    # No fallback possible
    # -----------------------------------------------------

    error = (
        result.stderr.strip()
        or result.stdout.strip()
        or "Unable to clone repository."
    )

    raise HTTPException(
        status_code=400,
        detail=(
            "Could not clone GitHub repository: "
            f"{error}"
        ),
    )


# =========================================================
# CLEAN GITHUB REPOSITORY
# =========================================================

def clean_github_repository(
    url: str,
    branch: str | None = None,
) -> tuple[
    dict[str, Any],
    Path,
]:

    normalized = normalize_github_url(
        url
    )

    temp_dir = Path(
        tempfile.mkdtemp(
            prefix="codelens-clean-github-"
        )
    )

    repo_dir = (
        temp_dir / "repository"
    )

    output_zip = (
        temp_dir
        / "cleaned-project.zip"
    )

    try:

        # -------------------------------------------------
        # Clone
        # -------------------------------------------------

        actual_branch = clone_repository(
            normalized,
            repo_dir,
            branch,
        )

        # -------------------------------------------------
        # Verify repository
        # -------------------------------------------------

        if not repo_dir.exists():

            raise HTTPException(
                status_code=500,
                detail=(
                    "Git clone completed but "
                    "repository directory "
                    "was not found."
                ),
            )

        # -------------------------------------------------
        # Remove Git metadata
        # -------------------------------------------------

        git_dir = repo_dir / ".git"

        if git_dir.exists():

            shutil.rmtree(
                git_dir,
                ignore_errors=True,
            )

        # -------------------------------------------------
        # Clean project
        # -------------------------------------------------

        result_data = clean_project(
            repo_dir
        )

        # -------------------------------------------------
        # Create ZIP
        # -------------------------------------------------

        zip_directory(
            repo_dir,
            output_zip,
        )

        # -------------------------------------------------
        # Verify ZIP
        # -------------------------------------------------

        if not output_zip.exists():

            raise HTTPException(
                status_code=500,
                detail=(
                    "Cleaned ZIP was not created."
                ),
            )

        # -------------------------------------------------
        # Add metadata
        # -------------------------------------------------

        result_data.update(
            {
                "source": "github",
                "github_url": url,
                "branch": actual_branch,
            }
        )

        return (
            result_data,
            temp_dir,
        )

    except HTTPException:

        shutil.rmtree(
            temp_dir,
            ignore_errors=True,
        )

        raise

    except Exception as exc:

        print(
            "GITHUB CLEANER ERROR:",
            repr(exc),
        )

        shutil.rmtree(
            temp_dir,
            ignore_errors=True,
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "GitHub cleaning failed: "
                f"{str(exc)}"
            ),
        )