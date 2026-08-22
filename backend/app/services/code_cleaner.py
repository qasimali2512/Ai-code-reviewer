from pathlib import Path
import ast
import io
import re
import shutil
import subprocess
import tokenize
from typing import Optional


# =========================================================
# LANGUAGE DETECTION
# =========================================================

LANGUAGE_EXTENSIONS = {
    ".py": "Python",

    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",

    ".ts": "TypeScript",
    ".tsx": "TypeScript",

    ".html": "HTML",
    ".htm": "HTML",

    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",

    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".md": "Markdown",
}


# =========================================================
# BUILT-IN CLEANER (no external tools required)
#
# This is the guaranteed baseline cleaning pass:
#   - strips comments
#   - strips blank/empty lines
#
# It runs for EVERY file, regardless of whether Ruff,
# Black, Node or Prettier are installed on the machine.
# External formatters (below) are only applied afterwards
# as a best-effort bonus - they can never be the only
# thing standing between "cleaned" and "unchanged".
# =========================================================

def _remove_blank_lines(code: str) -> tuple[str, int]:
    """Remove every fully blank/whitespace-only line."""
    had_trailing_newline = code.endswith("\n")
    lines = code.splitlines()
    kept = [line for line in lines if line.strip() != ""]
    removed = len(lines) - len(kept)
    result = "\n".join(kept)
    if kept and had_trailing_newline:
        result += "\n"
    return result, removed


def _strip_python_comments(code: str) -> tuple[str, int]:
    """
    Remove '#' comments from Python source using the tokenizer,
    so comments inside strings are never touched.
    Docstrings/strings are left untouched - only real comments
    (COMMENT tokens) are dropped.
    """
    removed = 0
    tokens = []

    try:
        for tok in tokenize.generate_tokens(io.StringIO(code).readline):
            if tok.type == tokenize.COMMENT:
                removed += 1
                continue
            tokens.append(tok)

        cleaned = tokenize.untokenize(tokens)
        # untokenize() can leave a mix of tabs/spaces on lines that
        # only ever contained a comment; normalize those to nothing.
        cleaned = "\n".join(
            "" if line.strip() == "" else line.rstrip()
            for line in cleaned.splitlines()
        )
        if code.endswith("\n") and not cleaned.endswith("\n"):
            cleaned += "\n"
        return cleaned, removed

    except (tokenize.TokenizeError, IndentationError, SyntaxError, ValueError):
        # If tokenizing fails for any reason, never break the file -
        # just return the original source untouched.
        return code, 0


def _strip_jsx_comment_expressions(code: str) -> tuple[str, int]:
    """
    Remove JSX comment expressions such as {/* comment */} as a
    whole unit - braces included - so cleaning never leaves an
    empty, meaningless {} behind in JSX/TSX markup.
    """
    removed = [0]

    def _sub(match):
        removed[0] += 1
        return ""

    pattern = re.compile(r"\{[ \t]*/\*.*?\*/[ \t]*\}")
    cleaned = pattern.sub(_sub, code)
    return cleaned, removed[0]


def _strip_empty_jsx_expressions(code: str) -> tuple[str, int]:
    """
    Remove leftover empty {} JSX expression containers - the kind
    left behind once a {/* comment */} has had its comment removed
    (by this cleaner or an earlier one) - without touching real,
    meaningful {} usages such as `const x = {};`, `function() {}`
    or `const {} = props;`.

    Only two narrow, safe shapes are removed:
      1. A line whose entire trimmed content is just "{}" or "{ }"
         (i.e. it sits alone as a JSX child on its own line).
      2. A trailing "{}" immediately after a JSX closing tag on the
         same line, e.g. "<p>Analyzing Data...</p> {}".
    """
    removed = 0

    # Shape 1: whole-line empty JSX expression.
    lines = code.splitlines()
    kept_lines = []
    for line in lines:
        if line.strip() in ("{}", "{ }"):
            removed += 1
            continue
        kept_lines.append(line)
    code = "\n".join(kept_lines)
    if lines and code and not code.endswith("\n"):
        code += "\n"

    # Shape 2: trailing empty expression right after a JSX tag.
    def _sub(match):
        nonlocal removed
        removed += 1
        return match.group(1)

    code = re.sub(
        r"(>)[ \t]*\{[ \t]*\}[ \t]*$",
        _sub,
        code,
        flags=re.MULTILINE,
    )

    return code, removed


