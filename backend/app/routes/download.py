from pathlib import Path
import shutil
import tempfile

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from fastapi.responses import FileResponse

from starlette.background import BackgroundTask

from sqlalchemy.orm import Session, joinedload

from app.database import get_db

from app.models.models import (
    Analysis,
    DownloadRecord,
    Project,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/download",
    tags=["Downloads"],
)


# =========================================================
# LOG A DOWNLOAD TO THE DATABASE
# =========================================================

def log_download(
    db: Session,
    upload_id: str,
    download_type: str,
    file_name: str,
    file_path: str | None = None,
    analysis_id: int | None = None,
    project_id: int | None = None,
) -> None:
    """
    Best-effort download history logging.

    Never blocks or breaks a download if logging fails.
    """

    try:

        resolved_project_id = project_id

        # -------------------------------------------------
        # Resolve project from analysis if needed
        # -------------------------------------------------

        if (
            not resolved_project_id
            and analysis_id
        ):

            analysis = db.get(
                Analysis,
                analysis_id,
            )

            if analysis:
                resolved_project_id = (
                    analysis.project_id
                )

        # -------------------------------------------------
        # Create history record
        # -------------------------------------------------

        record = DownloadRecord(
            project_id=resolved_project_id,
            analysis_id=analysis_id,
            upload_id=upload_id,
            download_type=download_type,
            file_path=file_path,
            file_name=file_name,
        )

        db.add(record)
        db.commit()

    except Exception as error:

        db.rollback()

        print(
            "Download logging skipped:",
            str(error),
        )


# =========================================================
# RESOLVE CORRECT UPLOAD ID
# =========================================================

def resolve_download_upload_id(
    db: Session,
    upload_id: str | None = None,
    analysis_id: int | None = None,
    project_id: int | None = None,
) -> str:
    """
    Resolve the actual upload ID that belongs to the
    analysis/project being downloaded.

    Priority:

    1. Analysis.upload_id
    2. Provided upload_id

    This is important after Apply Fix because the
    frontend can still contain an older/stale upload ID.
    """

    # =====================================================
    # 1. ANALYSIS UPLOAD ID
    # =====================================================

    if analysis_id:

        analysis = db.get(
            Analysis,
            analysis_id,
        )

        if analysis:

            analysis_upload_id = getattr(
                analysis,
                "upload_id",
                None,
            )

            if (
                analysis_upload_id
                and str(
                    analysis_upload_id
                ).strip()
            ):

                return str(
                    analysis_upload_id
                ).strip()

    # =====================================================
    # 2. FALLBACK TO PROVIDED UPLOAD ID
    # =====================================================

    if upload_id and upload_id.strip():

        return upload_id.strip()

    # =====================================================
    # 3. TRY PROJECT UPLOAD ID
    # =====================================================

    if project_id:

        project = db.get(
            Project,
            project_id,
        )

        if project:

            project_upload_id = getattr(
                project,
                "upload_id",
                None,
            )

            if (
                project_upload_id
                and str(
                    project_upload_id
                ).strip()
            ):

                return str(
                    project_upload_id
                ).strip()

    # =====================================================
    # 4. NOTHING FOUND
    # =====================================================

    raise HTTPException(
        status_code=400,
        detail=(
            "Could not determine the correct "
            "project upload."
        ),
    )


# =========================================================
# UPLOAD DIRECTORY
# =========================================================

UPLOAD_DIR = Path(
    "uploads"
).resolve()


# =========================================================
# GET PROJECT ROOT
# =========================================================

def get_project_root(
    upload_id: str,
) -> Path:
    """
    Find the actual project directory.

    Supports:

    1. Single-file upload
       uploads/{upload_id}/

    2. ZIP upload
       uploads/{upload_id}/project/

    3. GitHub repository
       uploads/github/{upload_id}/
    """

    # =====================================================
    # 1. VALIDATE UPLOAD ID
    # =====================================================

    if not upload_id.strip():

        raise HTTPException(
            status_code=400,
            detail="Upload ID is required.",
        )

    # =====================================================
    # 2. NORMAL UPLOAD
    # =====================================================

    normal_root = (
        UPLOAD_DIR
        / upload_id
    ).resolve()

    if normal_root.exists():

        if not normal_root.is_dir():

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid upload directory."
                ),
            )

        # -------------------------------------------------
        # ZIP upload
        # -------------------------------------------------

        extracted_project = (
            normal_root
            / "project"
        ).resolve()

        if (
            extracted_project.exists()
            and extracted_project.is_dir()
        ):

            return extracted_project

        # -------------------------------------------------
        # Single file upload
        # -------------------------------------------------

        return normal_root

    # =====================================================
    # 3. GITHUB REPOSITORY
    # =====================================================

    github_root = (
        UPLOAD_DIR
        / "github"
        / upload_id
    ).resolve()

    if github_root.exists():

        if not github_root.is_dir():

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid GitHub "
                    "repository directory."
                ),
            )

        return github_root

    # =====================================================
    # 4. NOT FOUND
    # =====================================================

    raise HTTPException(
        status_code=404,
        detail=(
            "Upload or GitHub repository "
            "not found."
        ),
    )


