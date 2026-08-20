from __future__ import annotations

import shutil
import tempfile
import zipfile
from pathlib import Path
from typing import Any

from fastapi import HTTPException

from app.services.project_cleaner import clean_project, zip_directory

MAX_ZIP_BYTES = 50 * 1024 * 1024
MAX_EXTRACTED_BYTES = 250 * 1024 * 1024


def clean_uploaded_zip(file_path: Path) -> tuple[dict[str, Any], Path]:
    if file_path.stat().st_size > MAX_ZIP_BYTES:
        raise HTTPException(413, "ZIP file is too large. Maximum size is 50 MB.")

    temp_dir = Path(tempfile.mkdtemp(prefix="codelens-clean-zip-"))
    extract_dir = temp_dir / "project"
    output_zip = temp_dir / "cleaned-project.zip"
    extract_dir.mkdir(parents=True, exist_ok=True)

    try:
        with zipfile.ZipFile(file_path) as archive:
            total = sum(info.file_size for info in archive.infolist())
            if total > MAX_EXTRACTED_BYTES:
                raise HTTPException(413, "Extracted ZIP content is too large.")

            root = extract_dir.resolve()
            for info in archive.infolist():
                target = (extract_dir / info.filename).resolve()
                if root not in target.parents and target != root:
                    raise HTTPException(400, "Unsafe ZIP path detected.")
            archive.extractall(extract_dir)
    except zipfile.BadZipFile:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise HTTPException(400, "The uploaded file is not a valid ZIP archive.")
    except Exception:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise

    result = clean_project(extract_dir)
    zip_directory(extract_dir, output_zip)
    result.update({"source": "zip"})
    return result, temp_dir