def _strip_c_style_comments(
    code: str,
    allow_line_comments: bool = True,
) -> tuple[str, int]:
    """
    Remove // line comments and /* */ block comments while
    respecting '...', "...", and `...` string literals so
    that comment-looking text inside a string is never touched.
    Used for JavaScript/TypeScript/JSX/CSS/SCSS/Less.
    """
    removed = 0
    out = []
    i = 0
    n = len(code)
    in_string: Optional[str] = None

    while i < n:
        ch = code[i]

        if in_string:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(code[i + 1])
                i += 2
                continue
            if ch == in_string:
                in_string = None
            i += 1
            continue

        if ch in ("'", '"', "`"):
            in_string = ch
            out.append(ch)
            i += 1
            continue

        if allow_line_comments and ch == "/" and i + 1 < n and code[i + 1] == "/":
            j = i
            while j < n and code[j] not in ("\n", "\r"):
                j += 1
            removed += 1
            i = j
            continue

        if ch == "/" and i + 1 < n and code[i + 1] == "*":
            j = i + 2
            while j + 1 < n and not (code[j] == "*" and code[j + 1] == "/"):
                j += 1
            j = min(j + 2, n)
            removed += 1
            i = j
            continue

        out.append(ch)
        i += 1

    return "".join(out), removed


def _strip_empty_jsx_expressions(code: str) -> tuple[str, int]:
    """
    Remove leftover empty JSX expression containers - {} sitting
    where a {/* comment */} used to be (either from this pass or
    from an earlier, already-cleaned file). Two safe, narrow cases
    only, so real JS/TS object literals are never touched:

      1. A line that is ONLY "{}" (or "{ }"), and sits directly
         next to JSX markup - the previous non-blank line ends
         with '>' or the next non-blank line starts with '<'.

      2. "{}" trailing right after a '>' on the same line, e.g.
         "<p>Analyzing Data...</p> {}" - always safe, since a
         real object literal is never written directly after a
         JSX closing tag like that.
    """
    removed = 0

    # --- Case 2: inline, same line, right after a '>' ---
    def _sub_inline(match):
        nonlocal removed
        removed += 1
        return match.group(1)

    code = re.compile(
        r"(>)[ \t]*\{[ \t]*\}(?=[ \t]*(?:\r?\n|$))"
    ).sub(_sub_inline, code)

    # --- Case 1: whole line is just "{}" next to JSX markup ---
    lines = code.splitlines()
    out_lines = []

    for idx, line in enumerate(lines):
        stripped = line.strip()

        if stripped in ("{}", "{ }"):
            prev_text = next(
                (l.strip() for l in reversed(out_lines) if l.strip()),
                "",
            )
            next_text = next(
                (lines[j].strip() for j in range(idx + 1, len(lines)) if lines[j].strip()),
                "",
            )

            if prev_text.endswith(">") or next_text.startswith("<"):
                removed += 1
                continue

        out_lines.append(line)

    cleaned = "\n".join(out_lines)
    if code.endswith("\n") and not cleaned.endswith("\n"):
        cleaned += "\n"

    return cleaned, removed


def _strip_html_comments(code: str) -> tuple[str, int]:
    """Remove <!-- --> comments from HTML/Markdown."""
    removed = [0]

    def _sub(match):
        removed[0] += 1
        return ""

    cleaned = re.sub(r"<!--.*?-->", _sub, code, flags=re.DOTALL)
    return cleaned, removed[0]


