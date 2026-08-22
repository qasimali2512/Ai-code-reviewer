from __future__ import annotations

import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path
from typing import Any

from app.services.code_cleaner import (
    clean_file,
    LANGUAGE_EXTENSIONS,
)

from app.services.rule_engine import (
    analyze_rules,
    rule_summary,
)


# =========================================================
# IGNORED DIRECTORIES
# =========================================================

IGNORED_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "venv",
    ".venv",
    "env",
    "__pycache__",
    ".pytest_cache",
    ".ruff_cache",
    "dist",
    "build",
    "coverage",
    ".next",
    ".nuxt",
    "target",
    "vendor",
}


# =========================================================
# LIMITS
# =========================================================

MAX_FILES = 500

MAX_FILE_BYTES = (
    2 * 1024 * 1024
)


# =========================================================
# SAFE SOURCE FILE
# =========================================================

def _is_safe_file(
    path: Path,
) -> bool:
    """
    Check whether a file is safe to process.
    """

    try:

        return (
            path.is_file()
            and path.stat().st_size
            <= MAX_FILE_BYTES
        )

    except OSError:

        return False


# =========================================================
# ITERATE SOURCE FILES
# =========================================================

def iter_source_files(
    root: Path,
):
    """
    Find supported source files inside a project.
    """

    count = 0

    for path in root.rglob("*"):

        # -------------------------------------------------
        # Ignore directories
        # -------------------------------------------------

        if any(
            part in IGNORED_DIRS
            for part in path.parts
        ):
            continue

        # -------------------------------------------------
        # Ignore unsafe/large files
        # -------------------------------------------------

        if not _is_safe_file(path):
            continue

        # -------------------------------------------------
        # Only supported extensions
        # -------------------------------------------------

        if (
            path.suffix.lower()
            not in LANGUAGE_EXTENSIONS
        ):
            continue

        yield path

        count += 1

        if count >= MAX_FILES:
            break


# =========================================================
# WRITE CLEANED CODE
# =========================================================

def _write_cleaned_code(
    path: Path,
    code: str,
) -> tuple[bool, str | None]:
    """
    Write the cleaned code back to the actual project file.

    This is important for GitHub/ZIP downloads:
    the ZIP is created from the files on disk, not from
    the result dictionary returned by clean_file().
    """

    try:

        path.write_text(
            code,
            encoding="utf-8",
        )

        return True, None

    except OSError as exc:

        return (
            False,
            str(exc),
        )


# =========================================================
# RUN CLEANER ON ONE FILE
# =========================================================

def _run_cleaner(
    path: Path,
) -> dict[str, Any]:

    # =====================================================
    # READ ORIGINAL
    # =====================================================

    try:

        before = path.read_text(
            encoding="utf-8",
            errors="ignore",
        )

    except OSError as exc:

        return {
            "success": False,
            "message": str(exc),
            "file": path.name,
        }

    # =====================================================
    # DETECT ISSUES BEFORE CLEANING
    # =====================================================

    language = (
        LANGUAGE_EXTENSIONS.get(
            path.suffix.lower(),
            "Unknown",
        )
    )

    diagnostics = analyze_rules(
        before,
        language,
        path.name,
    )

    # =====================================================
    # RUN CLEANER
    # =====================================================

    try:

        result = clean_file(
            str(path),
            use_external=False,
        )

    except Exception as exc:

        return {
            "success": False,
            "message": (
                f"Cleaner failed: {exc}"
            ),
            "file": path.name,
            "issues": diagnostics,
        }

    # =====================================================
    # CLEANER SUCCESS
    # =====================================================

    if result.get("success"):

        after = result.get(
            "code",
            "",
        )

        # -------------------------------------------------
        # Determine whether code changed
        # -------------------------------------------------

        changed = (
            before != after
        )

        result["changed"] = changed

        result["before_size"] = len(
            before.encode("utf-8")
        )

        result["after_size"] = len(
            after.encode("utf-8")
        )

        result["issues"] = diagnostics

        # -------------------------------------------------
        # IMPORTANT:
        # Write cleaned code to disk.
        #
        # This guarantees that GitHub/ZIP downloads
        # contain the cleaned version.
        # -------------------------------------------------

        # -------------------------------------------------
        # ALWAYS persist the exact cleaner output.
        #
        # Some formatters write to disk themselves while
        # others return the cleaned source in memory.  The
        # download/archive layer reads the files from disk,
        # so relying on a formatter side-effect can result in
        # an archive containing the pre-cleaned source.
        # Writing the returned code here makes the disk copy
        # the single source of truth for every download.
        # -------------------------------------------------

        write_success, write_error = (
            _write_cleaned_code(
                path,
                after,
            )
        )

        if not write_success:

            result["success"] = False

            result["write_error"] = (
                write_error
            )

            result["message"] = (
                "Code was cleaned in memory "
                "but could not be written "
                "back to the project file."
            )

            return result

        # -------------------------------------------------
        # Verify the on-disk content immediately.
        # -------------------------------------------------

        try:
            saved_after = path.read_text(
                encoding="utf-8",
                errors="strict",
            )
        except OSError as exc:
            result["success"] = False
            result["write_error"] = str(exc)
            result["message"] = (
                "Cleaned code was written but could not "
                "be verified on disk."
            )
            return result

        if saved_after != after:
            result["success"] = False
            result["write_error"] = (
                "The saved file does not match the cleaned output."
            )
            result["message"] = (
                "Cleaned code was generated but the saved "
                "project file could not be verified."
            )
            return result

        # -------------------------------------------------
        # Relative path is corrected later by
        # clean_project()
        # -------------------------------------------------

        result["relative_path"] = (
            path.name
        )

        return result

    # =====================================================
    # CLEANER FAILED
    # =====================================================

    result["issues"] = diagnostics

    result["relative_path"] = (
        path.name
    )

    return result


