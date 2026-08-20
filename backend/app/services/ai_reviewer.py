import json
import os

from dotenv import load_dotenv
from openai import OpenAI


# =========================================================
# ENVIRONMENT
# =========================================================

load_dotenv()


# =========================================================
# OPENAI CLIENT
# =========================================================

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


# =========================================================
# MODEL
# =========================================================

MODEL_NAME = "gpt-4o-mini"


# =========================================================
# SYSTEM PROMPT
# =========================================================

SYSTEM_PROMPT = """
You are an expert software engineer and senior code reviewer.

Your job is to review source code and identify only
meaningful improvements.

Do NOT invent problems.

Do NOT suggest changes simply because another coding
style exists.

Preserve the original behavior whenever possible.

Review the code for:

1. Security vulnerabilities
2. Bugs
3. Logic errors
4. Performance problems
5. Algorithmic complexity
6. Readability
7. Maintainability
8. Code duplication
9. Error handling
10. Bad practices
11. Unnecessary code
12. Better algorithms
13. Language-specific best practices

For every meaningful issue provide:

- category
- severity
- line
- title
- problem
- reason
- current_code
- suggested_code
- why_better

IMPORTANT RULES:

- Only report real and meaningful issues.
- Do not report harmless stylistic differences.
- Do not invent missing context.
- Keep suggested fixes minimal.
- Preserve existing behavior unless the behavior itself
  is the problem.
- suggested_code must be valid code for the detected language.
- current_code MUST be copied VERBATIM from SOURCE CODE, including indentation, punctuation, and line structure. Never rewrite or reformat current_code.
- suggested_code should contain the replacement code.
- Keep current_code as small as possible while still covering the complete change.
- line should be the approximate source line where the
  problem occurs.
- If there are no meaningful issues, return an empty
  issues array.
- Return ONLY valid JSON.
"""


# =========================================================
# USER PROMPT
# =========================================================

def build_user_prompt(
    code: str,
    language: str,
    filename: str,
) -> str:

    return f"""
Review the following source code.

Filename:
{filename or "unknown"}

Language:
{language}

SOURCE CODE:
--------------------
{code}
--------------------

Analyze the code carefully.

Look for meaningful problems related to:

- Security
- Bugs
- Logic
- Performance
- Complexity
- Readability
- Maintainability
- Duplication
- Error handling
- Bad practices
- Unnecessary code
- Algorithms
- Language-specific practices

For every real issue provide:

- category
- severity
- line
- title
- problem
- reason
- current_code
- suggested_code
- why_better

Do not report insignificant style preferences.

If the code is already good, return:

"issues": []

Return ONLY valid JSON using this structure:

{{
    "summary": "Short overall review",
    "quality": "excellent",
    "issues": [
        {{
            "category": "performance",
            "severity": "medium",
            "line": 10,
            "title": "Short issue title",
            "problem": "What is wrong",
            "reason": "Why it matters",
            "current_code": "Original code",
            "suggested_code": "Improved code",
            "why_better": "Why this change is better"
        }}
    ]
}}
"""


# =========================================================
# VALIDATE AI RESULT
# =========================================================

def validate_review_result(
    result: dict,
):
    """
    Make sure the AI response has the expected structure.
    """

    if not isinstance(
        result,
        dict,
    ):
        return {
            "summary": "",
            "quality": "fair",
            "issues": [],
        }

    summary = result.get(
        "summary",
        "",
    )

    quality = result.get(
        "quality",
        "fair",
    )

    issues = result.get(
        "issues",
        [],
    )

    if not isinstance(
        summary,
        str,
    ):
        summary = str(
            summary
        )

    if quality not in {
        "excellent",
        "good",
        "fair",
        "poor",
    }:
        quality = "fair"

    if not isinstance(
        issues,
        list,
    ):
        issues = []

    cleaned_issues = []

    for issue in issues:

        if not isinstance(
            issue,
            dict,
        ):
            continue

        cleaned_issues.append(
            {
                "category": str(
                    issue.get(
                        "category",
                        "general",
                    )
                ),

                "severity": str(
                    issue.get(
                        "severity",
                        "medium",
                    )
                ),

                "line": issue.get(
                    "line"
                ),

                "title": str(
                    issue.get(
                        "title",
                        "Code improvement",
                    )
                ),

                "problem": str(
                    issue.get(
                        "problem",
                        "",
                    )
                ),

                "reason": str(
                    issue.get(
                        "reason",
                        "",
                    )
                ),

                "current_code": str(
                    issue.get(
                        "current_code",
                        "",
                    )
                ),

                "suggested_code": str(
                    issue.get(
                        "suggested_code",
                        "",
                    )
                ),

                "why_better": str(
                    issue.get(
                        "why_better",
                        "",
                    )
                ),
            }
        )

    return {
        "summary": summary,
        "quality": quality,
        "issues": cleaned_issues,
    }


# =========================================================
# REVIEW CODE
# =========================================================

def review_code(
    code: str,
    language: str,
    filename: str = "",
):
    """
    Review source code using GPT-4o-mini.
    """

    # =====================================================
    # VALIDATION
    # =====================================================

    if not code or not code.strip():

        return {
            "success": False,
            "message": "Code is empty.",
        }

    if not language or not language.strip():

        return {
            "success": False,
            "message": "Language is required.",
        }

    # =====================================================
    # BUILD PROMPT
    # =====================================================

    user_prompt = build_user_prompt(
        code=code,
        language=language,
        filename=filename,
    )

    # =====================================================
    # OPENAI REQUEST
    # =====================================================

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
                    "content": user_prompt,
                },
            ],
        )

    except Exception as error:

        return {
            "success": False,
            "message": (
                f"OpenAI request failed: "
                f"{str(error)}"
            ),
        }

    # =====================================================
    # GET RESPONSE
    # =====================================================

    try:

        content = (
            response
            .choices[0]
            .message
            .content
        )

    except (
        AttributeError,
        IndexError,
        TypeError,
    ):

        return {
            "success": False,
            "message": (
                "Invalid response received "
                "from OpenAI."
            ),
        }

    if not content:

        return {
            "success": False,
            "message": (
                "AI returned an empty response."
            ),
        }

    # =====================================================
    # PARSE JSON
    # =====================================================

    try:

        result = json.loads(
            content
        )

    except json.JSONDecodeError:

        return {
            "success": False,
            "message": (
                "AI returned invalid JSON."
            ),
            "raw_response": content,
        }

    # =====================================================
    # VALIDATE RESULT
    # =====================================================

    result = validate_review_result(
        result
    )

    # =====================================================
    # FINAL RESPONSE
    # =====================================================

    return {
        "success": True,

        "filename": filename,

        "language": language,

        "model": MODEL_NAME,

        "summary": result[
            "summary"
        ],

        "quality": result[
            "quality"
        ],

        "total_issues": len(
            result[
                "issues"
            ]
        ),

        "issues": result[
            "issues"
        ],
    }