def _strip_hash_comments(code: str) -> tuple[str, int]:
    """
    Remove '#' comments from YAML while respecting quoted strings.
    A '#' only starts a comment when it isn't inside quotes.
    """
    removed = 0
    out_lines = []

    for line in code.splitlines():
        in_string: Optional[str] = None
        cut_at = None

        for idx, ch in enumerate(line):
            if in_string:
                if ch == in_string:
                    in_string = None
                continue
            if ch in ("'", '"'):
                in_string = ch
                continue
            if ch == "#" and (idx == 0 or line[idx - 1] in (" ", "\t")):
                cut_at = idx
                break

        if cut_at is not None:
            removed += 1
            out_lines.append(line[:cut_at].rstrip())
        else:
            out_lines.append(line)

    cleaned = "\n".join(out_lines)
    if code.endswith("\n"):
        cleaned += "\n"
    return cleaned, removed


def strip_comments_and_blank_lines(
    code: str,
    language: str,
) -> tuple[str, dict[str, int]]:
    """
    Central, dependency-free cleaning pass used for every
    supported language. Returns the cleaned code plus a small
    summary of what was actually removed, so the UI can show
    the user exactly what happened.
    """
    comments_removed = 0

    if language == "Python":
        code, comments_removed = _strip_python_comments(code)

    elif language in ("JavaScript", "TypeScript"):
        # Remove whole {/* comment */} JSX expressions first, so a
        # JSX comment never degrades into a leftover empty {}.
        code, jsx_comments_removed = _strip_jsx_comment_expressions(code)
        code, comments_removed = _strip_c_style_comments(
            code, allow_line_comments=True
        )
        comments_removed += jsx_comments_removed
        # Also mop up any already-existing empty {} artifacts (e.g.
        # left over from a previous, buggier cleaning pass).
        code, empty_expr_removed = _strip_empty_jsx_expressions(code)
        comments_removed += empty_expr_removed

    elif language in ("CSS", "SCSS", "Less"):
        code, comments_removed = _strip_c_style_comments(
            code, allow_line_comments=False
        )

    elif language == "HTML":
        code, comments_removed = _strip_html_comments(code)

    elif language == "Markdown":
        code, comments_removed = _strip_html_comments(code)

    elif language == "YAML":
        code, comments_removed = _strip_hash_comments(code)

    # JSON never contains comments - only blank lines are stripped.

    code, blank_lines_removed = _remove_blank_lines(code)

    return code, {
        "comments_removed": comments_removed,
        "blank_lines_removed": blank_lines_removed,
    }


# =========================================================
# HELPERS
# =========================================================

def read_file(file_path: str) -> Optional[str]:
    """Read a text file safely."""
    try:
        return Path(file_path).read_text(
            encoding="utf-8",
            errors="ignore",
        )
    except Exception:
        return None


def validate_python_syntax(file_path: str):
    """Validate Python syntax without executing the code."""
    path = Path(file_path)

    try:
        source = path.read_text(
            encoding="utf-8",
            errors="ignore",
        )

        ast.parse(source)

        return {
            "valid": True,
            "error": None,
        }

    except SyntaxError as error:
        return {
            "valid": False,
            "error": {
                "message": error.msg,
                "line": error.lineno,
                "column": error.offset,
                "text": (
                    error.text.strip()
                    if error.text
                    else None
                ),
            },
        }

    except Exception as error:
        return {
            "valid": False,
            "error": {
                "message": str(error),
                "line": None,
                "column": None,
                "text": None,
            },
        }


def command_exists(command: str) -> bool:
    """Check whether an external command exists."""
    return shutil.which(command) is not None


def run_command(
    command: list[str],
    file_path: str,
):
    """
    Run an external formatter safely.

    Returns:
        subprocess.CompletedProcess
        None when the executable is missing
        "timeout" when execution times out
    """
    try:
        return subprocess.run(
            command + [file_path],
            capture_output=True,
            text=True,
            timeout=120,
            encoding="utf-8",
            errors="replace",
        )

    except FileNotFoundError:
        return None

    except subprocess.TimeoutExpired:
        return "timeout"

    except Exception as error:
        return {
            "error": str(error),
        }


