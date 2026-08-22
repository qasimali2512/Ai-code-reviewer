"""
ONE-TIME CLEANUP SCRIPT

Removes false-positive security issues that were already saved to
the database BEFORE the scanner was fixed to ignore comments and
docstrings (see app/analyzer/security.py -> _mask_comments_and_strings).

Examples of what this cleans up:
  - "Dynamic code execution detected" on the scanner's OWN regex
    definition (which contains the literal text "exec(").
  - "subprocess call with shell=True detected" on a comment/docstring
    that was only TALKING ABOUT shell=True, not using it.

HOW IT WORKS (safe, re-verified — never a blind delete):
  1. Finds every saved Issue row in categories that are prone to this
     text-matching false positive.
  2. Re-reads the REAL file from disk for that issue.
  3. Re-runs the FIXED scanner against it.
  4. Only deletes the issue if the fixed scanner no longer flags that
     exact line + category — i.e. it was proven to be a false
     positive. Real issues are left untouched.

USAGE (run from the backend/ folder, with your venv active):

    python -m app.scripts.cleanup_false_positive_issues

    (dry run first, to see what WOULD be removed, without touching
    the database)

    python -m app.scripts.cleanup_false_positive_issues --dry-run
"""

import sys
import argparse

from app.database import SessionLocal

from app.models.models import (
    Issue,
    Analysis,
)

from app.analyzer.security import (
    scan_python_security,
)

from app.services.review_applier import (
    get_safe_project_path,
)


# =========================================================
# CATEGORIES THAT CAN BE TEXT-MATCH FALSE POSITIVES
#
# (all of Python security.py's regex-based checks — any of
# these can be triggered by a comment, docstring, or by the
# scanner analyzing its own pattern definitions)
# =========================================================

CHECKED_CATEGORIES = {
    "dangerous_dynamic_execution",
    "shell_injection_risk",
    "unsafe_deserialization",
    "unsafe_yaml_load",
    "command_execution",
}


def cleanup(dry_run: bool = False) -> None:

    db = SessionLocal()

    checked = 0
    removed = 0
    kept = 0
    skipped_no_file = 0

    try:

        candidate_issues = (
            db.query(Issue)
            .filter(
                Issue.category.in_(
                    CHECKED_CATEGORIES
                )
            )
            .all()
        )

        print(
            f"Found {len(candidate_issues)} saved issue(s) "
            f"in categories that can be false positives.\n"
        )

        for issue in candidate_issues:

            checked += 1

            if not issue.file_path.lower().endswith(".py"):
                # Only the Python scanner was fixed with
                # comment/docstring masking so far.
                kept += 1
                continue

            analysis = db.get(
                Analysis,
                issue.analysis_id,
            )

            if not analysis or not analysis.upload_id:
                skipped_no_file += 1
                continue

            path_result = get_safe_project_path(
                upload_id=analysis.upload_id,
                relative_path=issue.file_path,
            )

            if not path_result.get("success"):
                # Source file no longer available on disk
                # (old/deleted upload) — leave the record as
                # historical data, don't guess.
                skipped_no_file += 1
                continue

            try:
                source = path_result["path"].read_text(
                    encoding="utf-8",
                    errors="ignore",
                )
            except Exception:
                skipped_no_file += 1
                continue

            fresh_issues = scan_python_security(
                source,
                "Python",
            )

            still_real = any(
                fi.get("line") == issue.line_number
                and fi.get("type") == issue.category
                for fi in fresh_issues
            )

            if still_real:

                kept += 1
                continue

            # -------------------------------------------------
            # Proven false positive — the fixed scanner no
            # longer flags this exact line/category.
            # -------------------------------------------------

            removed += 1

            print(
                f"  [FALSE POSITIVE] Analysis #{issue.analysis_id} "
                f"— {issue.file_path}:{issue.line_number} "
                f"({issue.category})"
            )

            if not dry_run:
                db.delete(issue)

        if not dry_run:
            db.commit()

        print(
            f"\nChecked: {checked}  |  "
            f"Removed: {removed}  |  "
            f"Kept (real): {kept}  |  "
            f"Skipped (no file): {skipped_no_file}"
        )

        if dry_run:
            print(
                "\nDRY RUN — nothing was deleted. "
                "Re-run without --dry-run to apply."
            )

    finally:

        db.close()


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--dry-run",
        action="store_true",
        help=(
            "Show what would be removed without "
            "actually deleting anything."
        ),
    )

    args = parser.parse_args()

    cleanup(
        dry_run=args.dry_run
    )