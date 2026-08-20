from pathlib import Path


# =========================================================
# IGNORED DIRECTORIES
# =========================================================

IGNORED_DIRECTORIES = {
    # Git
    ".git",
    ".github",
    ".gitlab",

    # IDE
    ".idea",
    ".vscode",

    # JavaScript dependencies
    "node_modules",

    # Python environments
    "venv",
    ".venv",
    "env",
    ".env",

    # Python cache
    "__pycache__",
    ".pytest_cache",
    ".mypy_cache",
    ".ruff_cache",

    # Build / generated files
    "dist",
    "build",
    "coverage",

    # Framework generated directories
    ".next",
    ".nuxt",
    ".angular",

    # Compiled / build directories
    "target",
    "bin",
    "obj",

    # Package/vendor directories
    "site-packages",
    "vendor",
}


# =========================================================
# IGNORED FILES
# =========================================================

IGNORED_FILES = {
    ".gitignore",
    ".dockerignore",
    ".gitattributes",

    # Dependency lock files
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",

    # OS files
    ".DS_Store",
    "Thumbs.db",
}


# =========================================================
# IGNORED EXTENSIONS
# =========================================================

IGNORED_EXTENSIONS = {
    # Python compiled
    ".pyc",
    ".pyo",

    # Logs / temporary
    ".log",
    ".tmp",
    ".temp",
    ".cache",

    # Images
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".webp",
    ".ico",
    ".svg",

    # Audio
    ".mp3",
    ".wav",
    ".ogg",
    ".flac",

    # Video
    ".mp4",
    ".avi",
    ".mov",
    ".mkv",
    ".webm",

    # Archives
    ".zip",
    ".rar",
    ".7z",
    ".tar",
    ".gz",
    ".bz2",

    # Documents
    ".pdf",
    ".doc",
    ".docx",
    ".xls",
    ".xlsx",
    ".ppt",
    ".pptx",

    # Executables
    ".exe",
    ".dll",
    ".so",
    ".dylib",

    # Compiled files
    ".class",
    ".o",
    ".obj",

    # Font files
    ".ttf",
    ".otf",
    ".woff",
    ".woff2",
}


# =========================================================
# SOURCE EXTENSIONS
# =========================================================

SOURCE_EXTENSIONS = {
    # -----------------------------------------------------
    # Python
    # -----------------------------------------------------

    ".py",

    # -----------------------------------------------------
    # JavaScript / TypeScript
    # -----------------------------------------------------

    ".js",
    ".jsx",
    ".mjs",
    ".cjs",

    ".ts",
    ".tsx",

    # -----------------------------------------------------
    # Web
    # -----------------------------------------------------

    ".html",
    ".htm",

    ".css",
    ".scss",
    ".sass",
    ".less",

    # -----------------------------------------------------
    # Java / Kotlin / Scala
    # -----------------------------------------------------

    ".java",
    ".kt",
    ".kts",
    ".scala",

    # -----------------------------------------------------
    # C / C++
    # -----------------------------------------------------

    ".c",
    ".h",
    ".cpp",
    ".cc",
    ".cxx",
    ".hpp",

    # -----------------------------------------------------
    # Microsoft
    # -----------------------------------------------------

    ".cs",

    # -----------------------------------------------------
    # Backend / systems
    # -----------------------------------------------------

    ".go",
    ".rs",
    ".php",
    ".rb",
    ".swift",
    ".dart",

    # -----------------------------------------------------
    # Other languages
    # -----------------------------------------------------

    ".lua",
    ".r",
    ".pl",
    ".pm",
    ".ex",
    ".exs",
    ".hs",
    ".groovy",
    ".sol",

    # -----------------------------------------------------
    # Shell
    # -----------------------------------------------------

    ".sh",
    ".bash",
    ".zsh",
    ".ps1",

    # -----------------------------------------------------
    # Database
    # -----------------------------------------------------

    ".sql",

    # -----------------------------------------------------
    # Data / configuration
    # -----------------------------------------------------

    ".json",
    ".yaml",
    ".yml",
    ".xml",
    ".toml",

    # -----------------------------------------------------
    # Documentation
    # -----------------------------------------------------

    ".md",
    ".mdx",
}