def formatter_error(
    tool: str,
    result,
):
    """Create a consistent formatter error response."""
    if result == "timeout":
        return {
            "success": False,
            "error_type": "timeout",
            "message": f"{tool} timed out while processing the file.",
        }

    if result is None:
        return {
            "success": False,
            "error_type": "tool_missing",
            "message": f"{tool} is not installed or not available in PATH.",
        }

    if isinstance(result, dict):
        return {
            "success": False,
            "error_type": "formatter_runtime_error",
            "message": f"{tool} could not be started.",
            "details": result.get("error"),
        }

    return {
        "success": False,
        "error_type": "formatting_error",
        "message": f"{tool} could not format the file.",
        "details": (
            result.stderr.strip()
            or result.stdout.strip()
            or "Unknown formatter error."
        ),
    }


def successful_result(
    path: Path,
    language: str,
    code: str,
    formatter: str,
    warnings=None,
    changes=None,
):
    """Build the common successful response."""
    changes = changes or {
        "comments_removed": 0,
        "blank_lines_removed": 0,
    }
    return {
        "success": True,
        "language": language,
        "file": path.name,
        "code": code,
        "formatter": formatter,
        "warnings": warnings or [],
        "changes": changes,
        "summary": (
            f"Removed {changes['comments_removed']} comment(s) and "
            f"{changes['blank_lines_removed']} blank line(s)."
        ),
    }


# =========================================================
# PYTHON CLEANER
# =========================================================

def clean_python_file(file_path: str, use_external: bool = True):
    """
    Clean Python using the built-in cleaner, then optionally
    Ruff and Black on top when available.

    Important:
    - Never execute uploaded code.
    - Syntax errors are reported clearly.
    - Formatter failures never produce an unhandled exception.
    - use_external=False skips Ruff/Black entirely (used for bulk
      project/zip cleaning, where spawning a subprocess per file
      would be far too slow).
    """
    path = Path(file_path)

    syntax = validate_python_syntax(str(path))

    if not syntax["valid"]:
        return {
            "success": False,
            "error_type": "syntax_error",
            "message": "Python syntax error detected.",
            "syntax_error": syntax["error"],
        }

    warnings = []

    # -----------------------------------------------------
    # Built-in cleaning (always runs - no external tools
    # required). Strips '#' comments and blank lines.
    # -----------------------------------------------------

    original_code = read_file(str(path)) or ""
    builtin_cleaned, changes = strip_comments_and_blank_lines(
        original_code, "Python"
    )

    # Make sure our own transform never produces broken code.
    # If it does (extremely unlikely), fall back to the original.
    try:
        ast.parse(builtin_cleaned)
        path.write_text(builtin_cleaned, encoding="utf-8")
    except SyntaxError:
        builtin_cleaned = original_code
        changes = {"comments_removed": 0, "blank_lines_removed": 0}
        path.write_text(original_code, encoding="utf-8")

    if not use_external:
        # Bulk mode (project/zip cleaning): never spawn Ruff/Black
        # subprocesses here - with hundreds of files that is what
        # causes the whole request to time out. The built-in pass
        # above already guarantees real cleaning.
        return successful_result(
            path=path,
            language="Python",
            code=builtin_cleaned,
            formatter="Built-in cleaner",
            warnings=warnings,
            changes=changes,
        )

    # -----------------------------------------------------
    # Ruff (best-effort bonus formatting on top)
    # -----------------------------------------------------

    if command_exists("ruff"):
        ruff_result = run_command(
            [
                "ruff",
                "check",
                "--fix",
            ],
            str(path),
        )

        if ruff_result in (None, "timeout") or isinstance(
            ruff_result,
            dict,
        ):
            error = formatter_error(
                "Ruff",
                ruff_result,
            )

            # Ruff is an optional enhancement. Do not make
            # the complete cleaner fail just because Ruff
            # is unavailable or cannot process one file.
            warnings.append(error["message"])

        elif ruff_result.returncode not in (0, 1):
            warnings.append(
                ruff_result.stderr.strip()
                or "Ruff could not process the file."
            )
    else:
        warnings.append(
            "Ruff is not installed; skipped optional Ruff auto-fixes "
            "(comments and blank lines were already cleaned)."
        )

    # -----------------------------------------------------
    # Black
    # -----------------------------------------------------

    if command_exists("black"):
        black_result = run_command(
            [
                "black",
            ],
            str(path),
        )

        if black_result in (None, "timeout") or isinstance(
            black_result,
            dict,
        ):
            error = formatter_error(
                "Black",
                black_result,
            )
            warnings.append(error["message"])

        elif black_result.returncode != 0:
            warnings.append(
                black_result.stderr.strip()
                or "Black could not format the file."
            )
    else:
        warnings.append(
            "Black is not installed; skipped optional Black formatting "
            "(comments and blank lines were already cleaned)."
        )

    # -----------------------------------------------------
    # Final syntax validation
    # -----------------------------------------------------

    final_validation = validate_python_syntax(
        str(path)
    )

    if not final_validation["valid"]:
        return {
            "success": False,
            "error_type": "post_clean_syntax_error",
            "message": (
                "The file became syntactically invalid "
                "after formatting."
            ),
            "syntax_error": final_validation["error"],
        }

    cleaned_code = read_file(str(path))

    if cleaned_code is None:
        return {
            "success": False,
            "error_type": "read_error",
            "message": "The cleaned file could not be read.",
        }

    return successful_result(
        path=path,
        language="Python",
        code=cleaned_code,
        formatter="Built-in cleaner + Ruff/Black (best effort)",
        warnings=warnings,
        changes=changes,
    )


