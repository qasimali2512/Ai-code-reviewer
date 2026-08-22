import re
import io
import tokenize
from pathlib import Path


# =========================================================
# LANGUAGE EXTENSIONS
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

    # Other languages
    ".go": "Go",
    ".rs": "Rust",
    ".php": "PHP",
    ".rb": "Ruby",
    ".swift": "Swift",
    ".dart": "Dart",
    ".lua": "Lua",
    ".r": "R",
    ".pl": "Perl",
    ".pm": "Perl",

    # Shell
    ".sh": "Shell",
    ".bash": "Shell",
    ".zsh": "Shell",
    ".ps1": "PowerShell",

    # SQL
    ".sql": "SQL",

    # Web
    ".html": "HTML",
    ".htm": "HTML",
    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",
}


# =========================================================
# FILE READER
# =========================================================

def read_source(
    file_path: str,
):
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
# LANGUAGE DETECTION
# =========================================================

def detect_language(
    file_path: str,
):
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
# LINE NUMBER
# =========================================================

def get_line_number(
    source: str,
    position: int,
):
    """
    Convert character position
    into source line number.
    """

    return (
        source[:position].count("\n")
        + 1
    )


# =========================================================
# CREATE ISSUE
# =========================================================

def create_issue(
    issue_type: str,
    language: str,
    line: int,
    severity: str,
    message: str,
    recommendation: str,
    secret_type=None,
):
    """
    Create a standardized security issue.
    """

    issue = {
        "type": issue_type,
        "language": language,
        "line": line,
        "severity": severity,
        "message": message,
        "recommendation": recommendation,
    }

    if secret_type:
        issue["secret_type"] = (
            secret_type
        )

    return issue


# =========================================================
# HARD-CODED SECRET PATTERNS
# =========================================================