# =========================================================
# SAFE FILE PATH
# =========================================================

def get_safe_file_path(
    upload_id: str,
    relative_path: str,
) -> Path:
    """
    Resolve a file safely inside the project.

    Prevents path traversal.
    """

    # =====================================================
    # 1. VALIDATE UPLOAD ID
    # =====================================================

    if not upload_id.strip():

        raise HTTPException(
            status_code=400,
            detail="Upload ID is required.",
        )

    # =====================================================
    # 2. VALIDATE FILE PATH
    # =====================================================

    if not relative_path.strip():

        raise HTTPException(
            status_code=400,
            detail="File path is required.",
        )

    # =====================================================
    # 3. GET PROJECT ROOT
    # =====================================================

    project_root = get_project_root(
        upload_id
    )

    # =====================================================
    # 4. NORMALIZE PATH
    # =====================================================

    relative_path = relative_path.replace(
        "\\",
        "/",
    )

    requested_path = Path(
        relative_path
    )

    # =====================================================
    # 5. BLOCK ABSOLUTE PATH
    # =====================================================

    if requested_path.is_absolute():

        raise HTTPException(
            status_code=400,
            detail=(
                "Absolute file paths "
                "are not allowed."
            ),
        )

    # =====================================================
    # 6. RESOLVE PATH
    # =====================================================

    file_path = (
        project_root
        / requested_path
    ).resolve()

    # =====================================================
    # 7. PATH TRAVERSAL PROTECTION
    # =====================================================

    try:

        file_path.relative_to(
            project_root
        )

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail="Invalid file path.",
        )

    # =====================================================
    # 8. FILE EXISTS
    # =====================================================

    if not file_path.exists():

        raise HTTPException(
            status_code=404,
            detail="File not found.",
        )

    # =====================================================
    # 9. MUST BE FILE
    # =====================================================

    if not file_path.is_file():

        raise HTTPException(
            status_code=400,
            detail=(
                "Requested path is not a file."
            ),
        )

    return file_path



# =========================================================
# PROJECT FILE TREE
# =========================================================

@router.get("/files")
def get_project_files(
    upload_id: str | None = None,
    analysis_id: int | None = None,
    project_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    Return every source file belonging to the exact upload used
    by an analysis/project.

    This powers the Refactoring file explorer. ZIP uploads,
    single-file uploads, and GitHub repositories are supported.
    """

    resolved_upload_id = resolve_download_upload_id(
        db=db,
        upload_id=upload_id,
        analysis_id=analysis_id,
        project_id=project_id,
    )

    project_root = get_project_root(resolved_upload_id)
    files: list[dict] = []

    for path in project_root.rglob("*"):
        if not path.is_file():
            continue

        if path.name in IGNORED_FILE_NAMES:
            continue

        if any(part in IGNORED_DIR_NAMES for part in path.parts):
            continue

        try:
            relative_path = str(
                path.relative_to(project_root)
            ).replace("\\", "/")

            stat = path.stat()

            files.append({
                "name": path.name,
                "path": relative_path,
                "type": "file",
                "extension": path.suffix.lower(),
                "size": stat.st_size,
            })
        except (OSError, ValueError):
            continue

    files.sort(
        key=lambda item: (
            item["path"].lower().count("/"),
            item["path"].lower(),
        )
    )

    return {
        "success": True,
        "upload_id": resolved_upload_id,
        "count": len(files),
        "files": files,
    }


# =========================================================
# READ PROJECT FILE CONTENT
# =========================================================

@router.get("/file-content")
def get_project_file_content(
    relative_path: str,
    upload_id: str | None = None,
    analysis_id: int | None = None,
    project_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    Return the complete current source of one project file.

    The file is resolved against the exact upload attached to the
    requested analysis, so a History -> Refactoring click cannot
    accidentally open another project's file.
    """

    resolved_upload_id = resolve_download_upload_id(
        db=db,
        upload_id=upload_id,
        analysis_id=analysis_id,
        project_id=project_id,
    )

    file_path = get_safe_file_path(
        upload_id=resolved_upload_id,
        relative_path=relative_path,
    )

    try:
        content = file_path.read_text(
            encoding="utf-8",
            errors="replace",
        )
    except OSError as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not read source file: {str(error)}",
        )

    return {
        "success": True,
        "upload_id": resolved_upload_id,
        "file_name": file_path.name,
        "file_path": relative_path.replace("\\", "/"),
        "content": content,
    }


