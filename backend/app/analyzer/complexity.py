import ast
import re
from pathlib import Path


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

    # Web
    ".html": "HTML",
    ".htm": "HTML",

    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",

    # Other
    ".sql": "SQL",
    ".sh": "Shell",
    ".bash": "Shell",
}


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
# DETECT LANGUAGE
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
# PYTHON COMPLEXITY
# =========================================================

def calculate_python_complexity(
    source: str,
):
    """
    Calculate Python cyclomatic-style
    complexity using Python AST.
    """

    try:

        tree = ast.parse(
            source
        )

    except Exception:

        return {
            "complexity": 0,
            "functions": 0,
        }

    complexity = 1
    functions = 0

    for node in ast.walk(tree):

        # -----------------------------------------
        # Conditions
        # -----------------------------------------

        if isinstance(
            node,
            (
                ast.If,
                ast.IfExp,
            ),
        ):

            complexity += 1

        # -----------------------------------------
        # Loops
        # -----------------------------------------

        elif isinstance(
            node,
            (
                ast.For,
                ast.AsyncFor,
                ast.While,
            ),
        ):

            complexity += 1

        # -----------------------------------------
        # Exception handling
        # -----------------------------------------

        elif isinstance(
            node,
            ast.Try,
        ):

            # Each except branch adds a path.
            complexity += len(
                node.handlers
            )

        # -----------------------------------------
        # Boolean expressions
        # -----------------------------------------

        elif isinstance(
            node,
            ast.BoolOp,
        ):

            complexity += (
                len(node.values) - 1
            )

        # -----------------------------------------
        # Functions
        # -----------------------------------------

        elif isinstance(
            node,
            (
                ast.FunctionDef,
                ast.AsyncFunctionDef,
            ),
        ):

            functions += 1

    return {
        "complexity": complexity,
        "functions": functions,
    }


# =========================================================
# REMOVE STRINGS FROM SOURCE LINE
# =========================================================

def remove_strings(
    line: str,
):
    """
    Remove common quoted strings before
    regex-based complexity analysis.

    This reduces false positives such as:

        text = "if (something)"
    """

    try:

        return re.sub(
            r"""
            "(?:\\.|[^"\\])*"
            |
            '(?:\\.|[^'\\])*'
            |
            `(?:\\.|[^`\\])*`
            """,
            "",
            line,
            flags=re.VERBOSE,
        )

    except Exception:

        return line


# =========================================================
# C-LIKE COMPLEXITY
# =========================================================

def calculate_c_like_complexity(
    source: str,
):
    """
    Complexity estimation for:

    Java
    Kotlin
    C
    C++
    C#
    Go
    Rust
    Swift
    Dart
    """

    complexity = 1
    functions = 0

    lines = source.splitlines()

    for line in lines:

        stripped = remove_strings(
            line.strip()
        )

        if not stripped:
            continue

        # -----------------------------------------
        # Conditions
        # -----------------------------------------

        # Count if only when it is not
        # an "else if" branch.
        if re.search(
            r"\bif\s*\(",
            stripped,
        ):

            if not re.search(
                r"\belse\s+if\s*\(",
                stripped,
            ):

                complexity += 1

        # else if = one additional branch
        if re.search(
            r"\belse\s+if\s*\(",
            stripped,
        ):

            complexity += 1

        # -----------------------------------------
        # Loops
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\bfor\s*\(",
                stripped,
            )
        )

        complexity += len(
            re.findall(
                r"\bwhile\s*\(",
                stripped,
            )
        )

        # -----------------------------------------
        # Switch cases
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\bcase\b",
                stripped,
            )
        )

        # -----------------------------------------
        # Boolean operators
        # -----------------------------------------

        complexity += stripped.count(
            "&&"
        )

        complexity += stripped.count(
            "||"
        )

        # -----------------------------------------
        # Function detection
        # -----------------------------------------

        if is_c_like_function(
            stripped
        ):

            functions += 1

    return {
        "complexity": complexity,
        "functions": functions,
    }