# =========================================================
# PRETTIER CLEANER
# =========================================================

def clean_with_prettier(
    file_path: str,
    language: str,
    use_external: bool = True,
):
    """
    Clean frontend/config files.

    The built-in cleaner (comments + blank lines) always runs
    first and is guaranteed to work with zero dependencies.
    Prettier is then executed through the local npx command as
    a best-effort bonus formatting pass - only when
    use_external=True. For bulk project/zip cleaning this is
    skipped (use_external=False), since spawning a fresh
    node/npx process per file is what makes large projects time
    out; the built-in pass is applied to every file instead.

    If Prettier rejects a file, the built-in cleaned source is
    returned with a warning instead of crashing the API. This
    prevents one problematic file from breaking the Code
    Cleaner endpoint.
    """
    path = Path(file_path)
    original_code = read_file(str(path))

    if original_code is None:
        return {
            "success": False,
            "error_type": "read_error",
            "message": "The uploaded file could not be read.",
        }

    # -----------------------------------------------------
    # Built-in cleaning (always runs - no external tools
    # required). Strips comments and blank lines.
    # -----------------------------------------------------

    builtin_cleaned, changes = strip_comments_and_blank_lines(
        original_code, language
    )
    path.write_text(builtin_cleaned, encoding="utf-8")

    if not use_external:
        # Bulk mode (project/zip cleaning): skip the Prettier
        # subprocess entirely - the built-in pass already
        # guarantees real cleaning for every file.
        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner",
            warnings=[],
            changes=changes,
        )

    # -----------------------------------------------------
    # Prettier (best-effort bonus formatting on top)
    # -----------------------------------------------------

    npx = shutil.which("npx")

    if not npx:
        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner (Prettier not available)",
            warnings=[
                "npx/Node.js is not installed; skipped optional Prettier "
                "formatting (comments and blank lines were already cleaned)."
            ],
            changes=changes,
        )

    result = run_command(
        [
            npx,
            "--yes",
            "prettier",
            "--write",
        ],
        str(path),
    )

    if result == "timeout":
        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner (Prettier timed out)",
            warnings=[
                "Prettier timed out; kept the built-in cleaned version."
            ],
            changes=changes,
        )

    if result is None or isinstance(result, dict):
        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner (Prettier unavailable)",
            warnings=[
                "Prettier could not be started; kept the built-in cleaned version."
            ],
            changes=changes,
        )

    if result.returncode != 0:
        # Prettier rejected the file (e.g. parser edge case). Do not
        # turn this into a 400 - the built-in cleaning already
        # succeeded, so keep that result and just note the warning.
        formatter_message = (
            result.stderr.strip()
            or result.stdout.strip()
            or "Prettier rejected the source file."
        )

        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner (Prettier skipped)",
            warnings=[formatter_message],
            changes=changes,
        )

    cleaned_code = read_file(str(path))

    if cleaned_code is None:
        return successful_result(
            path=path,
            language=language,
            code=builtin_cleaned,
            formatter="Built-in cleaner (Prettier read-back failed)",
            warnings=[
                "Formatted output could not be read back; kept the "
                "built-in cleaned version."
            ],
            changes=changes,
        )

    return successful_result(
        path=path,
        language=language,
        code=cleaned_code,
        formatter="Built-in cleaner + Prettier",
        warnings=[],
        changes=changes,
    )


