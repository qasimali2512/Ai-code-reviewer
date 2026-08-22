"""
AI-powered COMPLEXITY reducer.

This is intentionally SEPARATE from:
  - ai_reviewer.py          (AI Review page — finds its own issues)
  - static_issue_fixer.py   (fixes ONE already-detected static issue)

This module's only job: given a whole source file that the rule
engine (analyzer/complexity.py) scored as complex, ask the AI to
restructure it so it is LESS complex, while behaving 100% the
same — same inputs produce same outputs, same function names,
same public API, nothing removed or renamed that other files
might import.

WHY THIS DOES NOT USE JSON OUTPUT
----------------------------------
An earlier version asked the model to return the ENTIRE file
JSON-encoded as a string value (`{"refactored_code": "..."}`).
For real files this is fragile and wasteful:

  - Every quote, backslash, and newline in the source has to be
    escaped, which burns extra output tokens on pure formatting
    (working against "use fewer tokens").
  - Large files sometimes got cut off mid-escape, producing
    "unterminated triple-quoted string" / "invalid JSON" errors
    — the model ran out of room WHILE escaping, not while
    writing code.

Instead, this version asks for a plain, delimited text response
(the raw file between two marker lines) with NO escaping needed
at all — cheaper, and immune to that whole failure class.

Safety is layered on top of the AI's output by the caller
(routes/complexity_fix.py):
  - the returned code must still be syntactically valid
  - the recalculated complexity must have actually gone DOWN
  - only then is the real file overwritten

If either check fails, the original file is left untouched.
"""

import os
import re

from dotenv import load_dotenv
from openai import OpenAI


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

# Generous headroom so a full file is never cut off mid-way.
# gpt-4o-mini's context window comfortably supports this.
MAX_OUTPUT_TOKENS = 8000

CODE_START_MARKER = "===BEGIN_REFACTORED_CODE==="
CODE_END_MARKER = "===END_REFACTORED_CODE==="
NO_CHANGE_MARKER = "===NO_SAFE_CHANGE==="


SYSTEM_PROMPT = f"""
You are an expert software engineer performing a BEHAVIOR-
PRESERVING refactor to reduce cyclomatic complexity.

You will be given one full source file that a static analyzer
flagged as complex.

Your ONLY goal: restructure the code so it is measurably less
complex, WITHOUT changing what it does.

Allowed techniques:
- Extract long functions into smaller private helper functions.
- Replace long if/elif chains that check the same variable
  against constants with a dictionary lookup, WHEN doing so is
  100% behavior-equivalent.
- Replace deep nesting with early returns / guard clauses.
- Remove duplicated logic by factoring it into a helper.
- Simplify boolean expressions that are logically redundant.

Hard rules:
- Do NOT change the file's public API: keep every existing
  top-level function/class name, its parameters, and its return
  behavior exactly the same, so other files that import from
  this one keep working.
- Do NOT change behavior in any observable way — same inputs
  must produce the same outputs, the same exceptions, the same
  side effects, in the same order.
- Do NOT remove error handling, logging, or comments that
  explain WHY something is done a certain way.
- Do NOT add new dependencies.
- Your restructuring must ACTUALLY lower the number of branches
  (if/elif/for/while/try/except/and/or) — cosmetic-only changes
  (renaming, reformatting, comments) do not count and will be
  rejected, so don't bother making only cosmetic changes.
- If you cannot confidently reduce complexity without risking a
  behavior change, make NO change at all — never guess.

OUTPUT FORMAT — read carefully, this is NOT JSON:

If you found a safe improvement, reply with EXACTLY this shape
(the code between the markers is raw source — do not escape or
quote anything in it):

{CODE_START_MARKER}
<the complete refactored file, nothing else>
{CODE_END_MARKER}

If no safe improvement is possible, reply with EXACTLY this and
nothing else:

{NO_CHANGE_MARKER}

Do not add explanations, markdown fences, or any other text
outside these markers.
"""


def build_user_prompt(
    source: str,
    language: str,
    file_path: str,
    current_complexity: int,
) -> str:

    return f"""
File: {file_path or "unknown"}
Language: {language or "unknown"}
Current complexity score: {current_complexity}

FULL SOURCE FILE:
--------------------
{source}
--------------------

Refactor this file to reduce its complexity score while
preserving its exact behavior. Follow the output format from
the system prompt exactly.
"""


def _extract_refactored_code(
    raw_reply: str,
):
    """
    Pull the code out from between the markers with a plain
    string search — no JSON parsing, so nothing in the file's
    own content (quotes, backslashes, etc.) can break parsing.
    """

    if NO_CHANGE_MARKER in raw_reply:
        return None

    start_index = raw_reply.find(
        CODE_START_MARKER
    )

    end_index = raw_reply.find(
        CODE_END_MARKER
    )

    if start_index == -1 or end_index == -1:
        return None

    if end_index <= start_index:
        return None

    code = raw_reply[
        start_index + len(CODE_START_MARKER):
        end_index
    ]

    # Trim exactly one leading/trailing newline the model
    # tends to add right after/before the markers, without
    # touching the file's real internal formatting.
    code = re.sub(r"^\n", "", code)
    code = re.sub(r"\n$", "", code)

    return code


def generate_complexity_refactor(
    source: str,
    language: str,
    file_path: str,
    current_complexity: int,
) -> dict:
    """
    Ask the AI for a behavior-preserving, lower-complexity
    version of this file.

    Returns:
        {"success": True, "refactored_code": ..., "changed": bool}
        or
        {"success": False, "message": "..."}
    """

    if not source or not source.strip():

        return {
            "success": False,
            "message": "File is empty.",
        }

    prompt = build_user_prompt(
        source=source,
        language=language,
        file_path=file_path,
        current_complexity=current_complexity,
    )

    try:

        response = client.chat.completions.create(
            model=MODEL_NAME,

            temperature=0,

            max_tokens=MAX_OUTPUT_TOKENS,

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
        finish_reason = response.choices[0].finish_reason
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

    if finish_reason == "length":

        return {
            "success": False,
            "message": (
                "AI's response was cut off (file too large "
                "for one pass) — skipped rather than risk a "
                "truncated file."
            ),
        }

    refactored_code = _extract_refactored_code(
        content
    )

    if refactored_code is None:

        return {
            "success": False,
            "changed": False,
            "message": (
                "AI determined no safe complexity "
                "reduction was possible for this file."
            ),
        }

    if not refactored_code.strip():

        return {
            "success": False,
            "message": "AI did not return valid code.",
        }

    return {
        "success": True,
        "refactored_code": refactored_code,
        "changed": True,
        "explanation": "",
    }