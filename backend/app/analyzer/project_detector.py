from pathlib import Path
import json


# =========================================================
# DIRECTORIES TO IGNORE
# =========================================================

IGNORED_DIRECTORIES = {
    ".git",
    ".github",
    ".gitlab",
    ".idea",
    ".vscode",

    "node_modules",

    "venv",
    ".venv",

    "__pycache__",

    "dist",
    "build",
    "coverage",

    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",

    ".next",
    ".nuxt",
    ".cache",

    "target",
    "bin",
    "obj",
}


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

    # Java
    ".java": "Java",

    # Kotlin
    ".kt": "Kotlin",
    ".kts": "Kotlin",

    # C
    ".c": "C",

    # C / C++ headers
    ".h": "C/C++ Header",
    ".hpp": "C++ Header",

    # C++
    ".cpp": "C++",
    ".cc": "C++",
    ".cxx": "C++",

    # C#
    ".cs": "C#",

    # Go
    ".go": "Go",

    # Rust
    ".rs": "Rust",

    # PHP
    ".php": "PHP",

    # Ruby
    ".rb": "Ruby",

    # Swift
    ".swift": "Swift",

    # Dart
    ".dart": "Dart",

    # Lua
    ".lua": "Lua",

    # R
    ".r": "R",

    # Perl
    ".pl": "Perl",
    ".pm": "Perl",

    # Shell
    ".sh": "Shell",
    ".bash": "Shell",
    ".zsh": "Shell",

    # PowerShell
    ".ps1": "PowerShell",

    # SQL
    ".sql": "SQL",

    # Scala
    ".scala": "Scala",

    # Groovy
    ".groovy": "Groovy",

    # Elixir
    ".ex": "Elixir",
    ".exs": "Elixir",

    # Solidity
    ".sol": "Solidity",

    # HTML
    ".html": "HTML",
    ".htm": "HTML",

    # CSS
    ".css": "CSS",
    ".scss": "SCSS",
    ".sass": "Sass",
    ".less": "Less",

    # Data / configuration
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
# FILE HELPERS
# =========================================================

def is_ignored_path(
    path: Path,
) -> bool:
    """
    Check whether a path is inside
    an ignored directory.
    """

    return any(
        part in IGNORED_DIRECTORIES
        for part in path.parts
    )


def read_file(
    path: Path,
) -> str:
    """
    Safely read a text file.
    """

    try:

        return path.read_text(
            encoding="utf-8",
            errors="ignore",
        )

    except Exception:

        return ""


def find_files(
    root: Path,
    filename: str,
):
    """
    Find files recursively while
    ignoring generated directories.
    """

    results = []

    for path in root.rglob(
        filename
    ):

        if not path.is_file():
            continue

        if is_ignored_path(
            path
        ):
            continue

        results.append(
            path
        )

    return results


# =========================================================
# PROJECT FILES
# =========================================================

def get_project_files(
    root: Path,
):
    """
    Return source files that belong
    to the project.
    """

    files = []

    for path in root.rglob("*"):

        if not path.is_file():
            continue

        if is_ignored_path(
            path
        ):
            continue

        files.append(
            path
        )

    return files


# =========================================================
# LANGUAGE DETECTION
# =========================================================

def detect_languages(
    root: Path,
):
    """
    Detect programming languages used
    in the project.
    """

    counts = {}

    for path in get_project_files(
        root
    ):

        language = LANGUAGE_EXTENSIONS.get(
            path.suffix.lower()
        )

        if not language:
            continue

        counts[language] = (
            counts.get(
                language,
                0,
            )
            + 1
        )

    return dict(
        sorted(
            counts.items()
        )
    )


# =========================================================
# READ JSON
# =========================================================

def read_json(
    path: Path,
):
    """
    Safely read a JSON file.
    """

    try:

        with path.open(
            "r",
            encoding="utf-8",
        ) as file:

            return json.load(
                file
            )

    except Exception:

        return {}


# =========================================================
# PYTHON FRAMEWORK DETECTION
# =========================================================