# =========================================================
# CENTRAL CLEANER
# =========================================================

def clean_file(file_path: str, use_external: bool = True):
    """
    Central multi-language cleaner.

    The cleaner is deliberately defensive:
    one bad formatter/parser result must never escape as
    an unhandled Python exception.

    use_external controls whether Ruff/Black/Prettier subprocesses
    are used as a bonus pass on top of the built-in cleaner.
    Set to False for bulk project/zip/GitHub cleaning, where
    spawning one subprocess per file would be far too slow and is
    the main cause of request timeouts on larger projects.
    """
    path = Path(file_path)

    # -----------------------------------------------------
    # File validation
    # -----------------------------------------------------

    if not path.exists():
        return {
            "success": False,
            "error_type": "file_not_found",
            "message": "File not found.",
        }

    if not path.is_file():
        return {
            "success": False,
            "error_type": "invalid_path",
            "message": "Path is not a file.",
        }

    # -----------------------------------------------------
    # Detect language
    # -----------------------------------------------------

    language = LANGUAGE_EXTENSIONS.get(
        path.suffix.lower()
    )

    if language is None:
        return {
            "success": False,
            "error_type": "unsupported_file",
            "message": (
                "This file type is not supported for cleaning."
            ),
            "file": path.name,
        }

    # -----------------------------------------------------
    # Run language cleaner
    # -----------------------------------------------------

    try:
        if language == "Python":
            return clean_python_file(str(path), use_external=use_external)

        if language in {
            "JavaScript",
            "TypeScript",
            "HTML",
            "CSS",
            "SCSS",
            "Sass",
            "Less",
            "JSON",
            "YAML",
            "Markdown",
        }:
            return clean_with_prettier(
                str(path),
                language,
                use_external=use_external,
            )

        return {
            "success": False,
            "error_type": "formatter_unavailable",
            "language": language,
            "file": path.name,
            "message": (
                f"{language} is detected, but its formatter "
                "has not been configured."
            ),
        }

    except Exception as error:
        # This is the important protection for errors such as
        # re.error / formatter parser errors escaping from a
        # dependency. The API receives structured JSON instead
        # of an unhandled traceback. Even in this fallback path,
        # still apply the dependency-free built-in cleaning so the
        # file is never returned completely untouched.
        original_code = read_file(str(path)) or ""

        try:
            fallback_cleaned, changes = strip_comments_and_blank_lines(
                original_code, language
            )
        except Exception:
            fallback_cleaned, changes = original_code, {
                "comments_removed": 0,
                "blank_lines_removed": 0,
            }

        return {
            "success": True,
            "language": language,
            "file": path.name,
            "code": fallback_cleaned,
            "formatter": "Built-in cleaner (external formatter failed)",
            "warnings": [
                (
                    "The external formatter could not safely process this "
                    f"file ({type(error).__name__}: {error}), but comments "
                    "and blank lines were still removed."
                )
            ],
            "changes": changes,
            "summary": (
                f"Removed {changes['comments_removed']} comment(s) and "
                f"{changes['blank_lines_removed']} blank line(s)."
            ),
        }