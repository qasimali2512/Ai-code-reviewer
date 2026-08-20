import re
from pathlib import Path


COMMENT_MARKERS = {
    "TODO": "todo",
    "FIXME": "fixme",
    "HACK": "hack",
    "XXX": "xxx",
}


# =========================================================
# LANGUAGE GROUPS
# =========================================================

SLASH_COMMENT_LANGUAGES = {
    "JavaScript",
    "TypeScript",
    "Java",
    "Kotlin",
    "C",
    "C++",
    "C/C++ Header",
    "C++ Header",
    "C#",
    "Go",
    "Rust",
    "Swift",
    "Dart",
    "PHP",
    "Scala",
    "Groovy",
}


HASH_COMMENT_LANGUAGES = {
    "Python",
    "Ruby",
    "Shell",
    "PowerShell",
    "R",
    "Perl",
}


SQL_COMMENT_LANGUAGES = {
    "SQL",
}


# =========================================================
# LANGUAGE DETECTION
# =========================================================

def detect_language(file_path: str):
    """
    Detect programming language from file extension.
    """

    extension = Path(
        file_path
    ).suffix.lower()

    languages = {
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

        # C#
        ".cs": "C#",

        # Backend / systems
        ".go": "Go",
        ".rs": "Rust",
        ".swift": "Swift",
        ".dart": "Dart",

        # PHP / Ruby
        ".php": "PHP",
        ".rb": "Ruby",

        # Shell
        ".sh": "Shell",
        ".bash": "Shell",
        ".zsh": "Shell",
        ".ps1": "PowerShell",

        # R / Perl
        ".r": "R",
        ".pl": "Perl",
        ".pm": "Perl",

        # SQL
        ".sql": "SQL",

        # Other
        ".scala": "Scala",
        ".groovy": "Groovy",

        # HTML
        ".html": "HTML",
        ".htm": "HTML",

        # CSS
        ".css": "CSS",
        ".scss": "SCSS",
        ".sass": "Sass",
        ".less": "Less",
    }

    return languages.get(
        extension,
        "Unknown",
    )


# =========================================================
# READ SOURCE
# =========================================================