def detect_python_frameworks(
    root: Path,
):
    """
    Detect Python frameworks from
    requirements and pyproject files.
    """

    frameworks = set()

    dependency_files = []

    dependency_files.extend(
        find_files(
            root,
            "requirements.txt",
        )
    )

    dependency_files.extend(
        find_files(
            root,
            "requirements-dev.txt",
        )
    )

    dependency_files.extend(
        find_files(
            root,
            "pyproject.toml",
        )
    )

    dependency_text = ""

    for path in dependency_files:

        dependency_text += (
            read_file(path)
            .lower()
            + "\n"
        )

    if "fastapi" in dependency_text:
        frameworks.add(
            "FastAPI"
        )

    if "django" in dependency_text:
        frameworks.add(
            "Django"
        )

    if "flask" in dependency_text:
        frameworks.add(
            "Flask"
        )

    if "starlette" in dependency_text:
        frameworks.add(
            "Starlette"
        )

    if "pydantic" in dependency_text:
        frameworks.add(
            "Pydantic"
        )

    return frameworks


# =========================================================
# JAVASCRIPT FRAMEWORK DETECTION
# =========================================================

def detect_javascript_frameworks(
    root: Path,
):
    """
    Detect JavaScript / TypeScript
    frameworks and runtimes from
    package.json.
    """

    frameworks = set()

    package_files = find_files(
        root,
        "package.json",
    )

    for path in package_files:

        package_data = read_json(
            path
        )

        dependencies = {}

        dependencies.update(
            package_data.get(
                "dependencies",
                {},
            )
        )

        dependencies.update(
            package_data.get(
                "devDependencies",
                {},
            )
        )

        dependency_names = {
            name.lower()
            for name in dependencies
        }

        # -------------------------------------------------
        # Frontend
        # -------------------------------------------------

        if "react" in dependency_names:
            frameworks.add(
                "React"
            )

        if "next" in dependency_names:
            frameworks.add(
                "Next.js"
            )

        if "vue" in dependency_names:
            frameworks.add(
                "Vue"
            )

        if "@angular/core" in dependency_names:
            frameworks.add(
                "Angular"
            )

        if "svelte" in dependency_names:
            frameworks.add(
                "Svelte"
            )

        if "nuxt" in dependency_names:
            frameworks.add(
                "Nuxt"
            )

        # -------------------------------------------------
        # Backend
        # -------------------------------------------------

        if "express" in dependency_names:
            frameworks.add(
                "Express"
            )

        if "@nestjs/core" in dependency_names:
            frameworks.add(
                "NestJS"
            )

        if "fastify" in dependency_names:
            frameworks.add(
                "Fastify"
            )

        # -------------------------------------------------
        # Build tools
        # -------------------------------------------------

        if "vite" in dependency_names:
            frameworks.add(
                "Vite"
            )

        if "webpack" in dependency_names:
            frameworks.add(
                "Webpack"
            )

        if "parcel" in dependency_names:
            frameworks.add(
                "Parcel"
            )

    # -----------------------------------------------------
    # Node.js
    # -----------------------------------------------------

    if package_files:

        has_js_files = any(
            path.suffix.lower()
            in {
                ".js",
                ".jsx",
                ".mjs",
                ".cjs",
                ".ts",
                ".tsx",
            }
            for path in get_project_files(
                root
            )
        )

        if has_js_files:

            frameworks.add(
                "Node.js"
            )

    return frameworks


# =========================================================
# GENERIC TECHNOLOGY DETECTION
# =========================================================

def detect_other_frameworks(
    root: Path,
):
    """
    Detect additional technologies
    from common project files.
    """

    frameworks = set()

    files = {
        path.name.lower()
        for path in get_project_files(
            root
        )
    }

    # -----------------------------------------------------
    # Docker
    # -----------------------------------------------------

    if "dockerfile" in files:

        frameworks.add(
            "Docker"
        )

    # -----------------------------------------------------
    # Flutter
    # -----------------------------------------------------

    pubspec_files = find_files(
        root,
        "pubspec.yaml",
    )

    if pubspec_files:

        frameworks.add(
            "Flutter/Dart"
        )

    # -----------------------------------------------------
    # Cargo / Rust
    # -----------------------------------------------------

    cargo_files = find_files(
        root,
        "cargo.toml",
    )

    if cargo_files:

        frameworks.add(
            "Rust/Cargo"
        )

    # -----------------------------------------------------
    # Go
    # -----------------------------------------------------

    go_mod_files = find_files(
        root,
        "go.mod",
    )

    if go_mod_files:

        frameworks.add(
            "Go Modules"
        )

    return frameworks


# =========================================================
# FRAMEWORK DETECTION
# =========================================================

