from __future__ import annotations

import tempfile
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.services.code_cleaner import (
    LANGUAGE_EXTENSIONS,
    clean_file,
)

from app.services.rule_engine import (
    analyze_rules,
    rule_summary,
)


LANGUAGE_TO_SUFFIX = {
    "python": ".py",
    "javascript": ".js",
    "typescript": ".ts",
    "html": ".html",
    "css": ".css",
    "json": ".json",
    "yaml": ".yaml",
    "markdown": ".md",
}


def clean_text(
    code: str,
    language: str,
) -> dict[str, Any]:

    if not code.strip():

        raise HTTPException(
            status_code=400,
            detail="Please enter some code to clean.",
        )

    key = (
        language or ""
    ).strip().lower()

    suffix = LANGUAGE_TO_SUFFIX.get(
        key
    )

    if not suffix:

        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported language "
                "for text cleaning."
            ),
        )

    detected_language = (
        LANGUAGE_EXTENSIONS[suffix]
    )

    with tempfile.TemporaryDirectory(
        prefix="codelens-clean-text-"
    ) as temp_dir:

        path = (
            Path(temp_dir)
            / f"pasted{suffix}"
        )

        path.write_text(
            code,
            encoding="utf-8",
        )

        # Analyze ORIGINAL code first.
        diagnostics = analyze_rules(
            code,
            detected_language,
            path.name,
        )

        # Then actually clean it.
        result = clean_file(
            str(path)
        )

        if not result.get(
            "success"
        ):

            raise HTTPException(
                status_code=400,
                detail=result.get(
                    "message",
                    "Unable to clean code.",
                ),
            )

        cleaned = result.get(
            "code",
            "",
        )

        applied = result.get(
            "rules_applied",
            [],
        )

        return {
            "success": True,
            "source": "text",
            "language": detected_language,
            "filename": path.name,
            "original_code": code,
            "cleaned_code": cleaned,
            "changed": (
                code != cleaned
            ),
            "formatter": result.get(
                "formatter"
            ),
            "issues": diagnostics,
            "rules": rule_summary(
                diagnostics,
                applied,
            ),
            "output": result,
        }