SECRET_PATTERNS = [

    # -----------------------------------------------------
    # API Key
    # -----------------------------------------------------

    (
        "api_key",
        re.compile(
            r"""
            \b
            (?:api[_-]?key|apikey)
            \s*
            (?:=|:)
            \s*
            ["']
            (?!\s*$)
            [^"'\r\n]{8,}
            ["']
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # Secret
    # -----------------------------------------------------

    (
        "secret",
        re.compile(
            r"""
            \b
            (?:secret|client[_-]?secret)
            \s*
            (?:=|:)
            \s*
            ["']
            [^"'\r\n]{8,}
            ["']
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # Password
    # -----------------------------------------------------

    (
        "password",
        re.compile(
            r"""
            \b
            (?:password|passwd|pwd)
            \s*
            (?:=|:)
            \s*
            ["']
            [^"'\r\n]{4,}
            ["']
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # Token
    # -----------------------------------------------------

    (
        "token",
        re.compile(
            r"""
            \b
            (?:
                token
                |
                access[_-]?token
                |
                auth[_-]?token
                |
                bearer[_-]?token
            )
            \s*
            (?:=|:)
            \s*
            ["']
            [^"'\r\n]{8,}
            ["']
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # AWS Access Key
    # -----------------------------------------------------

    (
        "aws_access_key",
        re.compile(
            r"""
            \b
            AKIA[0-9A-Z]{16}
            \b
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # GitHub Token
    # -----------------------------------------------------

    (
        "github_token",
        re.compile(
            r"""
            \b
            gh[pousr]_[A-Za-z0-9_]{20,}
            \b
            """,
            re.VERBOSE,
        ),
    ),

    # -----------------------------------------------------
    # Private Key
    # -----------------------------------------------------

    (
        "private_key",
        re.compile(
            r"""
            -----BEGIN
            (?:
                RSA
                |
                EC
                |
                OPENSSH
                |
                DSA
            )?
            PRIVATE KEY-----
            """,
            re.IGNORECASE
            | re.VERBOSE,
        ),
    ),
]


# =========================================================
# DUPLICATE CHECK
# =========================================================

def add_issue_once(
    issues: list,
    issue: dict,
):
    """
    Prevent duplicate issues from being added.
    """

    key = (
        issue.get("type"),
        issue.get("line"),
        issue.get("message"),
    )

    for existing in issues:

        existing_key = (
            existing.get("type"),
            existing.get("line"),
            existing.get("message"),
        )

        if existing_key == key:
            return

    issues.append(
        issue
    )


# =========================================================
# SECRET SCANNER
# =========================================================

def scan_hardcoded_secrets(
    source: str,
    language: str,
):
    """
    Detect common hardcoded secrets.
    """

    issues = []

    for secret_type, pattern in (
        SECRET_PATTERNS
    ):

        for match in pattern.finditer(
            source
        ):

            line_number = (
                get_line_number(
                    source,
                    match.start(),
                )
            )

            issue = create_issue(
                issue_type="hardcoded_secret",
                language=language,
                line=line_number,
                severity="high",
                message=(
                    f"Possible hardcoded "
                    f"{secret_type} detected."
                ),
                recommendation=(
                    "Move secrets to environment "
                    "variables or a secure secret "
                    "manager."
                ),
                secret_type=secret_type,
            )

            add_issue_once(
                issues,
                issue,
            )

    return issues


# =========================================================
# PYTHON SECURITY
# =========================================================

def _mask_comments_and_strings(
    source: str,
) -> str:
    """
    Return a copy of `source` where the CONTENTS of Python
    comments and string/docstring literals are blanked out
    with spaces — same length, same line/column layout as
    the original — so regex security checks only ever match
    REAL executable code.

    WHY THIS EXISTS:

    Without this, a docstring like:

        \"\"\"Run a Git command safely without shell=True.\"\"\"

    gets flagged as a real `shell=True` vulnerability, even
    though it's explaining the opposite. And when this
    project analyzes its OWN source code, the regex pattern
    used to detect eval()/exec() calls — which necessarily
    contains the literal text "exec(" — matches itself and
    reports a false "dangerous dynamic execution" issue on
    its own definition.

    Real vulnerable code is never written inside a comment or
    a string literal, so blanking them out only removes false
    positives — it can never hide a genuine issue.

    Because the returned string is the exact same length and
    line layout as the input, `get_line_number(source, offset)`
    still works correctly against the ORIGINAL source.
    """

    try:

        tokens = tokenize.generate_tokens(
            io.StringIO(source).readline
        )

        line_chars = [
            list(line)
            for line in source.splitlines(keepends=True)
        ]

        def _blank(row, col_start, col_end):

            line = line_chars[row]

            for col in range(
                col_start,
                min(col_end, len(line)),
            ):

                if line[col] != "\n":
                    line[col] = " "

        for tok in tokens:

            if tok.type not in (
                tokenize.COMMENT,
                tokenize.STRING,
            ):
                continue

            start_row, start_col = tok.start
            end_row, end_col = tok.end

            start_row -= 1
            end_row -= 1

            if start_row == end_row:

                _blank(
                    start_row,
                    start_col,
                    end_col,
                )

            else:

                _blank(
                    start_row,
                    start_col,
                    len(line_chars[start_row]),
                )

                for row in range(
                    start_row + 1,
                    end_row,
                ):

                    _blank(
                        row,
                        0,
                        len(line_chars[row]),
                    )

                _blank(
                    end_row,
                    0,
                    end_col,
                )

        return "".join(
            "".join(line)
            for line in line_chars
        )

    except Exception:

        # tokenize can fail on syntactically broken /
        # partial source — fall back to the raw source
        # instead of crashing the whole analysis.

        return source


def scan_python_security(
    source: str,
    language: str,
):
    """
    Python-specific security checks.
    """

    issues = []

    # =====================================================
    # Match against a MASKED copy of the source where the
    # contents of comments and string/docstring literals are
    # blanked out (same length/layout, so line numbers still
    # line up perfectly).
    #
    # WHY: without this, a docstring that explains
    # "runs safely without shell=True" gets flagged as if it
    # WERE a real shell=True call, and — when this project
    # analyzes its own source — this very regex definition
    # (which contains the literal text "exec(") flags itself
    # as dangerous dynamic execution. Real vulnerable code is
    # never written inside a comment or string, so masking
    # them out only removes false positives.
    # =====================================================

    search_source = _mask_comments_and_strings(
        source
    )

    patterns = [

        # -------------------------------------------------
        # eval / exec
        # -------------------------------------------------

        (
            "dangerous_dynamic_execution",
            r"\b(?:eval|exec)\s*\(",
            "high",
            "Dynamic code execution detected.",
            (
                "Avoid eval()/exec() when processing "
                "untrusted input."
            ),
        ),

        # -------------------------------------------------
        # shell=True
        # -------------------------------------------------

        (
            "shell_injection_risk",
            r"\bshell\s*=\s*True\b",
            "high",
            "subprocess call with shell=True detected.",
            (
                "Avoid shell=True when processing "
                "untrusted input and prefer passing "
                "arguments as a list."
            ),
        ),

        # -------------------------------------------------
        # pickle
        # -------------------------------------------------

        (
            "unsafe_deserialization",
            r"\bpickle\.(?:load|loads)\s*\(",
            "high",
            "Unsafe pickle deserialization detected.",
            (
                "Do not deserialize untrusted data "
                "with pickle."
            ),
        ),

        # -------------------------------------------------
        # yaml.load
        # -------------------------------------------------

        (
            "unsafe_yaml_load",
            r"\byaml\.load\s*\(",
            "high",
            "Potentially unsafe yaml.load() detected.",
            (
                "Use yaml.safe_load() when processing "
                "untrusted YAML."
            ),
        ),

        # -------------------------------------------------
        # os.system
        # -------------------------------------------------

        (
            "command_execution",
            r"\bos\.system\s*\(",
            "high",
            "os.system() command execution detected.",
            (
                "Prefer subprocess with safe argument "
                "handling and avoid passing untrusted "
                "input to shell commands."
            ),
        ),
    ]

    for (
        issue_type,
        pattern,
        severity,
        message,
        recommendation,
    ) in patterns:

        for match in re.finditer(
            pattern,
            search_source,
            re.IGNORECASE,
        ):

            line_number = (
                get_line_number(
                    source,
                    match.start(),
                )
            )

            issue = create_issue(
                issue_type=issue_type,
                language=language,
                line=line_number,
                severity=severity,
                message=message,
                recommendation=recommendation,
            )

            add_issue_once(
                issues,
                issue,
            )

    return issues


# =========================================================
# JAVASCRIPT / TYPESCRIPT SECURITY
# =========================================================

def scan_javascript_security(
    source: str,
    language: str,
):
    """
    JavaScript / TypeScript security checks.
    """

    issues = []

    patterns = [

        # -------------------------------------------------
        # eval
        # -------------------------------------------------

        (
            "dangerous_eval",
            r"\beval\s*\(",
            "high",
            "Use of eval() detected.",
            (
                "Avoid eval() and use safer "
                "alternatives."
            ),
        ),

        # -------------------------------------------------
        # Function constructor
        # -------------------------------------------------

        (
            "dynamic_function",
            r"\bnew\s+Function\s*\(",
            "high",
            "Dynamic Function constructor detected.",
            (
                "Avoid dynamically constructing "
                "executable JavaScript."
            ),
        ),

        # -------------------------------------------------
        # innerHTML
        # -------------------------------------------------

        (
            "unsafe_html_injection",
            r"\.innerHTML\s*=",
            "high",
            "Direct innerHTML assignment detected.",
            (
                "Avoid inserting untrusted data with "
                "innerHTML. Prefer textContent or "
                "properly sanitized HTML."
            ),
        ),

        # -------------------------------------------------
        # document.write
        # -------------------------------------------------

        (
            "unsafe_document_write",
            r"\bdocument\.write\s*\(",
            "medium",
            "document.write() detected.",
            (
                "Avoid document.write() and use "
                "safer DOM APIs."
            ),
        ),

        # -------------------------------------------------
        # React dangerouslySetInnerHTML
        # -------------------------------------------------

        (
            "dangerous_html",
            r"\bdangerouslySetInnerHTML\b",
            "high",
            "dangerouslySetInnerHTML detected.",
            (
                "Ensure HTML is strictly sanitized "
                "before rendering untrusted content."
            ),
        ),

        # -------------------------------------------------
        # child_process exec
        # -------------------------------------------------

        (
            "command_injection_risk",
            r"\b(?:exec|execSync)\s*\(",
            "high",
            "Potential command execution detected.",
            (
                "Avoid passing untrusted input to "
                "command execution functions."
            ),
        ),
    ]

    for (
        issue_type,
        pattern,
        severity,
        message,
        recommendation,
    ) in patterns:

        for match in re.finditer(
            pattern,
            source,
            re.IGNORECASE,
        ):

            line_number = (
                get_line_number(
                    source,
                    match.start(),
                )
            )

            issue = create_issue(
                issue_type=issue_type,
                language=language,
                line=line_number,
                severity=severity,
                message=message,
                recommendation=recommendation,
            )

            add_issue_once(
                issues,
                issue,
            )

    return issues


# =========================================================
# SQL SECURITY
# =========================================================

def scan_sql_security(
    source: str,
    language: str,
):
    """
    SQL security checks.
    """

    issues = []

    # -----------------------------------------------------
    # Suspicious string concatenation
    # -----------------------------------------------------

    pattern = re.compile(
        r"""
        (?:
            SELECT
            |
            INSERT
            |
            UPDATE
            |
            DELETE
        )
        .*?
        (?:
            \+
            |
            \|\|
            |
            CONCAT\s*\(
        )
        """,
        re.IGNORECASE
        | re.DOTALL
        | re.VERBOSE,
    )

    for match in pattern.finditer(
        source
    ):

        line_number = (
            get_line_number(
                source,
                match.start(),
            )
        )

        issue = create_issue(
            issue_type="dynamic_sql",
            language=language,
            line=line_number,
            severity="high",
            message=(
                "Potentially unsafe dynamic "
                "SQL detected."
            ),
            recommendation=(
                "Use parameterized queries or "
                "prepared statements instead of "
                "string concatenation."
            ),
        )

        add_issue_once(
            issues,
            issue,
        )

    return issues


# =========================================================
# HTML SECURITY
# =========================================================

def scan_html_security(
    source: str,
    language: str,
):
    """
    Basic HTML security checks.
    """

    issues = []

    # -----------------------------------------------------
    # Inline JavaScript
    # -----------------------------------------------------

    inline_event_pattern = re.compile(
        r"\bon[a-z]+\s*=",
        re.IGNORECASE,
    )

    for match in inline_event_pattern.finditer(
        source
    ):

        line_number = (
            get_line_number(
                source,
                match.start(),
            )
        )

        issue = create_issue(
            issue_type="inline_javascript",
            language=language,
            line=line_number,
            severity="medium",
            message=(
                "Inline JavaScript event handler detected."
            ),
            recommendation=(
                "Prefer external JavaScript handlers "
                "instead of inline event attributes."
            ),
        )

        add_issue_once(
            issues,
            issue,
        )

    # -----------------------------------------------------
    # javascript: URL
    # -----------------------------------------------------

    javascript_url = re.compile(
        r"""(?:href|src)\s*=\s*
        ["']\s*javascript:""",
        re.IGNORECASE
        | re.VERBOSE,
    )

    for match in javascript_url.finditer(
        source
    ):

        line_number = (
            get_line_number(
                source,
                match.start(),
            )
        )

        issue = create_issue(
            issue_type="javascript_url",
            language=language,
            line=line_number,
            severity="high",
            message=(
                "javascript: URL detected."
            ),
            recommendation=(
                "Avoid javascript: URLs and use "
                "normal event handlers."
            ),
        )

        add_issue_once(
            issues,
            issue,
        )

    return issues


# =========================================================
# PHP SECURITY
# =========================================================

def scan_php_security(
    source: str,
    language: str,
):
    """
    PHP-specific security checks.
    """

    issues = []

    patterns = [

        (
            "dangerous_eval",
            r"\beval\s*\(",
            "high",
            "PHP eval() detected.",
            (
                "Avoid eval() and dynamic execution "
                "of untrusted input."
            ),
        ),

        (
            "command_execution",
            r"\b(?:system|shell_exec|exec|passthru)\s*\(",
            "high",
            "PHP command execution function detected.",
            (
                "Avoid passing untrusted input to "
                "system command execution functions."
            ),
        ),

        (
            "unsafe_include",
            r"\b(?:include|require)(?:_once)?\s*\(",
            "medium",
            "Dynamic PHP include/require detected.",
            (
                "Ensure include paths cannot be "
                "controlled by untrusted input."
            ),
        ),
    ]

    for (
        issue_type,
        pattern,
        severity,
        message,
        recommendation,
    ) in patterns:

        for match in re.finditer(
            pattern,
            source,
            re.IGNORECASE,
        ):

            line_number = (
                get_line_number(
                    source,
                    match.start(),
                )
            )

            issue = create_issue(
                issue_type=issue_type,
                language=language,
                line=line_number,
                severity=severity,
                message=message,
                recommendation=recommendation,
            )

            add_issue_once(
                issues,
                issue,
            )

    return issues


# =========================================================
# SHELL SECURITY
# =========================================================

def scan_shell_security(
    source: str,
    language: str,
):
    """
    Shell-specific security checks.
    """

    issues = []

    patterns = [

        (
            "unsafe_curl",
            r"\bcurl\b.*\|\s*(?:sh|bash)",
            "high",
            "Remote script execution pattern detected.",
            (
                "Avoid piping downloaded scripts "
                "directly into a shell."
            ),
        ),

        (
            "unsafe_wget",
            r"\bwget\b.*\|\s*(?:sh|bash)",
            "high",
            "Remote script execution pattern detected.",
            (
                "Avoid piping downloaded scripts "
                "directly into a shell."
            ),
        ),
    ]

    for (
        issue_type,
        pattern,
        severity,
        message,
        recommendation,
    ) in patterns:

        for match in re.finditer(
            pattern,
            source,
            re.IGNORECASE,
        ):

            line_number = (
                get_line_number(
                    source,
                    match.start(),
                )
            )

            issue = create_issue(
                issue_type=issue_type,
                language=language,
                line=line_number,
                severity=severity,
                message=message,
                recommendation=recommendation,
            )

            add_issue_once(
                issues,
                issue,
            )

    return issues


# =========================================================
# MAIN SECURITY SCANNER
# =========================================================

def scan_security(
    file_path: str,
):
    """
    Multi-language security scanner.

    Detects:

    - Hardcoded secrets
    - API keys
    - Passwords
    - Tokens
    - AWS keys
    - GitHub tokens
    - Private keys

    Language-specific checks:

    Python:
        eval
        exec
        shell=True
        pickle
        yaml.load
        os.system

    JavaScript / TypeScript:
        eval
        Function()
        innerHTML
        document.write
        dangerouslySetInnerHTML
        command execution

    SQL:
        dynamic SQL

    HTML:
        inline JavaScript
        javascript: URLs

    PHP:
        eval
        command execution
        dynamic include

    Shell:
        remote script execution
    """

    source = read_source(
        file_path
    )

    if not source:
        return []

    language = detect_language(
        file_path
    )

    issues = []

    # =====================================================
    # COMMON SECRET SCANNER
    # =====================================================

    issues.extend(
        scan_hardcoded_secrets(
            source,
            language,
        )
    )

    # =====================================================
    # PYTHON
    # =====================================================

    if language == "Python":

        issues.extend(
            scan_python_security(
                source,
                language,
            )
        )

    # =====================================================
    # JAVASCRIPT / TYPESCRIPT
    # =====================================================

    elif language in {
        "JavaScript",
        "TypeScript",
    }:

        issues.extend(
            scan_javascript_security(
                source,
                language,
            )
        )

    # =====================================================
    # SQL
    # =====================================================

    elif language == "SQL":

        issues.extend(
            scan_sql_security(
                source,
                language,
            )
        )

    # =====================================================
    # HTML
    # =====================================================

    elif language == "HTML":

        issues.extend(
            scan_html_security(
                source,
                language,
            )
        )

    # =====================================================
    # PHP
    # =====================================================

    elif language == "PHP":

        issues.extend(
            scan_php_security(
                source,
                language,
            )
        )

    # =====================================================
    # SHELL
    # =====================================================

    elif language in {
        "Shell",
        "PowerShell",
    }:

        issues.extend(
            scan_shell_security(
                source,
                language,
            )
        )

    # =====================================================
    # REMOVE DUPLICATES
    # =====================================================

    unique_issues = []

    for issue in issues:

        add_issue_once(
            unique_issues,
            issue,
        )

    # =====================================================
    # SORT BY LINE
    # =====================================================

    unique_issues.sort(
        key=lambda issue: (
            issue.get(
                "line",
                0,
            ),
            issue.get(
                "severity",
                "",
            ),
        )
    )

    return unique_issues