import re
from pathlib import Path

from app.analyzer.parser import parse_file
from app.analyzer.complexity import calculate_complexity
from app.analyzer.security import scan_security
from app.analyzer.comments import scan_comments


# =========================================================
# LANGUAGE DETECTION
# =========================================================

LANGUAGE_EXTENSIONS = {
    # Python
    ".py": "Python",

    # JavaScript
    ".js": "JavaScript",
    ".jsx": "JavaScript",
    ".mjs": "JavaScript",
    ".cjs": "JavaScript",

    # TypeScript
    ".ts": "TypeScript",
    ".tsx": "TypeScript",

    # HTML
    ".html": "HTML",
    ".htm": "HTML",

    # CSS
    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",

    # Java / Kotlin
    ".java": "Java",
    ".kt": "Kotlin",
    ".kts": "Kotlin",

    # C / C++
    ".c": "C",
    ".h": "C/C++ Header",
    ".cpp": "C++",
    ".cc": "C++",
    ".cxx": "C++",
    ".hpp": "C++ Header",

    # Microsoft
    ".cs": "C#",

    # Other
    ".go": "Go",
    ".rs": "Rust",
    ".php": "PHP",
    ".rb": "Ruby",
    ".swift": "Swift",
    ".dart": "Dart",
    ".lua": "Lua",
    ".r": "R",

    # Shell
    ".sh": "Shell",
    ".bash": "Shell",
    ".zsh": "Shell",
    ".ps1": "PowerShell",

    # Query
    ".sql": "SQL",

    # Other languages
    ".pl": "Perl",
    ".pm": "Perl",
    ".ex": "Elixir",
    ".exs": "Elixir",
    ".hs": "Haskell",
    ".groovy": "Groovy",
    ".sol": "Solidity",

    # Config / markup
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".xml": "XML",
    ".toml": "TOML",

    # Documentation
    ".md": "Markdown",
    ".mdx": "MDX",
}


# =========================================================
# LANGUAGE DETECTOR
# =========================================================

def detect_language(file_path: str):
    """
    Detect language from file extension.
    """

    extension = Path(
        file_path
    ).suffix.lower()

    return LANGUAGE_EXTENSIONS.get(
        extension,
        "Unknown",
    )


# =========================================================
# READ SOURCE
# =========================================================

def read_source(file_path: str):
    """
    Safely read source code.
    """

    try:
        return Path(
            file_path
        ).read_text(
            encoding="utf-8",
            errors="ignore",
        )

    except Exception:
        return ""


# =========================================================
# HTML ANALYZER
# =========================================================

def analyze_html(
    file_path: str,
):
    """
    Basic HTML analysis.
    """

    source = read_source(
        file_path
    )

    issues = []

    if not source.strip():

        return {
            "language": "HTML",
            "detected": True,
            "analyzed": True,
            "parser": {
                "success": True,
                "lines": 0,
            },
            "complexity": {
                "complexity": 0,
                "functions": 0,
                "language": "HTML",
            },
            "security": [],
            "comments": [],
            "issues": [],
        }

    # -----------------------------------------------------
    # DOCTYPE
    # -----------------------------------------------------

    if not re.search(
        r"<!doctype\s+html>",
        source,
        re.IGNORECASE,
    ):

        issues.append(
            {
                "type": "missing_doctype",
                "severity": "medium",
                "line": 1,
                "message": (
                    "HTML document is missing "
                    "a DOCTYPE declaration."
                ),
                "recommendation": (
                    "Add <!DOCTYPE html> at "
                    "the beginning."
                ),
            }
        )

    # -----------------------------------------------------
    # IMG ALT
    # -----------------------------------------------------

    for line_number, line in enumerate(
        source.splitlines(),
        start=1,
    ):

        for match in re.finditer(
            r"<img\b[^>]*>",
            line,
            re.IGNORECASE,
        ):

            tag = match.group(0)

            if not re.search(
                r"\balt\s*=",
                tag,
                re.IGNORECASE,
            ):

                issues.append(
                    {
                        "type": "missing_alt",
                        "severity": "medium",
                        "line": line_number,
                        "message": (
                            "Image is missing "
                            "an alt attribute."
                        ),
                        "recommendation": (
                            "Add a meaningful alt "
                            "attribute."
                        ),
                    }
                )

    return {
        "language": "HTML",
        "detected": True,
        "analyzed": True,
        "parser": {
            "success": True,
            "lines": len(
                source.splitlines()
            ),
        },
        "complexity": calculate_complexity(
            file_path
        ),
        "security": scan_security(
            file_path
        ),
        "comments": scan_comments(
            file_path
        ),
        "issues": issues,
    }


# =========================================================
# CSS ANALYZER
# =========================================================