def detect_frameworks(
    root: Path,
):
    """
    Detect frameworks, runtimes and
    major project technologies.
    """

    frameworks = set()

    frameworks.update(
        detect_python_frameworks(
            root
        )
    )

    frameworks.update(
        detect_javascript_frameworks(
            root
        )
    )

    frameworks.update(
        detect_other_frameworks(
            root
        )
    )

    return sorted(
        frameworks
    )


# =========================================================
# PROJECT PARTS
# =========================================================

def detect_project_parts(
    root: Path,
):
    """
    Detect likely frontend and backend
    directories.
    """

    frontend_directories = {
        "frontend",
        "front-end",
        "client",
        "web",
        "ui",
        "app",
    }

    backend_directories = {
        "backend",
        "back-end",
        "server",
        "api",
        "service",
    }

    frontend = []
    backend = []

    try:

        children = root.iterdir()

    except Exception:

        children = []

    for path in children:

        if not path.is_dir():
            continue

        if path.name in (
            IGNORED_DIRECTORIES
        ):
            continue

        name = path.name.lower()

        if name in frontend_directories:

            frontend.append(
                path.name
            )

        if name in backend_directories:

            backend.append(
                path.name
            )

    return {
        "frontend_directories": sorted(
            frontend
        ),
        "backend_directories": sorted(
            backend
        ),
    }


# =========================================================
# PROJECT TYPE
# =========================================================

def detect_project_type(
    languages: dict,
    frameworks: list,
    parts: dict,
):
    """
    Determine whether the project is
    frontend, backend, full-stack,
    or general.
    """

    frontend_languages = {
        "JavaScript",
        "TypeScript",
        "HTML",
        "CSS",
        "SCSS",
        "Sass",
        "Less",
    }

    backend_languages = {
        "Python",
        "Java",
        "Kotlin",
        "C",
        "C++",
        "C#",
        "Go",
        "Rust",
        "PHP",
        "Ruby",
        "Swift",
    }

    detected_languages = set(
        languages.keys()
    )

    has_frontend = bool(
        detected_languages
        & frontend_languages
    )

    has_backend = bool(
        detected_languages
        & backend_languages
    )

    if parts[
        "frontend_directories"
    ]:

        has_frontend = True

    if parts[
        "backend_directories"
    ]:

        has_backend = True

    if "React" in frameworks:
        has_frontend = True

    if "Vue" in frameworks:
        has_frontend = True

    if "Angular" in frameworks:
        has_frontend = True

    if "Next.js" in frameworks:
        has_frontend = True

    if "FastAPI" in frameworks:
        has_backend = True

    if "Django" in frameworks:
        has_backend = True

    if "Flask" in frameworks:
        has_backend = True

    if "Express" in frameworks:
        has_backend = True

    if "NestJS" in frameworks:
        has_backend = True

    if has_frontend and has_backend:
        return "Full-Stack"

    if has_frontend:
        return "Frontend"

    if has_backend:
        return "Backend"

    return "General"


# =========================================================
# MAIN PROJECT DETECTOR
# =========================================================

def detect_project(
    root_path: str,
):
    """
    Complete project detection.

    Returns:

    - languages
    - frameworks
    - frontend directories
    - backend directories
    - project type
    """

    root = Path(
        root_path
    )

    # -----------------------------------------------------
    # Validate path
    # -----------------------------------------------------

    if not root.exists():

        return {
            "success": False,
            "message": (
                "Project directory "
                "not found."
            ),
        }

    if not root.is_dir():

        return {
            "success": False,
            "message": (
                "Provided path is "
                "not a directory."
            ),
        }

    # -----------------------------------------------------
    # Detect
    # -----------------------------------------------------

    languages = detect_languages(
        root
    )

    frameworks = detect_frameworks(
        root
    )

    parts = detect_project_parts(
        root
    )

    project_type = detect_project_type(
        languages,
        frameworks,
        parts,
    )

    # -----------------------------------------------------
    # Return
    # -----------------------------------------------------

    return {
        "success": True,

        "project_path": str(
            root
        ),

        "project_name": root.name,

        "project_type": project_type,

        "languages": languages,

        "frameworks": frameworks,

        "frontend": {
            "directories": parts[
                "frontend_directories"
            ],
        },

        "backend": {
            "directories": parts[
                "backend_directories"
            ],
        },
    }