# =========================================================
# CLEAN COMPLETE PROJECT
# =========================================================

def clean_project(
    root: Path,
) -> dict[str, Any]:
    """
    Clean every supported source file in a project.

    The actual files on disk are modified so that
    zip_directory() packages the cleaned versions.
    """

    root = root.resolve()

    files = []

    all_issues = []

    changed = 0

    failed = 0

    # =====================================================
    # PROCESS SOURCE FILES
    # =====================================================

    for path in iter_source_files(
        root
    ):

        result = _run_cleaner(
            path
        )

        # -------------------------------------------------
        # Correct relative path
        # -------------------------------------------------

        relative_path = str(
            path.relative_to(
                root
            )
        ).replace(
            "\\",
            "/",
        )

        result["relative_path"] = (
            relative_path
        )

        # -------------------------------------------------
        # Add file path to every issue
        # -------------------------------------------------

        for issue in result.get(
            "issues",
            [],
        ):

            issue["file"] = (
                relative_path
            )

        # -------------------------------------------------
        # Collect issues
        # -------------------------------------------------

        all_issues.extend(
            result.get(
                "issues",
                [],
            )
        )

        # -------------------------------------------------
        # Store file result
        # -------------------------------------------------

        files.append(
            result
        )

        # -------------------------------------------------
        # Statistics
        # -------------------------------------------------

        if result.get(
            "changed"
        ):
            changed += 1

        if not result.get(
            "success"
        ):
            failed += 1

    # =====================================================
    # FINAL RESULT
    # =====================================================

    return {
        "success": True,

        "files": files,

        "files_analyzed": len(
            files
        ),

        "files_changed": changed,

        "files_failed": failed,

        "issues": all_issues,

        "rules": rule_summary(
            all_issues
        ),
    }


# =========================================================
# ZIP CLEANED PROJECT
# =========================================================

def zip_directory(
    root: Path,
    output_zip: Path,
) -> None:
    """
    Create a ZIP from the CURRENT files on disk.

    Because clean_project() writes the cleaned code
    back to disk first, this ZIP contains the cleaned
    versions.
    """

    root = root.resolve()

    output_zip = (
        output_zip.resolve()
    )

    # =====================================================
    # CREATE ZIP
    # =====================================================

    with zipfile.ZipFile(
        output_zip,
        "w",
        zipfile.ZIP_DEFLATED,
    ) as archive:

        for path in root.rglob("*"):

            # -------------------------------------------------
            # Only files
            # -------------------------------------------------

            if not path.is_file():
                continue

            # -------------------------------------------------
            # Never put output ZIP inside itself
            # -------------------------------------------------

            if path.resolve() == output_zip:
                continue

            # -------------------------------------------------
            # Ignore Git metadata
            # -------------------------------------------------

            if any(
                part in IGNORED_DIRS
                for part in path.parts
            ):
                continue

            # -------------------------------------------------
            # Relative archive path
            # -------------------------------------------------

            relative_path = (
                path.relative_to(
                    root
                )
            )

            archive.write(
                path,
                relative_path,
            )