# =========================================================
# C-LIKE FUNCTION DETECTION
# =========================================================

def is_c_like_function(
    line: str,
):
    """
    Detect common C-like function declarations.

    Examples:

        int add(int a, int b) {
        public void test() {
        async Task load() {
        func main() {
        fn calculate() {
    """

    # Don't count control structures
    if re.match(
        r"^\s*(?:if|else|for|while|switch|catch|"
        r"try|do)\b",
        line,
    ):

        return False

    # Go / Rust style functions
    if re.search(
        r"\b(?:func|fn)\s+\w+\s*\(",
        line,
    ):

        return True

    # Common C-like declaration
    pattern = re.compile(
        r"""
        ^
        (?:
            public\s+
            |private\s+
            |protected\s+
            |internal\s+
            |static\s+
            |async\s+
            |virtual\s+
            |override\s+
            |inline\s+
            |extern\s+
            |final\s+
        )*

        (?:
            [A-Za-z_][\w:<>,\[\].?]*
            \s+
        )+

        [A-Za-z_]\w*

        \s*
        \(
        """,
        re.VERBOSE,
    )

    return bool(
        pattern.search(line)
    )


# =========================================================
# JAVASCRIPT / TYPESCRIPT
# =========================================================

def calculate_javascript_complexity(
    source: str,
):
    """
    Complexity estimation for:

    JavaScript
    JSX
    TypeScript
    TSX
    """

    complexity = 1
    functions = 0

    lines = source.splitlines()

    for line in lines:

        stripped = remove_strings(
            line.strip()
        )

        if not stripped:
            continue

        # -----------------------------------------
        # if / else if
        # -----------------------------------------

        if re.search(
            r"\bif\s*\(",
            stripped,
        ):

            complexity += 1

        # -----------------------------------------
        # Ternary
        # -----------------------------------------

        # Count actual ternary ? but avoid
        # optional chaining ?.
        ternaries = re.findall(
            r"\?(?!=|\.)",
            stripped,
        )

        complexity += len(
            ternaries
        )

        # -----------------------------------------
        # Loops
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\bfor\s*\(",
                stripped,
            )
        )

        complexity += len(
            re.findall(
                r"\bwhile\s*\(",
                stripped,
            )
        )

        # -----------------------------------------
        # Switch cases
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\bcase\b",
                stripped,
            )
        )

        # -----------------------------------------
        # Logical operators
        # -----------------------------------------

        complexity += stripped.count(
            "&&"
        )

        complexity += stripped.count(
            "||"
        )

        # -----------------------------------------
        # Function declaration
        # -----------------------------------------

        if re.search(
            r"\bfunction\s+\w+\s*\(",
            stripped,
        ):

            functions += 1

            continue

        # -----------------------------------------
        # Arrow function
        # -----------------------------------------

        if re.search(
            r"""
            \b
            (?:const|let|var)
            \s+
            [A-Za-z_$][\w$]*
            \s*
            =
            \s*
            (?:async\s*)?
            (?:\([^)]*\)|[A-Za-z_$][\w$]*)
            \s*
            =>
            """,
            stripped,
            re.VERBOSE,
        ):

            functions += 1

            continue

        # -----------------------------------------
        # Method definition
        # -----------------------------------------

        if is_javascript_method(
            stripped
        ):

            functions += 1

    return {
        "complexity": complexity,
        "functions": functions,
    }


# =========================================================
# JAVASCRIPT METHOD DETECTION
# =========================================================

def is_javascript_method(
    line: str,
):
    """
    Detect common JavaScript/TypeScript
    class/object methods.

    Avoids counting:

        if (...)
        for (...)
        while (...)
    """

    if re.match(
        r"^(?:if|else|for|while|switch|catch|"
        r"with)\b",
        line,
    ):

        return False

    pattern = re.compile(
        r"""
        ^
        (?:
            async\s+
            |get\s+
            |set\s+
            |static\s+
        )?

        [A-Za-z_$][\w$]*
        \s*
        \(
        """,
        re.VERBOSE,
    )

    return bool(
        pattern.search(line)
    )