def analyze_css(
    file_path: str,
    language: str,
):
    """
    Basic CSS / SCSS / Sass / Less analysis.
    """

    source = read_source(
        file_path
    )

    issues = []

    # -----------------------------------------------------
    # !important
    # -----------------------------------------------------

    for line_number, line in enumerate(
        source.splitlines(),
        start=1,
    ):

        if "!important" in line:

            issues.append(
                {
                    "type": "important",
                    "severity": "low",
                    "line": line_number,
                    "message": (
                        "!important usage detected."
                    ),
                    "recommendation": (
                        "Avoid !important when "
                        "possible."
                    ),
                }
            )

    # -----------------------------------------------------
    # Empty CSS blocks
    # -----------------------------------------------------

    for match in re.finditer(
        r"[^{]+\{\s*\}",
        source,
    ):

        line_number = (
            source[
                :match.start()
            ].count("\n")
            + 1
        )

        issues.append(
            {
                "type": "empty_css_block",
                "severity": "low",
                "line": line_number,
                "message": (
                    "Empty CSS rule detected."
                ),
                "recommendation": (
                    "Remove the empty rule."
                ),
            }
        )

    return {
        "language": language,
        "detected": True,
        "analyzed": True,
        "parser": {
            "success": True,
            "lines": len(
                source.splitlines()
            ),
        },
        "complexity": calculate_complexity(
            file_path
        ),
        "security": scan_security(
            file_path
        ),
        "comments": scan_comments(
            file_path
        ),
        "issues": issues,
    }


# =========================================================
# JAVASCRIPT / TYPESCRIPT ANALYZER
# =========================================================

def analyze_javascript(
    file_path: str,
    language: str,
):
    """
    JavaScript / TypeScript analysis.

    Uses common parser, complexity,
    security and comment scanners.
    """

    source = read_source(
        file_path
    )

    return {
        "language": language,
        "detected": True,
        "analyzed": True,
        "parser": parse_file(
            file_path
        ),
        "complexity": calculate_complexity(
            file_path
        ),
        "security": scan_security(
            file_path
        ),
        "comments": scan_comments(
            file_path
        ),
        "issues": [],
        "lines": len(
            source.splitlines()
        ),
    }


# =========================================================
# GENERIC LANGUAGE ANALYZER
# =========================================================

def analyze_other_language(
    file_path: str,
    language: str,
):
    """
    Common analysis for languages that do
    not have a dedicated language-specific
    analyzer yet.

    They still receive:

    - parser result
    - complexity
    - security scan
    - comment scan
    """

    source = read_source(
        file_path
    )

    return {
        "language": language,
        "detected": True,
        "analyzed": True,
        "parser": parse_file(
            file_path
        ),
        "complexity": calculate_complexity(
            file_path
        ),
        "security": scan_security(
            file_path
        ),
        "comments": scan_comments(
            file_path
        ),
        "issues": [],
        "lines": len(
            source.splitlines()
        ),
    }


# =========================================================
# MAIN FILE ANALYZER
# =========================================================

def analyze_file(
    file_path: str,
):
    """
    Central language detection and analysis router.
    """

    language = detect_language(
        file_path
    )

    # -----------------------------------------------------
    # Unknown
    # -----------------------------------------------------

    if language == "Unknown":

        return {
            "language": "Unknown",
            "detected": False,
            "analyzed": False,
            "parser": None,
            "complexity": {
                "complexity": 0,
                "functions": 0,
            },
            "security": [],
            "comments": [],
            "issues": [],
            "message": (
                "Language could not be detected."
            ),
        }

    # -----------------------------------------------------
    # Python
    # -----------------------------------------------------

    if language == "Python":

        parsed = parse_file(
            file_path
        )

        complexity = calculate_complexity(
            file_path
        )

        security = scan_security(
            file_path
        )

        comments = scan_comments(
            file_path
        )

        return {
            "language": language,
            "detected": True,
            "analyzed": True,
            "parser": parsed,
            "complexity": complexity,
            "security": security,
            "comments": comments,
            "issues": [],
        }

    # -----------------------------------------------------
    # HTML
    # -----------------------------------------------------

    if language == "HTML":

        return analyze_html(
            file_path
        )

    # -----------------------------------------------------
    # CSS
    # -----------------------------------------------------

    if language in {
        "CSS",
        "SCSS",
        "Sass",
        "Less",
    }:

        return analyze_css(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # JavaScript / TypeScript
    # -----------------------------------------------------

    if language in {
        "JavaScript",
        "TypeScript",
    }:

        return analyze_javascript(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # Everything else
    # -----------------------------------------------------

    return analyze_other_language(
        file_path,
        language,
    )