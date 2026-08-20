from __future__ import annotations

import ast
import re
from pathlib import Path
from typing import Any


RULES = [
    ("unused_imports", "Remove unused imports"),
    ("redundant_comments", "Remove redundant comments"),
    ("unused_variables", "Remove unused variables"),
    ("format_code", "Format code"),
    ("complex_conditions", "Simplify complex conditions"),
    ("duplicate_code", "Detect duplicate code"),
    ("naming", "Improve naming"),
    ("dependencies", "Clean dependencies"),
    ("project_structure", "Improve project structure"),
]


def _line_number(text: str, position: int) -> int:
    return text.count("\n", 0, position) + 1


def _comment_issues(text: str) -> list[dict[str, Any]]:
    issues = []
    for index, line in enumerate(text.splitlines(), 1):
        stripped = line.strip()
        if not stripped:
            continue
        if re.match(r"^(#|//|/\\*|<!--)\s*(todo|fixme|hack|xxx)\b", stripped, re.I):
            issues.append({
                "rule": "redundant_comments",
                "line": index,
                "message": "Marker-style comment should be resolved or removed.",
                "severity": "low",
            })
    return issues


def _complex_condition_issues(text: str) -> list[dict[str, Any]]:
    issues = []
    for index, line in enumerate(text.splitlines(), 1):
        operators = len(re.findall(r"\b(and|or)\b|&&|\|\|", line))
        if operators >= 3:
            issues.append({
                "rule": "complex_conditions",
                "line": index,
                "message": "Condition contains many boolean operators; consider extracting named conditions.",
                "severity": "medium",
            })
    return issues


def _naming_issues(text: str) -> list[dict[str, Any]]:
    issues = []
    patterns = [
        r"\b(var|let|const)\s+[a-zA-Z]$",
        r"\b[a-zA-Z]\s*=",
    ]
    for index, line in enumerate(text.splitlines(), 1):
        if any(re.search(pattern, line) for pattern in patterns):
            issues.append({
                "rule": "naming",
                "line": index,
                "message": "Very short variable naming can reduce readability.",
                "severity": "low",
            })
    return issues


def _duplicate_line_issues(text: str) -> list[dict[str, Any]]:
    lines = {}
    issues = []
    for index, line in enumerate(text.splitlines(), 1):
        normalized = re.sub(r"\s+", " ", line.strip())
        if len(normalized) < 18:
            continue
        if normalized in lines:
            issues.append({
                "rule": "duplicate_code",
                "line": index,
                "message": f"Repeated code line also appears at line {lines[normalized]}.",
                "severity": "low",
            })
        else:
            lines[normalized] = index
    return issues[:25]


def _python_ast_issues(text: str) -> list[dict[str, Any]]:
    issues = []
    try:
        tree = ast.parse(text)
    except SyntaxError:
        return issues

    imports: list[tuple[str, int]] = []
    names: dict[str, list[int]] = {}

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                imports.append((alias.asname or alias.name.split(".")[0], node.lineno))
        elif isinstance(node, ast.ImportFrom):
            for alias in node.names:
                imports.append((alias.asname or alias.name, node.lineno))
        elif isinstance(node, ast.Name):
            names.setdefault(node.id, []).append(node.lineno)

    for name, line in imports:
        if len(names.get(name, [])) <= 1:
            issues.append({
                "rule": "unused_imports",
                "line": line,
                "message": f"Import '{name}' appears unused.",
                "severity": "medium",
            })

    assigned: dict[str, int] = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name):
                    assigned[target.id] = node.lineno
        elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
            assigned[node.target.id] = node.lineno

    for name, line in assigned.items():
        if name.startswith("_"):
            continue
        uses = names.get(name, [])
        if len(uses) <= 1:
            issues.append({
                "rule": "unused_variables",
                "line": line,
                "message": f"Variable '{name}' appears unused.",
                "severity": "medium",
            })

    return issues


def analyze_rules(text: str, language: str, relative_path: str = "") -> list[dict[str, Any]]:
    """Run deterministic, non-LLM cleanup diagnostics."""
    issues = []
    if language == "Python":
        issues.extend(_python_ast_issues(text))
    issues.extend(_comment_issues(text))
    issues.extend(_complex_condition_issues(text))
    issues.extend(_naming_issues(text))
    issues.extend(_duplicate_line_issues(text))

    if Path(relative_path).name.lower() in {"package.json", "requirements.txt", "pyproject.toml", "package-lock.json"}:
        # Dependency inspection is intentionally conservative: the cleaner never
        # removes a dependency automatically because that can break a project.
        issues.append({
            "rule": "dependencies",
            "line": 1,
            "message": "Dependency file detected; review unused packages before removal.",
            "severity": "info",
        })

    return issues


def rule_summary(all_issues: list[dict[str, Any]]) -> list[dict[str, Any]]:
    counts = {key: 0 for key, _ in RULES}
    for issue in all_issues:
        if issue.get("rule") in counts:
            counts[issue["rule"]] += 1

    return [
        {
            "id": key,
            "name": name,
            "issues": counts[key],
            "status": "detected" if counts[key] else "clean",
        }
        for key, name in RULES
    ]