def read_source(file_path: str):
    """
    Read source code safely.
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
# CREATE STANDARD ISSUE
# =========================================================

def create_issue(
    comment: str,
    line_number: int,
    language: str,
):
    """
    Create a standardized comment issue.
    """

    upper_comment = comment.upper()

    detected_marker = None

    for marker in COMMENT_MARKERS:

        if re.search(
            rf"\b{re.escape(marker)}\b",
            upper_comment,
        ):

            detected_marker = marker

            break

    # -----------------------------------------
    # TODO / FIXME / HACK / XXX
    # -----------------------------------------

    if detected_marker:

        return {
            "line": line_number,

            "type": COMMENT_MARKERS[
                detected_marker
            ],

            "severity": "low",

            "language": language,

            "message": (
                f"{detected_marker} comment found."
            ),

            "recommendation": (
                "Review this comment and "
                "implement the required task "
                "or remove it if no longer needed."
            ),
        }

    # -----------------------------------------
    # Normal comment (no TODO/FIXME/HACK/XXX
    # marker) — this is NOT an issue. Flagging
    # every ordinary comment as an "issue"
    # floods the Issues list with noise and
    # buries real findings (security, etc).
    # -----------------------------------------

    return None


# =========================================================
# PYTHON COMMENTS
# =========================================================

def scan_python_comments(
    source: str,
    language: str,
):
    """
    Detect Python comments using tokenize.

    This avoids treating # inside strings
    as comments.
    """

    import tokenize
    from io import BytesIO

    issues = []

    try:

        tokens = tokenize.tokenize(
            BytesIO(
                source.encode(
                    "utf-8"
                )
            ).readline
        )

        for token in tokens:

            if token.type != tokenize.COMMENT:
                continue

            comment = token.string[
                1:
            ].strip()

            if not comment:
                continue

            issue = create_issue(
                comment,
                token.start[0],
                language,
            )

            if issue is not None:

                issues.append(
                    issue
                )

    except Exception:

        return []

    return issues


# =========================================================
# GENERIC LINE COMMENT SCANNER
# =========================================================

def scan_line_comments(
    source: str,
    language: str,
    marker: str,
):
    """
    Detect single-line comments while
    ignoring markers inside strings.

    Example:

        const url = "https://example.com";

    The // inside the string will NOT
    be treated as a comment.
    """

    issues = []

    lines = source.splitlines()

    for line_number, line in enumerate(
        lines,
        start=1,
    ):

        comment_position = (
            find_comment_position(
                line,
                marker,
            )
        )

        if comment_position == -1:
            continue

        comment = line[
            comment_position
            + len(marker):
        ].strip()

        if not comment:
            continue

        issue = create_issue(
            comment,
            line_number,
            language,
        )

        if issue is not None:

            issues.append(
                issue
            )

    return issues


# =========================================================
# FIND COMMENT POSITION
# =========================================================

def find_comment_position(
    line: str,
    marker: str,
):
    """
    Find a comment marker outside
    single/double quoted strings.

    Handles common escaped quotes.
    """

    in_single_quote = False
    in_double_quote = False

    escaped = False

    index = 0

    while index < len(line):

        character = line[index]

        # -----------------------------------------
        # Escape character
        # -----------------------------------------

        if escaped:

            escaped = False

            index += 1

            continue

        if character == "\\":
            escaped = True

            index += 1

            continue

        # -----------------------------------------
        # Single quote
        # -----------------------------------------

        if (
            character == "'"
            and not in_double_quote
        ):

            in_single_quote = (
                not in_single_quote
            )

            index += 1

            continue

        # -----------------------------------------
        # Double quote
        # -----------------------------------------

        if (
            character == '"'
            and not in_single_quote
        ):

            in_double_quote = (
                not in_double_quote
            )

            index += 1

            continue

        # -----------------------------------------
        # Comment marker
        # -----------------------------------------

        if (
            not in_single_quote
            and not in_double_quote
            and line.startswith(
                marker,
                index,
            )
        ):

            return index

        index += 1

    return -1


# =========================================================
# BLOCK COMMENTS
# =========================================================

def scan_block_comments(
    source: str,
    language: str,
):
    """
    Detect /* ... */ comments.
    """

    issues = []

    pattern = re.compile(
        r"/\*(.*?)\*/",
        re.DOTALL,
    )

    for match in pattern.finditer(
        source
    ):

        comment = match.group(
            1
        ).strip()

        if not comment:
            continue

        line_number = (
            source[
                :match.start()
            ].count("\n")
            + 1
        )

        issue = create_issue(
            comment,
            line_number,
            language,
        )

        if issue is not None:

            issues.append(
                issue
            )

    return issues


# =========================================================
# HTML COMMENTS
# =========================================================

def scan_html_comments(
    source: str,
    language: str,
):
    """
    Detect HTML comments.

    Example:

        <!-- TODO: improve UI -->
    """

    issues = []

    pattern = re.compile(
        r"<!--(.*?)-->",
        re.DOTALL,
    )

    for match in pattern.finditer(
        source
    ):

        comment = match.group(
            1
        ).strip()

        if not comment:
            continue

        line_number = (
            source[
                :match.start()
            ].count("\n")
            + 1
        )

        issue = create_issue(
            comment,
            line_number,
            language,
        )

        if issue is not None:

            issues.append(
                issue
            )

    return issues


# =========================================================
# CSS / SCSS / SASS / LESS
# =========================================================

def scan_css_comments(
    source: str,
    language: str,
):
    """
    Detect CSS-style block comments.
    """

    return scan_block_comments(
        source,
        language,
    )


# =========================================================
# MAIN COMMENT SCANNER
# =========================================================

def scan_comments(
    file_path: str,
):
    """
    Multi-language comment analyzer.

    Supported:

    Python
    JavaScript
    TypeScript
    Java
    Kotlin
    C
    C++
    C#
    Go
    Rust
    Swift
    Dart
    PHP
    Ruby
    HTML
    CSS
    SCSS
    Sass
    Less
    SQL
    Shell
    PowerShell
    R
    Perl
    Scala
    Groovy
    """

    source = read_source(
        file_path
    )

    if not source:

        return []

    language = detect_language(
        file_path
    )

    # =====================================================
    # Python
    # =====================================================

    if language == "Python":

        return scan_python_comments(
            source,
            language,
        )

    # =====================================================
    # JavaScript / TypeScript / Java / C++ etc.
    # =====================================================

    if language in (
        SLASH_COMMENT_LANGUAGES
    ):

        issues = []

        # Single-line //
        issues.extend(
            scan_line_comments(
                source,
                language,
                "//",
            )
        )

        # Multi-line /* */
        issues.extend(
            scan_block_comments(
                source,
                language,
            )
        )

        return issues

    # =====================================================
    # Python-style # comments
    # =====================================================

    if language in (
        HASH_COMMENT_LANGUAGES
    ):

        return scan_line_comments(
            source,
            language,
            "#",
        )

    # =====================================================
    # SQL
    # =====================================================

    if language in (
        SQL_COMMENT_LANGUAGES
    ):

        issues = []

        # SQL -- comments
        issues.extend(
            scan_line_comments(
                source,
                language,
                "--",
            )
        )

        # SQL /* */ comments
        issues.extend(
            scan_block_comments(
                source,
                language,
            )
        )

        return issues

    # =====================================================
    # HTML
    # =====================================================

    if language == "HTML":

        return scan_html_comments(
            source,
            language,
        )

    # =====================================================
    # CSS / SCSS / Sass / Less
    # =====================================================

    if language in {
        "CSS",
        "SCSS",
        "Sass",
        "Less",
    }:

        return scan_css_comments(
            source,
            language,
        )

    return []