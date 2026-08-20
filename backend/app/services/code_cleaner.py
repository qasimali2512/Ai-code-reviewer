from pathlib import Path
import ast
import shutil
import subprocess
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
):
    """Build the common successful response."""
    return {
        "success": True,
        "language": language,
        "file": path.name,
        "code": code,
        "formatter": formatter,
        "warnings": warnings or [],
    }


# =========================================================
# PYTHON CLEANER
# =========================================================

def clean_python_file(file_path: str):
    """
    Clean Python using Ruff and Black when available.

    Important:
    - Never execute uploaded code.
    - Syntax errors are reported clearly.
    - Formatter failures never produce an unhandled exception.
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
    # Ruff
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
            "Ruff is not installed; skipped Ruff fixes."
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
            "Black is not installed; skipped Black formatting."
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
        formatter="Ruff + Black (best effort)",
        warnings=warnings,
    )


# =========================================================
# PRETTIER CLEANER
# =========================================================

def clean_with_prettier(
    file_path: str,
    language: str,
):
    """
    Clean frontend/config files with Prettier.

    Prettier is executed through the local npx command when
    available. If Prettier rejects a file, the original source
    is returned with a warning instead of crashing the API.
    This prevents one problematic file from breaking the
    Code Cleaner endpoint.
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
    # Prefer local npx
    # -----------------------------------------------------

    npx = shutil.which("npx")

    if not npx:
        return successful_result(
            path=path,
            language=language,
            code=original_code,
            formatter="Prettier (not available; original preserved)",
            warnings=[
                "npx/Node.js is not installed; original source was preserved."
            ],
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
            code=original_code,
            formatter="Prettier (timeout; original preserved)",
            warnings=[
                "Prettier timed out; original source was preserved."
            ],
        )

    if result is None or isinstance(result, dict):
        return successful_result(
            path=path,
            language=language,
            code=original_code,
            formatter="Prettier (unavailable; original preserved)",
            warnings=[
                "Prettier could not be started; original source was preserved."
            ],
        )

    if result.returncode != 0:
        # Do not turn a formatter/parser problem into a 400.
        # The caller still receives the exact formatter message.
        formatter_message = (
            result.stderr.strip()
            or result.stdout.strip()
            or "Prettier rejected the source file."
        )

        return successful_result(
            path=path,
            language=language,
            code=original_code,
            formatter="Prettier (source preserved)",
            warnings=[
                formatter_message,
            ],
        )

    cleaned_code = read_file(str(path))

    if cleaned_code is None:
        return successful_result(
            path=path,
            language=language,
            code=original_code,
            formatter="Prettier (read-back failed; original preserved)",
            warnings=[
                "Formatted output could not be read; original source was preserved."
            ],
        )

    return successful_result(
        path=path,
        language=language,
        code=cleaned_code,
        formatter="Prettier",
        warnings=[],
    )


# =========================================================
# CENTRAL CLEANER
# =========================================================

def clean_file(file_path: str):
    """
    Central multi-language cleaner.

    The cleaner is deliberately defensive:
    one bad formatter/parser result must never escape as
    an unhandled Python exception.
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
            return clean_python_file(str(path))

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
        # of an unhandled traceback.
        original_code = read_file(str(path)) or ""

        return {
            "success": True,
            "language": language,
            "file": path.name,
            "code": original_code,
            "formatter": "Safe fallback (original source preserved)",
            "warnings": [
                (
                    "Cleaner could not safely transform this file. "
                    f"Original source was preserved: {type(error).__name__}: {error}"
                )
            ],
        }