# =========================================================
# DOWNLOAD SINGLE FILE
# =========================================================

@router.get("/file")
def download_file(
    upload_id: str | None = None,
    relative_path: str = "",
    analysis_id: int | None = None,
    project_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    Download one source file.

    If analysis_id is supplied, the upload_id stored
    on that analysis is preferred.

    This ensures that an applied AI fix is downloaded
    from the same project that was analyzed.
    """

    # =====================================================
    # 1. RESOLVE CORRECT UPLOAD
    # =====================================================

    resolved_upload_id = (
        resolve_download_upload_id(
            db=db,
            upload_id=upload_id,
            analysis_id=analysis_id,
            project_id=project_id,
        )
    )

    # =====================================================
    # 2. GET CURRENT FILE
    # =====================================================

    file_path = get_safe_file_path(
        upload_id=resolved_upload_id,
        relative_path=relative_path,
    )

    # =====================================================
    # 3. LOG DOWNLOAD
    # =====================================================

    log_download(
        db=db,
        upload_id=resolved_upload_id,
        download_type="file",
        file_name=file_path.name,
        file_path=relative_path,
        analysis_id=analysis_id,
        project_id=project_id,
    )

    # =====================================================
    # 4. RETURN CURRENT FILE
    # =====================================================

    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type=(
            "application/octet-stream"
        ),
        headers={
            "Cache-Control":
                "no-store, no-cache, must-revalidate, max-age=0",
            "Pragma":
                "no-cache",
            "Expires":
                "0",
            "X-CodeLens-Source":
                "current-disk-file",
        },
    )


# =========================================================
# SINGLE FILE DETECTION
# =========================================================

IGNORED_DIR_NAMES = {
    "__pycache__",
    ".git",
    "node_modules",
    ".venv",
    "venv",
    ".idea",
    ".vscode",
}


IGNORED_FILE_NAMES = {
    ".DS_Store",
    "Thumbs.db",
}


def find_single_file(
    project_root: Path,
) -> Path | None:
    """
    Return the path to the only real file under
    project_root, or None if there is more than one.
    """

    collected: list[Path] = []

    for path in project_root.rglob("*"):

        if path.is_dir():
            continue

        if path.name in IGNORED_FILE_NAMES:
            continue

        if any(
            part in IGNORED_DIR_NAMES
            for part in path.parts
        ):
            continue

        collected.append(path)

        if len(collected) > 1:
            return None

    if len(collected) == 1:
        return collected[0]

    return None


# =========================================================
# DOWNLOAD COMPLETE PROJECT
# =========================================================

@router.get("/project")
def download_project(
    upload_id: str | None = None,
    analysis_id: int | None = None,
    project_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    Smart project download.

    Single-file upload:
        returns the file directly.

    ZIP / GitHub / multi-file project:
        returns a ZIP archive.

    IMPORTANT:
        analysis_id is used to resolve the same upload
        that was used by the analysis.
    """

    # =====================================================
    # 1. RESOLVE CORRECT UPLOAD
    # =====================================================

    resolved_upload_id = (
        resolve_download_upload_id(
            db=db,
            upload_id=upload_id,
            analysis_id=analysis_id,
            project_id=project_id,
        )
    )

    # =====================================================
    # 2. GET PROJECT ROOT
    # =====================================================

    project_root = get_project_root(
        resolved_upload_id
    )

    # =====================================================
    # 3. SINGLE FILE SHORTCUT
    # =====================================================

    single_file = find_single_file(
        project_root
    )

    if single_file is not None:

        relative_path = str(
            single_file.relative_to(
                project_root
            )
        ).replace(
            "\\",
            "/",
        )

        log_download(
            db=db,
            upload_id=resolved_upload_id,
            download_type="file",
            file_name=single_file.name,
            file_path=relative_path,
            analysis_id=analysis_id,
            project_id=project_id,
        )

        return FileResponse(
            path=str(single_file),
            filename=single_file.name,
            media_type=(
                "application/octet-stream"
            ),
        )

    # =====================================================
    # 4. CREATE TEMP DIRECTORY
    # =====================================================

    temp_dir = Path(
        tempfile.mkdtemp(
            prefix="codelens_download_"
        )
    )

    archive_base = (
        temp_dir
        / "CodeLensAI-project"
    )

    # =====================================================
    # 5. CREATE ZIP FROM CURRENT PROJECT
    # =====================================================

    try:

        archive_path = shutil.make_archive(
            str(archive_base),
            "zip",
            root_dir=str(
                project_root
            ),
        )

    except Exception as error:

        shutil.rmtree(
            temp_dir,
            ignore_errors=True,
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Could not create project ZIP: "
                f"{str(error)}"
            ),
        )

    # =====================================================
    # 6. LOG DOWNLOAD
    # =====================================================

    log_download(
        db=db,
        upload_id=resolved_upload_id,
        download_type="project",
        file_name="CodeLensAI-project.zip",
        file_path=None,
        analysis_id=analysis_id,
        project_id=project_id,
    )

    # =====================================================
    # 7. RETURN ZIP
    # =====================================================

    return FileResponse(
        path=archive_path,
        filename="CodeLensAI-project.zip",
        media_type="application/zip",
        headers={
            "Cache-Control":
                "no-store, no-cache, must-revalidate, max-age=0",
            "Pragma":
                "no-cache",
            "Expires":
                "0",
            "X-CodeLens-Source":
                "current-disk-project",
        },
        background=BackgroundTask(
            shutil.rmtree,
            temp_dir,
            True,
        ),
    )