# =========================================================
# DIRECTORY CHECK
# =========================================================

def should_ignore_directory(
    directory: Path,
) -> bool:
    """
    Check whether a directory should be ignored.
    """

    return (
        directory.name
        in IGNORED_DIRECTORIES
    )


# =========================================================
# FILE CHECK
# =========================================================

def should_ignore_file(
    file_path: Path,
) -> bool:
    """
    Check whether a file should be ignored.
    """

    # -----------------------------------------------------
    # Exact filename
    # -----------------------------------------------------

    if file_path.name in IGNORED_FILES:
        return True

    # -----------------------------------------------------
    # Environment files
    # -----------------------------------------------------

    if file_path.name.startswith(
        ".env"
    ):
        return True

    # -----------------------------------------------------
    # Ignored extension
    # -----------------------------------------------------

    if (
        file_path.suffix.lower()
        in IGNORED_EXTENSIONS
    ):
        return True

    return False


# =========================================================
# SOURCE FILE CHECK
# =========================================================

def is_source_file(
    file_path: Path,
) -> bool:
    """
    Check whether a file has a supported
    source/configuration extension.
    """

    return (
        file_path.suffix.lower()
        in SOURCE_EXTENSIONS
    )


# =========================================================
# PATH CHECK
# =========================================================

def is_inside_ignored_directory(
    file_path: Path,
    root: Path,
) -> bool:
    """
    Check whether the file is located
    inside an ignored directory.
    """

    try:

        relative_path = (
            file_path.relative_to(
                root
            )
        )

    except ValueError:

        return True

    # Ignore parent directories only.
    # The file itself is not a directory.
    parent_parts = (
        relative_path.parts[:-1]
    )

    return any(
        part in IGNORED_DIRECTORIES
        for part in parent_parts
    )


# =========================================================
# SCAN PROJECT
# =========================================================

def scan_project(
    project_path: str,
):
    """
    Scan a complete project and return
    supported files.

    The scanner:

    - ignores dependencies
    - ignores virtual environments
    - ignores build folders
    - ignores binaries
    - ignores media
    - ignores archives
    - ignores environment files
    - returns supported source/config files
    """

    root = Path(
        project_path
    )

    # -----------------------------------------------------
    # Validate root
    # -----------------------------------------------------

    if not root.exists():
        return []

    if not root.is_dir():
        return []

    files = []

    # -----------------------------------------------------
    # Walk project
    # -----------------------------------------------------

    for path in root.rglob("*"):

        # -------------------------------------------------
        # Directory
        # -------------------------------------------------

        if path.is_dir():
            continue

        # -------------------------------------------------
        # Ignored file
        # -------------------------------------------------

        if should_ignore_file(
            path
        ):
            continue

        # -------------------------------------------------
        # Ignored directory
        # -------------------------------------------------

        if is_inside_ignored_directory(
            path,
            root,
        ):
            continue

        # -------------------------------------------------
        # Unsupported extension
        # -------------------------------------------------

        if not is_source_file(
            path
        ):
            continue

        # -------------------------------------------------
        # Relative path
        # -------------------------------------------------

        relative_path = (
            path.relative_to(
                root
            )
        )

        # -------------------------------------------------
        # Add file
        # -------------------------------------------------

        files.append(
            {
                "name": path.name,

                "path": str(
                    path
                ),

                "extension": (
                    path.suffix.lower()
                ),

                "relative_path": str(
                    relative_path
                ),
            }
        )

    # -----------------------------------------------------
    # Stable ordering
    # -----------------------------------------------------

    files.sort(
        key=lambda item: item[
            "relative_path"
        ].lower()
    )

    return files