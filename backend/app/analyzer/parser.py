import re
import ast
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

    # Shell
    ".sh": "Shell",
    ".bash": "Shell",
    ".zsh": "Shell",
    ".ps1": "PowerShell",

    # SQL
    ".sql": "SQL",

    # Other
    ".pl": "Perl",
    ".pm": "Perl",
    ".ex": "Elixir",
    ".exs": "Elixir",
    ".sol": "Solidity",
    ".groovy": "Groovy",

    # Data / configuration
    ".json": "JSON",
    ".yaml": "YAML",
    ".yml": "YAML",
    ".xml": "XML",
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

    return LANGUAGE_EXTENSIONS.get(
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

    path = Path(file_path)

    try:
        return path.read_text(
            encoding="utf-8",
            errors="ignore",
        )

    except Exception:
        return ""


# =========================================================
# COUNT LINES
# =========================================================

def count_lines(source: str):
    """
    Count source lines.
    """

    return len(
        source.splitlines()
    )


# =========================================================
# PYTHON PARSER
# =========================================================

def parse_python_file(
    file_path: str,
):
    """
    Parse Python using Python AST.

    Detects:

    - Functions
    - Async functions
    - Classes
    - Imports
    - Line count
    """

    source = read_source(
        file_path
    )

    try:

        tree = ast.parse(
            source
        )

    except SyntaxError as error:

        return {
            "success": False,
            "language": "Python",
            "error": str(error),
            "syntax_error": {
                "message": error.msg,
                "line": error.lineno,
                "column": error.offset,
                "text": (
                    error.text.strip()
                    if error.text
                    else None
                ),
            },
            "lines": count_lines(
                source
            ),
            "functions": [],
            "classes": [],
            "imports": [],
        }

    functions = []
    classes = []
    imports = []

    for node in ast.walk(tree):

        # -------------------------------------------------
        # Functions
        # -------------------------------------------------

        if isinstance(
            node,
            (
                ast.FunctionDef,
                ast.AsyncFunctionDef,
            ),
        ):

            functions.append(
                {
                    "name": node.name,
                    "line": node.lineno,
                    "arguments": len(
                        node.args.args
                    ),
                }
            )

        # -------------------------------------------------
        # Classes
        # -------------------------------------------------

        elif isinstance(
            node,
            ast.ClassDef,
        ):

            classes.append(
                {
                    "name": node.name,
                    "line": node.lineno,
                }
            )

        # -------------------------------------------------
        # import module
        # -------------------------------------------------

        elif isinstance(
            node,
            ast.Import,
        ):

            for alias in node.names:

                imports.append(
                    alias.name
                )

        # -------------------------------------------------
        # from module import ...
        # -------------------------------------------------

        elif isinstance(
            node,
            ast.ImportFrom,
        ):

            if node.module:

                imports.append(
                    node.module
                )

    return {
        "success": True,
        "language": "Python",
        "lines": count_lines(
            source
        ),
        "functions": functions,
        "classes": classes,
        "imports": imports,
    }


# =========================================================
# JAVASCRIPT / TYPESCRIPT
# =========================================================

def parse_javascript_file(
    file_path: str,
    language: str,
):
    """
    Parse JavaScript / TypeScript.

    Detects:

    - Regular functions
    - Arrow functions
    - Classes
    - ES imports
    - require()
    """

    source = read_source(
        file_path
    )

    functions = []
    classes = []
    imports = []

    lines = source.splitlines()

    for line_number, line in enumerate(
        lines,
        start=1,
    ):

        clean_line = remove_strings(
            line
        )

        # -------------------------------------------------
        # function name()
        # -------------------------------------------------

        match = re.search(
            r"\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)",
            clean_line,
        )

        if match:

            functions.append(
                {
                    "name": match.group(1),
                    "line": line_number,
                    "arguments": count_arguments(
                        match.group(2)
                    ),
                }
            )

        # -------------------------------------------------
        # Arrow function
        #
        # const add = (a, b) => ...
        # const test = x => ...
        # -------------------------------------------------

        arrow_match = re.search(
            r"\b(?:const|let|var)\s+"
            r"([A-Za-z_$][\w$]*)\s*=\s*"
            r"(?:async\s*)?"
            r"(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))"
            r"\s*=>",
            clean_line,
        )

        if arrow_match:

            arguments_text = (
                arrow_match.group(2)
                if arrow_match.group(2)
                is not None
                else arrow_match.group(3)
            )

            functions.append(
                {
                    "name": arrow_match.group(1),
                    "line": line_number,
                    "arguments": count_arguments(
                        arguments_text
                    ),
                }
            )

        # -------------------------------------------------
        # Class
        # -------------------------------------------------

        class_match = re.search(
            r"\bclass\s+([A-Za-z_$][\w$]*)",
            clean_line,
        )

        if class_match:

            classes.append(
                {
                    "name": class_match.group(1),
                    "line": line_number,
                }
            )

        # -------------------------------------------------
        # ES module import
        # -------------------------------------------------

        import_match = re.search(
            r"^\s*import\s+"
            r"(?:.*?\s+from\s+)?"
            r"[\"']([^\"']+)[\"']",
            line,
        )

        if import_match:

            imports.append(
                import_match.group(1)
            )

        # -------------------------------------------------
        # require()
        # -------------------------------------------------

        require_match = re.search(
            r"\brequire\s*\(\s*"
            r"[\"']([^\"']+)[\"']\s*\)",
            line,
        )

        if require_match:

            imports.append(
                require_match.group(1)
            )

    return {
        "success": True,
        "language": language,
        "lines": count_lines(
            source
        ),
        "functions": functions,
        "classes": classes,
        "imports": unique_items(
            imports
        ),
    }


# =========================================================
# COUNT FUNCTION ARGUMENTS
# =========================================================

def count_arguments(
    arguments: str,
):
    """
    Count comma-separated arguments.
    """

    arguments = arguments.strip()

    if not arguments:
        return 0

    return len(
        [
            argument
            for argument in arguments.split(",")
            if argument.strip()
        ]
    )


# =========================================================
# C / C++ / JAVA / KOTLIN / C#
# =========================================================

def parse_c_style_file(
    file_path: str,
    language: str,
):
    """
    Parse C-style languages.

    Supports:

    - Java
    - Kotlin
    - C
    - C++
    - C#
    """

    source = read_source(
        file_path
    )

    functions = []
    classes = []
    imports = []

    lines = source.splitlines()

    for line_number, line in enumerate(
        lines,
        start=1,
    ):

        clean_line = remove_strings(
            line
        ).strip()

        if not clean_line:
            continue

        # -------------------------------------------------
        # Classes
        # -------------------------------------------------

        class_match = re.search(
            r"\b(?:class|struct)\s+"
            r"([A-Za-z_]\w*)",
            clean_line,
        )

        if class_match:

            classes.append(
                {
                    "name": class_match.group(1),
                    "line": line_number,
                }
            )

        # -------------------------------------------------
        # Imports / includes
        # -------------------------------------------------

        include_match = re.search(
            r"^\s*#include\s*[<\"]"
            r"([^>\"]+)"
            r"[>\"]",
            line,
        )

        if include_match:

            imports.append(
                include_match.group(1)
            )

        # -------------------------------------------------
        # Java / Kotlin imports
        # -------------------------------------------------

        package_import = re.search(
            r"^\s*import\s+"
            r"([A-Za-z0-9_.$]+)",
            line,
        )

        if package_import:

            imports.append(
                package_import.group(1)
            )

        # -------------------------------------------------
        # Function / method
        # -------------------------------------------------

        function_match = re.search(
            r"""
            ^
            \s*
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
                |synchronized\s+
            )*

            (?:
                [A-Za-z_][\w:<>,\[\].?*&]*
                \s+
            )+

            ([A-Za-z_]\w*)

            \s*
            \(
                ([^)]*)
            \)
            """,
            clean_line,
            re.VERBOSE,
        )

        if function_match:

            name = function_match.group(1)

            if name not in {
                "if",
                "for",
                "while",
                "switch",
                "catch",
            }:

                functions.append(
                    {
                        "name": name,
                        "line": line_number,
                        "arguments": count_arguments(
                            function_match.group(2)
                        ),
                    }
                )

    return {
        "success": True,
        "language": language,
        "lines": count_lines(
            source
        ),
        "functions": functions,
        "classes": classes,
        "imports": unique_items(
            imports
        ),
    }


# =========================================================
# GENERIC PARSER
# =========================================================

def parse_generic_file(
    file_path: str,
    language: str,
):
    """
    Generic parser for languages without
    a dedicated parser.
    """

    source = read_source(
        file_path
    )

    functions = []
    classes = []
    imports = []

    lines = source.splitlines()

    for line_number, line in enumerate(
        lines,
        start=1,
    ):

        clean_line = remove_strings(
            line
        ).strip()

        # -------------------------------------------------
        # Functions
        # -------------------------------------------------

        function_match = re.search(
            r"\b(?:def|fn|func|function)\s+"
            r"([A-Za-z_]\w*)",
            clean_line,
        )

        if function_match:

            functions.append(
                {
                    "name": function_match.group(1),
                    "line": line_number,
                    "arguments": 0,
                }
            )

        # -------------------------------------------------
        # Classes
        # -------------------------------------------------

        class_match = re.search(
            r"\bclass\s+([A-Za-z_]\w*)",
            clean_line,
        )

        if class_match:

            classes.append(
                {
                    "name": class_match.group(1),
                    "line": line_number,
                }
            )

        # -------------------------------------------------
        # Common imports
        # -------------------------------------------------

        import_match = re.search(
            r"^\s*(?:import|include|require|use|"
            r"from)\s+([A-Za-z0-9_./:@-]+)",
            line,
        )

        if import_match:

            imports.append(
                import_match.group(1)
            )

    return {
        "success": True,
        "language": language,
        "lines": count_lines(
            source
        ),
        "functions": functions,
        "classes": classes,
        "imports": unique_items(
            imports
        ),
    }


# =========================================================
# HTML
# =========================================================

def parse_html_file(
    file_path: str,
):
    """
    Parse HTML tags.
    """

    source = read_source(
        file_path
    )

    tags = re.findall(
        r"<([A-Za-z][A-Za-z0-9]*)",
        source,
    )

    unique_tags = sorted(
        set(
            tag.lower()
            for tag in tags
        )
    )

    return {
        "success": True,
        "language": "HTML",
        "lines": count_lines(
            source
        ),
        "functions": [],
        "classes": [],
        "imports": [],
        "tags": unique_tags,
        "total_tags": len(tags),
    }


# =========================================================
# CSS
# =========================================================

def parse_css_file(
    file_path: str,
    language: str,
):
    """
    Parse CSS selectors.
    """

    source = read_source(
        file_path
    )

    selectors = []

    for match in re.finditer(
        r"([^{}]+)\{",
        source,
    ):

        selector = match.group(
            1
        ).strip()

        if selector:

            selectors.append(
                selector
            )

    return {
        "success": True,
        "language": language,
        "lines": count_lines(
            source
        ),
        "functions": [],
        "classes": [],
        "imports": [],
        "selectors": selectors,
        "total_selectors": len(
            selectors
        ),
    }


# =========================================================
# DATA / CONFIG FILES
# =========================================================

def parse_data_file(
    file_path: str,
    language: str,
):
    """
    Basic parser for data/config files.
    """

    source = read_source(
        file_path
    )

    return {
        "success": True,
        "language": language,
        "lines": count_lines(
            source
        ),
        "functions": [],
        "classes": [],
        "imports": [],
    }


# =========================================================
# REMOVE STRINGS
# =========================================================

def remove_strings(
    line: str,
):
    """
    Remove common quoted strings before
    regex-based parsing.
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
# UNIQUE ITEMS
# =========================================================

def unique_items(
    items: list,
):
    """
    Remove duplicate imports while
    preserving their original order.
    """

    seen = set()
    result = []

    for item in items:

        if item in seen:
            continue

        seen.add(
            item
        )

        result.append(
            item
        )

    return result


# =========================================================
# CENTRAL PARSER
# =========================================================

def parse_file(
    file_path: str,
):
    """
    Central parser.

    Detects the language and sends
    the file to the appropriate parser.
    """

    language = detect_language(
        file_path
    )

    # -----------------------------------------------------
    # Unknown
    # -----------------------------------------------------

    if language == "Unknown":

        return {
            "success": False,
            "language": "Unknown",
            "error": (
                "Unsupported or unknown "
                "file type."
            ),
        }

    # -----------------------------------------------------
    # Python
    # -----------------------------------------------------

    if language == "Python":

        return parse_python_file(
            file_path
        )

    # -----------------------------------------------------
    # JavaScript / TypeScript
    # -----------------------------------------------------

    if language in {
        "JavaScript",
        "TypeScript",
    }:

        return parse_javascript_file(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # C-style languages
    # -----------------------------------------------------

    if language in {
        "Java",
        "Kotlin",
        "C",
        "C/C++ Header",
        "C++",
        "C++ Header",
        "C#",
    }:

        return parse_c_style_file(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # HTML
    # -----------------------------------------------------

    if language == "HTML":

        return parse_html_file(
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

        return parse_css_file(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # Data / config
    # -----------------------------------------------------

    if language in {
        "JSON",
        "YAML",
        "XML",
    }:

        return parse_data_file(
            file_path,
            language,
        )

    # -----------------------------------------------------
    # Generic fallback
    # -----------------------------------------------------

    return parse_generic_file(
        file_path,
        language,
    )