# =========================================================
# DOWNLOAD HISTORY
# =========================================================

def serialize_download(
    record: DownloadRecord,
) -> dict:

    project = record.project
    analysis = record.analysis

    return {
        "id": record.id,

        "upload_id": record.upload_id,

        "download_type": (
            record.download_type
        ),

        "file_path": record.file_path,

        "file_name": record.file_name,

        "analysis_id": (
            record.analysis_id
        ),

        "project_id": (
            record.project_id
        ),

        "project_name": (
            project.name
            if project
            else None
        ),

        "analysis_score": (
            analysis.score
            if analysis
            else None
        ),

        "created_at": (
            record.created_at.isoformat()
            if record.created_at
            else None
        ),
    }


# =========================================================
# GET DOWNLOAD HISTORY
# =========================================================

@router.get("/history")
def get_download_history(
    analysis_id: int | None = None,
    project_id: int | None = None,
    db: Session = Depends(get_db),
):
    """
    Return download history, newest first.

    Optionally filter by analysis_id or project_id.
    """

    query = db.query(
        DownloadRecord
    ).options(
        joinedload(
            DownloadRecord.project
        ),
        joinedload(
            DownloadRecord.analysis
        ),
    )

    if analysis_id:

        query = query.filter(
            DownloadRecord.analysis_id
            == analysis_id
        )

    if project_id:

        query = query.filter(
            DownloadRecord.project_id
            == project_id
        )

    records = (
        query.order_by(
            DownloadRecord.created_at.desc()
        )
        .limit(200)
        .all()
    )

    return {
        "success": True,

        "count": len(records),

        "downloads": [
            serialize_download(record)
            for record in records
        ],
    }


# =========================================================
# DELETE DOWNLOAD HISTORY RECORD
# =========================================================

@router.delete("/history/{record_id}")
def delete_download_record(
    record_id: int,
    db: Session = Depends(get_db),
):
    """
    Remove one entry from download history.

    Does NOT delete actual project files.
    """

    record = db.get(
        DownloadRecord,
        record_id,
    )

    if not record:

        raise HTTPException(
            status_code=404,
            detail=(
                "Download record not found."
            ),
        )

    db.delete(record)
    db.commit()

    return {
        "success": True,
        "message": (
            "Download record removed."
        ),
    }