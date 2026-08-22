"""
AI fixer for STATIC (rule-engine) issues.

This is intentionally SEPARATE from app/services/ai_reviewer.py:

- ai_reviewer.py powers the "AI Review" page — it reviews a
  whole file from scratch and finds ITS OWN issues.

- This module powers the "Solve with AI" / "Fix All with AI"
  actions on the static "Issues" page — it takes an issue the
  RULE ENGINE already found (security.py / comments.py /
  complexity.py etc.) and asks the AI to generate a minimal,
  targeted fix for exactly that one problem, nothing else.
"""

import json
import os

from dotenv import load_dotenv
from openai import OpenAI


# =========================================================
# ENVIRONMENT
# =========================================================

load_dotenv()

API_KEY = os.getenv(
    "OPENAI_API_KEY"
)

if not API_KEY:

    raise RuntimeError(
        "OPENAI_API_KEY is not configured. "
        "Add it to your .env file."
    )


client = OpenAI(
    api_key=API_KEY
)


MODEL_NAME = "gpt-4o-mini"


# =========================================================
# SYSTEM PROMPT
# =========================================================

SYSTEM_PROMPT = """
You are an expert software engineer fixing ONE specific,
already-identified issue in a source file. A separate rule
engine already found this issue — you are NOT reviewing the
file from scratch, and you must NOT report or fix any other
problem you happen to notice.

You are given a window of the REAL source code around the
line where the issue was detected, plus a description of the
issue.

Rules:

- Produce the SMALLEST possible fix that resolves exactly
  this one issue.
- current_code MUST be copied VERBATIM from the given source
  window — same indentation, same characters, same line
  breaks. It must be an exact substring of what you were
  given. Never reformat or retype it.
- suggested_code is the corrected replacement for that exact
  span.
- If the correct fix is to DELETE the problematic code
  entirely (for example: removing a stray TODO comment,
  dead code, or an unused import/variable), set
  suggested_code to an EMPTY STRING "". This is a valid,
  COMPLETE fix — not a failure. Do not pad it with a comment
  or placeholder just to avoid an empty string.
- Preserve existing behavior; do not refactor unrelated code,
  rename unrelated variables, or reformat untouched lines.
- suggested_code must be valid code for the given language
  (or an empty string, per the deletion rule above).
- If you cannot confidently and safely fix this issue at all,
  set current_code to an EMPTY STRING "" and explain why in
  "explanation". Only use this when you are NOT proposing any
  change — never leave current_code empty for a real deletion
  fix, since current_code must still contain the exact code
  being removed.

Return ONLY valid JSON in this exact shape:

{
    "current_code": "...",
    "suggested_code": "...",
    "explanation": "..."
}
"""


# =========================================================
# USER PROMPT
# =========================================================

def build_user_prompt(
    context_code: str,
    language: str,
    file_path: str,
    issue: dict,
) -> str:

    return f"""
File: {file_path or "unknown"}
Language: {language or "unknown"}

ISSUE ALREADY DETECTED BY THE RULE ENGINE:
- Reported line: {issue.get("line_number")}
- Category: {issue.get("category") or "general"}
- Severity: {issue.get("severity") or "medium"}
- Problem: {issue.get("message") or "N/A"}
- Suggested direction: {issue.get("recommendation") or "N/A"}

SOURCE CODE WINDOW (around the reported line):
--------------------
{context_code}
--------------------

Fix exactly this one issue. Return ONLY the JSON object
described in the system prompt.
"""


# =========================================================
# BUILD A CONTEXT WINDOW AROUND THE REPORTED LINE
# =========================================================

def _context_window(
    full_source: str,
    line_number: int | None,
    radius: int = 16,
) -> str:

    lines = full_source.splitlines()

    if not lines:
        return full_source

    center = (line_number or 1) - 1
    center = max(0, min(center, len(lines) - 1))

    start = max(0, center - radius)
    end = min(len(lines), center + radius + 1)

    return "\n".join(lines[start:end])


# =========================================================
# GENERATE FIX FOR ONE STATIC ISSUE
# =========================================================

def generate_fix_for_static_issue(
    full_source: str,
    language: str,
    file_path: str,
    issue: dict,
) -> dict:
    """
    Ask the AI for a targeted fix for ONE static issue.

    Returns:
        {"success": True, "current_code": ..., "suggested_code": ..., "explanation": ...}
        or
        {"success": False, "message": "..."}
    """

    if not full_source or not full_source.strip():

        return {
            "success": False,
            "message": "File is empty.",
        }

    context_code = _context_window(
        full_source=full_source,
        line_number=issue.get("line_number"),
    )

    prompt = build_user_prompt(
        context_code=context_code,
        language=language,
        file_path=file_path,
        issue=issue,
    )

    try:

        response = client.chat.completions.create(
            model=MODEL_NAME,

            temperature=0,

            response_format={
                "type": "json_object"
            },

            messages=[
                {
                    "role": "system",
                    "content": SYSTEM_PROMPT,
                },
                {
                    "role": "user",
                    "content": prompt,
                },
            ],
        )

    except Exception as error:

        return {
            "success": False,
            "message": f"OpenAI request failed: {str(error)}",
        }

    try:
        content = response.choices[0].message.content
    except (AttributeError, IndexError, TypeError):

        return {
            "success": False,
            "message": "Invalid response received from OpenAI.",
        }

    if not content:

        return {
            "success": False,
            "message": "AI returned an empty response.",
        }

    try:
        result = json.loads(content)
    except json.JSONDecodeError:

        return {
            "success": False,
            "message": "AI returned invalid JSON.",
        }

    if not isinstance(result, dict):
        result = {}

    current_code = str(
        result.get("current_code", "")
    ).strip()

    # NOTE: suggested_code is intentionally NOT stripped down
    # to "must be non-empty" — an empty suggested_code is a
    # legitimate, valid answer meaning "delete current_code
    # entirely". Only current_code being empty means the AI
    # couldn't produce a confident fix.
    suggested_code = str(
        result.get("suggested_code", "")
    ).strip()

    explanation = str(
        result.get("explanation", "")
    )

    if not current_code:

        return {
            "success": False,
            "message": (
                explanation
                or "AI could not generate a confident fix "
                   "for this issue."
            ),
        }

    return {
        "success": True,
        "current_code": current_code,
        "suggested_code": suggested_code,
        "explanation": explanation,
    }