# =========================================================
# HTML COMPLEXITY
# =========================================================

def calculate_html_complexity(
    source: str,
):
    """
    HTML does not have traditional
    cyclomatic complexity.

    We therefore return a structural
    complexity based on HTML elements.
    """

    tags = re.findall(
        r"<([A-Za-z][A-Za-z0-9]*)\b",
        source,
    )

    unique_tags = set(
        tag.lower()
        for tag in tags
    )

    return {
        "complexity": len(tags),
        "functions": 0,
        "metric": "html_structure",
        "elements": len(tags),
        "unique_elements": len(
            unique_tags
        ),
    }


# =========================================================
# CSS COMPLEXITY
# =========================================================

def calculate_css_complexity(
    source: str,
):
    """
    CSS does not have traditional
    cyclomatic complexity.

    We return structural complexity
    based on selectors/rules.
    """

    selectors = re.findall(
        r"[^{}]+\{",
        source,
    )

    return {
        "complexity": len(
            selectors
        ),
        "functions": 0,
        "metric": "css_structure",
        "rules": len(
            selectors
        ),
    }


# =========================================================
# GENERIC COMPLEXITY
# =========================================================

def calculate_generic_complexity(
    source: str,
):
    """
    Generic fallback for languages
    without a dedicated analyzer.
    """

    complexity = 1
    functions = 0

    for line in source.splitlines():

        stripped = remove_strings(
            line.strip()
        )

        if not stripped:
            continue

        # -----------------------------------------
        # Conditions
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\b(if|unless|when)\b",
                stripped,
            )
        )

        # -----------------------------------------
        # Loops
        # -----------------------------------------

        complexity += len(
            re.findall(
                r"\b(for|while|loop)\b",
                stripped,
            )
        )

        # -----------------------------------------
        # Boolean operators
        # -----------------------------------------

        complexity += stripped.count(
            "&&"
        )

        complexity += stripped.count(
            "||"
        )

        # -----------------------------------------
        # Generic functions
        # -----------------------------------------

        if re.search(
            r"\b(?:def|fn|func|function)\s+\w+",
            stripped,
        ):

            functions += 1

    return {
        "complexity": complexity,
        "functions": functions,
    }


# =========================================================
# MAIN FUNCTION
# =========================================================

def calculate_complexity(
    file_path: str,
):
    """
    Calculate complexity based on
    detected programming language.
    """

    source = read_source(
        file_path
    )

    language = detect_language(
        file_path
    )

    if not source:

        return {
            "complexity": 0,
            "functions": 0,
            "language": language,
        }

    # -----------------------------------------
    # Python
    # -----------------------------------------

    if language == "Python":

        result = calculate_python_complexity(
            source
        )

    # -----------------------------------------
    # JavaScript / TypeScript
    # -----------------------------------------

    elif language in {
        "JavaScript",
        "TypeScript",
    }:

        result = calculate_javascript_complexity(
            source
        )

    # -----------------------------------------
    # C-like languages
    # -----------------------------------------

    elif language in {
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
    }:

        result = calculate_c_like_complexity(
            source
        )

    # -----------------------------------------
    # HTML
    # -----------------------------------------

    elif language == "HTML":

        result = calculate_html_complexity(
            source
        )

    # -----------------------------------------
    # CSS
    # -----------------------------------------

    elif language in {
        "CSS",
        "SCSS",
        "Sass",
        "Less",
    }:

        result = calculate_css_complexity(
            source
        )

    # -----------------------------------------
    # Other languages
    # -----------------------------------------

    else:

        result = calculate_generic_complexity(
            source
        )

    result["language"] = language

    return result