"""
Apply / reject AI-generated review suggestions against
real source files on disk.

Key pieces:

- clean_ai_code():   strips markdown code fences / stray
                      language tags the model sometimes
                      wraps snippets in.

- find_code_span():  locates where a snippet lives inside
                      a source file. Tries an exact match
                      first, then a whitespace/indentation
                      -insensitive match, then a fuzzy
                      (similarity based) match. When more
                      than one candidate is equally good,
                      `line_hint` (the line number the AI
                      reported the issue on) is used to
                      pick the closest one.

- apply_review_fix():        apply a suggestion to an
                              in-memory code string.

- apply_fix_to_project_file/
  apply_fix_to_file:         apply a suggestion to a file
                              on disk (project-relative or
                              absolute path respectively).

- get_safe_project_path /
  get_project_root:          resolve upload/project
                              directories safely (no path
                              traversal).
"""

from pathlib import Path
import difflib
import re


# =========================================================
# CLEAN AI-GENERATED CODE
# =========================================================

_CODE_FENCE_RE = re.compile(
    r"^```[a-zA-Z0-9_+\-]*\s*\n?(.*?)\n?```$",
    re.DOTALL,
)


def clean_ai_code(code: str) -> str:
    """
    Normalize a code snippet returned by the AI model.

    - Strips leading/trailing whitespace.
    - Removes surrounding markdown code fences
      (```python ... ``` or plain ``` ... ```), including
      a leading language tag on the opening fence.
    - Leaves internal formatting/indentation untouched,
      since that's real source code.
    """

    if not code:
        return ""

    text = code.strip()

    match = _CODE_FENCE_RE.match(text)

    if match:
        text = match.group(1)

    # Some models leave a single stray line with just the
    # language name before the real code (no backticks).
    lines = text.splitlines()

    if (
        lines
        and lines[0].strip().lower() in {
            "python", "py", "javascript", "js", "jsx",
            "typescript", "ts", "tsx", "html", "css",
            "json", "java", "c", "cpp", "c++", "go",
            "rust", "php", "ruby", "swift", "kotlin",
        }
        and len(lines) > 1
    ):
        text = "\n".join(lines[1:])

    return text.strip("\n")


# =========================================================
# HELPERS FOR FLEXIBLE MATCHING
# =========================================================

def _normalize_line(line: str) -> str:
    """
    Normalize a single line for comparison: strip
    surrounding whitespace and collapse internal runs of
    whitespace to one space.
    """
    return re.sub(r"\s+", " ", line.strip())


def _line_start_offsets(code_lines: list[str]) -> list[int]:
    """
    Character offset at which each line begins, so a
    (start_line, end_line) window can be converted back
    into (start_char, end_char).
    """
    offsets = []
    running = 0

    for line in code_lines:
        offsets.append(running)
        running += len(line)

    offsets.append(running)
    return offsets


def _closest_to_hint(candidates, line_hint):
    """
    Given a list of (start_line, end_line) candidates, pick
    the one whose start line is closest to line_hint. If
    line_hint is None, just return the first candidate.
    """
    if not candidates:
        return None

    if line_hint is None or len(candidates) == 1:
        return candidates[0]

    return min(
        candidates,
        key=lambda c: abs(c[0] - (line_hint - 1)),
    )


def _find_exact_span(code: str, snippet: str, line_hint=None):
    """
    Exact substring match. If the snippet appears more than
    once, use line_hint to disambiguate.
    """

    candidates = []
    start = 0

    while True:
        index = code.find(snippet, start)

        if index == -1:
            break

        candidates.append((index, index + len(snippet)))
        start = index + 1

    if not candidates:
        return None

    if line_hint is None or len(candidates) == 1:
        return candidates[0]

    def line_of(offset):
        return code.count("\n", 0, offset)

    return min(
        candidates,
        key=lambda c: abs(line_of(c[0]) - (line_hint - 1)),
    )


def _find_whitespace_insensitive_span(code: str, snippet: str, line_hint=None):
    """
    Match ignoring indentation/blank-line differences, by
    comparing normalized lines and mapping back to real
    character offsets.
    """

    code_lines = code.splitlines(keepends=True)
    snippet_lines = [
        l for l in snippet.splitlines() if l.strip() != ""
    ]

    if not snippet_lines:
        return None

    normalized_snippet = [_normalize_line(l) for l in snippet_lines]
    normalized_code = [_normalize_line(l) for l in code_lines]

    window = len(normalized_snippet)
    offsets = _line_start_offsets(code_lines)

    candidates = []

    for start in range(len(normalized_code) - window + 1):
        if normalized_code[start:start + window] == normalized_snippet:
            candidates.append((start, start + window))

    if not candidates:
        return None

    start_line, end_line = _closest_to_hint(candidates, line_hint)

    return offsets[start_line], offsets[end_line]


def _find_fuzzy_span(code: str, snippet: str, line_hint=None, threshold: float = 0.8):
    """
    Locate the block of code most similar to the snippet
    using a sliding window + SequenceMatcher. Search is
    limited to a region around line_hint when available (for
    speed and to avoid matching an unrelated but similar
    block elsewhere in a large file).
    """

    code_lines = code.splitlines(keepends=True)
    snippet_lines = snippet.splitlines()
    window = len(snippet_lines)

    if window == 0 or window > len(code_lines):
        return None

    offsets = _line_start_offsets(code_lines)

    if line_hint is not None:
        search_lo = max(0, (line_hint - 1) - 50)
        search_hi = min(
            len(code_lines) - window + 1,
            (line_hint - 1) + 50,
        )
        if search_hi <= search_lo:
            search_lo, search_hi = 0, len(code_lines) - window + 1
    else:
        search_lo, search_hi = 0, len(code_lines) - window + 1

    snippet_text = "".join(l.strip() for l in snippet_lines)

    best_ratio = 0.0
    best_span = None

    for start in range(search_lo, search_hi):
        candidate_lines = code_lines[start:start + window]
        candidate_text = "".join(l.strip() for l in candidate_lines)

        ratio = difflib.SequenceMatcher(
            None, candidate_text, snippet_text
        ).ratio()

        if ratio > best_ratio:
            best_ratio = ratio
            best_span = (offsets[start], offsets[start + window])

    if best_ratio >= threshold:
        return best_span

    return None


def find_code_span(source: str, snippet: str, line_hint=None):
    """
    Find where `snippet` lives inside `source`, returning
    (start_char, end_char) or None if it can't be located
    with reasonable confidence.

    Tries, in order: exact match, whitespace/indentation
    -insensitive match, fuzzy match. `line_hint` (1-based
    line number) is used to disambiguate when a snippet
    could match more than one place, and to scope the fuzzy
    search on large files.
    """

    if not source or not snippet:
        return None

    span = _find_exact_span(source, snippet, line_hint)

    if span is None:
        span = _find_whitespace_insensitive_span(source, snippet, line_hint)

    if span is None:
        span = _find_fuzzy_span(source, snippet, line_hint)

    return span


# =========================================================
# APPLY REVIEW FIX TO CODE
# =========================================================

def apply_review_fix(
    code: str,
    issue: dict,
):
    """
    Apply an AI-generated suggestion to source code.
    """

    if not code:
        return {
            "success": False,
            "message": "Code is empty.",
        }

    if not isinstance(issue, dict):
        return {
            "success": False,
            "message": "Invalid review issue.",
        }

    current_code = clean_ai_code(issue.get("current_code", ""))
    suggested_code = clean_ai_code(issue.get("suggested_code", ""))

    if not current_code:
        return {
            "success": False,
            "message": "Current code was not provided.",
        }

    # NOTE: suggested_code CAN legitimately be an empty
    # string — that means "delete current_code entirely"
    # (e.g. removing a stray comment or dead code). That is
    # a valid, complete fix, not a missing value.

    span = find_code_span(
        source=code,
        snippet=current_code,
        line_hint=issue.get("line"),
    )

    if span is None:
        return {
            "success": False,
            "message": (
                "The original code snippet could not be "
                "found in the current source code. It may "
                "have changed since the review was generated "
                "— try re-running the analysis."
            ),
        }

    start, end = span

    updated_code = code[:start] + suggested_code + code[end:]

    return {
        "success": True,
        "updated_code": updated_code,
        "applied_issue": issue,
    }


# =========================================================
# REJECT REVIEW FIX
# =========================================================

def reject_review_fix(
    code: str,
    issue: dict,
):
    """
    Reject an AI suggestion. Original code remains unchanged.
    """

    return {
        "success": True,
        "code": code,
        "issue": issue,
    }


# =========================================================
# GET SAFE PROJECT PATH
# =========================================================

def get_safe_project_path(
    upload_id: str,
    relative_path: str,
):
    """
    Resolve a file safely inside the uploaded project.

    Supports:

        uploads/{upload_id}/
        uploads/{upload_id}/project/
        uploads/github/{upload_id}/
    """

    if not upload_id:
        return {
            "success": False,
            "message": "Upload ID is required.",
        }

    if not relative_path:
        return {
            "success": False,
            "message": "File path is required.",
        }

    relative_path = relative_path.replace("\\", "/")
    requested_path = Path(relative_path)

    if requested_path.is_absolute():
        return {
            "success": False,
            "message": "Absolute file paths are not allowed.",
        }

    uploads_root = Path("uploads").resolve()

    normal_root = (uploads_root / upload_id).resolve()
    github_root = (uploads_root / "github" / upload_id).resolve()

    if github_root.exists():
        project_root = github_root

    elif normal_root.exists():
        extracted_project = (normal_root / "project").resolve()

        if extracted_project.exists() and extracted_project.is_dir():
            project_root = extracted_project
        else:
            project_root = normal_root

    else:
        return {
            "success": False,
            "message": "Upload or repository not found.",
        }

    try:
        file_path = (project_root / requested_path).resolve()
    except Exception:
        return {
            "success": False,
            "message": "Invalid file path.",
        }

    try:
        file_path.relative_to(project_root)
    except ValueError:
        return {
            "success": False,
            "message": "Access outside the project directory is not allowed.",
        }

    if not file_path.exists():
        return {
            "success": False,
            "message": "File not found.",
        }

    if not file_path.is_file():
        return {
            "success": False,
            "message": "Provided path is not a file.",
        }

    return {
        "success": True,
        "path": file_path,
        "project_root": project_root,
    }


# =========================================================
# APPLY FIX TO PROJECT FILE
# =========================================================

def apply_fix_to_project_file(
    upload_id: str,
    relative_path: str,
    issue: dict,
):
    """
    Safely apply an AI suggestion to a project file.
    """

    path_result = get_safe_project_path(
        upload_id=upload_id,
        relative_path=relative_path,
    )

    if not path_result.get("success", False):
        return path_result

    file_path = path_result["path"]

    try:
        code = file_path.read_text(encoding="utf-8", errors="ignore")
    except Exception as error:
        return {
            "success": False,
            "message": f"Could not read file: {str(error)}",
        }

    result = apply_review_fix(code=code, issue=issue)

    if not result.get("success", False):
        return result

    updated_code = result["updated_code"]

    try:
        file_path.write_text(updated_code, encoding="utf-8")
    except Exception as error:
        return {
            "success": False,
            "message": f"Could not write file: {str(error)}",
        }

    return {
        "success": True,
        "file": file_path.name,
        "path": str(file_path),
        "relative_path": relative_path,
        "updated_code": updated_code,
        "applied_issue": issue,
    }


def get_project_root(
    upload_id: str,
):
    """
    Find the actual project directory.

    Supports:

    uploads/{upload_id}/
    uploads/{upload_id}/project/
    uploads/github/{upload_id}/
    """

    if not upload_id:
        return {
            "success": False,
            "message": "Upload ID is required.",
        }

    uploads_root = Path("uploads").resolve()

    github_root = (uploads_root / "github" / upload_id).resolve()

    if github_root.exists():
        if not github_root.is_dir():
            return {
                "success": False,
                "message": "Invalid GitHub repository.",
            }

        return {
            "success": True,
            "path": github_root,
        }

    normal_root = (uploads_root / upload_id).resolve()

    if normal_root.exists():
        if not normal_root.is_dir():
            return {
                "success": False,
                "message": "Invalid upload directory.",
            }

        project_root = (normal_root / "project").resolve()

        if project_root.exists() and project_root.is_dir():
            return {
                "success": True,
                "path": project_root,
            }

        return {
            "success": True,
            "path": normal_root,
        }

    return {
        "success": False,
        "message": "Upload or repository not found.",
    }


# =========================================================
# BACKWARD COMPATIBILITY
# =========================================================

def apply_fix_to_file(
    file_path: str,
    issue: dict,
):
    """
    Apply a fix directly to a specified file.

    Kept for backward compatibility.
    """

    path = Path(file_path)

    if not path.exists():
        return {
            "success": False,
            "message": "File not found.",
        }

    if not path.is_file():
        return {
            "success": False,
            "message": "Provided path is not a file.",
        }

    try:
        code = path.read_text(encoding="utf-8", errors="ignore")
    except Exception as error:
        return {
            "success": False,
            "message": f"Could not read file: {str(error)}",
        }

    result = apply_review_fix(code=code, issue=issue)

    if not result.get("success", False):
        return result

    updated_code = result["updated_code"]

    try:
        path.write_text(updated_code, encoding="utf-8")
    except Exception as error:
        return {
            "success": False,
            "message": f"Could not write file: {str(error)}",
        }

    return {
        "success": True,
        "file": path.name,
        "path": str(path),
        "updated_code": updated_code,
        "applied_issue": issue,
    }