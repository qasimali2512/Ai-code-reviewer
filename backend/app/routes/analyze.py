from fastapi import (
    APIRouter,
    UploadFile,
    File,
    HTTPException,
    Depends,
    Form,
)

from pathlib import Path
import shutil
import uuid
import zipfile

from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import (
    Project,
    Analysis,
    Issue,
)
from app.services.analysis_service import (
    analyze_project,
)
from app.services.reanalysis_service import (
    reanalyze_project,
)

from app.services.review_applier import (
    get_project_root,
)


router = APIRouter(
    prefix="/api/analyze",
    tags=["Code Analysis"],
)


# =========================================================
# UPLOAD DIRECTORY
# =========================================================

UPLOAD_DIR = Path("uploads")

UPLOAD_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


# =========================================================
# SAFE ZIP EXTRACTION
# =========================================================

def safe_extract_zip(
    zip_file: zipfile.ZipFile,
    destination: Path,
):
    """
    Safely extract ZIP contents.

    Prevents path traversal such as:

        ../../malicious_file.py
    """

    destination = destination.resolve()

    for member in zip_file.infolist():

        member_path = (
            destination
            / member.filename
        ).resolve()

        try:

            member_path.relative_to(
                destination
            )

        except ValueError:

            raise HTTPException(
                status_code=400,
                detail="Unsafe ZIP file detected.",
            )

    zip_file.extractall(
        destination
    )


# =========================================================
# ANALYZE UPLOADED CODE
# =========================================================

@router.post("/")
async def analyze_code(
    file: UploadFile = File(...),
    user_id: int = Form(...),
    project_name: str = Form(...),
    db: Session = Depends(get_db),
):
    """
    Analyze an uploaded source file
    or complete ZIP project.
    """

    # =====================================================
    # 1. VALIDATE USER
    # =====================================================

    if not user_id:
        raise HTTPException(
            status_code=400,
            detail="User ID is required.",
        )

    # =====================================================
    # 2. VALIDATE PROJECT NAME
    # =====================================================

    project_name = project_name.strip()

    if not project_name:
        raise HTTPException(
            status_code=400,
            detail="Project name is required.",
        )

    if len(project_name) > 80:
        raise HTTPException(
            status_code=400,
            detail="Project name must be 80 characters or less.",
        )

    # =====================================================
    # 3. VALIDATE UPLOAD
    # =====================================================

    if not file.filename:

        raise HTTPException(
            status_code=400,
            detail="No file uploaded.",
        )

    # =====================================================
    # 3. CREATE UNIQUE DIRECTORY
    # =====================================================

    upload_id = str(
        uuid.uuid4()
    )

    project_dir = (
        UPLOAD_DIR / upload_id
    )

    project_dir.mkdir(
        parents=True,
        exist_ok=True,
    )

    # =====================================================
    # 4. SAFE FILE NAME
    # =====================================================

    safe_filename = Path(
        file.filename
    ).name

    if not safe_filename:

        raise HTTPException(
            status_code=400,
            detail="Invalid filename.",
        )

    uploaded_file = (
        project_dir / safe_filename
    )

    # =====================================================
    # 5. SAVE UPLOAD
    # =====================================================

    try:

        with open(
            uploaded_file,
            "wb",
        ) as buffer:

            shutil.copyfileobj(
                file.file,
                buffer,
            )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to save uploaded file: "
                f"{str(error)}"
            ),
        )

    # =====================================================
    # 6. PREPARE PROJECT
    # =====================================================

    if safe_filename.lower().endswith(
        ".zip"
    ):

        extract_dir = (
            project_dir / "project"
        )

        extract_dir.mkdir(
            parents=True,
            exist_ok=True,
        )

        try:

            with zipfile.ZipFile(
                uploaded_file,
                "r",
            ) as zip_ref:

                safe_extract_zip(
                    zip_ref,
                    extract_dir,
                )

        except zipfile.BadZipFile:

            raise HTTPException(
                status_code=400,
                detail="Invalid ZIP file.",
            )

        scan_path = extract_dir

    else:

        scan_path = project_dir

    # =====================================================
    # 7. RUN ANALYSIS
    # =====================================================

    try:

        analysis_result = analyze_project(
            str(scan_path)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=(
                "Analysis failed: "
                f"{str(error)}"
            ),
        )

    # =====================================================
    # 8. EXTRACT PROJECT INFORMATION
    # =====================================================

    project_info = (
        analysis_result.get(
            "project",
            {},
        )
    )

    if not isinstance(
        project_info,
        dict,
    ):
        project_info = {}

    languages = (
        analysis_result.get(
            "languages",
            {},
        )
    )

    if not isinstance(
        languages,
        dict,
    ):
        languages = {}

    frameworks = (
        project_info.get(
            "frameworks",
            analysis_result.get(
                "frameworks",
                [],
            ),
        )
    )

    if not isinstance(
        frameworks,
        list,
    ):
        frameworks = []

    project_type = (
        project_info.get(
            "project_type"
        )
    )

    # =====================================================
    # 9. CREATE PROJECT AUTOMATICALLY
    # =====================================================

    # The project name comes from the New Analysis form.
    # The database automatically generates project.id.

    primary_language = None

    if languages:
        primary_language = max(
            languages,
            key=languages.get,
        )

    project = Project(
        user_id=user_id,
        name=project_name,
        language=primary_language,
    )

    db.add(project)

    # Flush gives us the database-generated Project ID
    # without committing the transaction yet.
    db.flush()

    # =====================================================
    # 10. CREATE ANALYSIS RECORD
    # =====================================================

    analysis = Analysis(
        project_id=project.id,

        upload_id=upload_id,

        status="completed",

        score=analysis_result.get(
            "score",
            0,
        ),

        project_type=project_type,

        languages=languages,

        frameworks=frameworks,

        files_analyzed=(
            analysis_result.get(
                "files_analyzed",
                0,
            )
        ),

        total_functions=(
            analysis_result.get(
                "total_functions",
                0,
            )
        ),

        complexity=(
            analysis_result.get(
                "complexity",
                0,
            )
        ),

        security_issues=(
            analysis_result.get(
                "security_issues",
                0,
            )
        ),
    )

    db.add(
        analysis
    )

    db.commit()

    db.refresh(
        analysis
    )

    # =====================================================
    # 11. SAVE ALL FILE ISSUES
    # =====================================================

    for file_result in (
        analysis_result.get(
            "files",
            [],
        )
    ):

        file_name = (
            file_result.get(
                "relative_path",
                file_result.get(
                    "file",
                    "unknown",
                ),
            )
        )

        # =================================================
        # SECURITY ISSUES
        # =================================================

        for security_issue in (
            file_result.get(
                "security",
                [],
            )
        ):

            issue = Issue(
                analysis_id=analysis.id,

                file_path=file_name,

                line_number=(
                    security_issue.get(
                        "line"
                    )
                ),

                severity=(
                    security_issue.get(
                        "severity",
                        "medium",
                    )
                ),

                category=(
                    security_issue.get(
                        "type",
                        "security",
                    )
                ),

                message=(
                    security_issue.get(
                        "message",
                        "Security issue detected.",
                    )
                ),

                recommendation=(
                    security_issue.get(
                        "recommendation",
                        (
                            "Review this security "
                            "issue and apply an "
                            "appropriate secure fix."
                        ),
                    )
                ),
            )

            db.add(
                issue
            )

        # =================================================
        # COMMENT ISSUES
        # =================================================

        for comment_issue in (
            file_result.get(
                "comments",
                [],
            )
        ):

            issue = Issue(
                analysis_id=analysis.id,

                file_path=file_name,

                line_number=(
                    comment_issue.get(
                        "line"
                    )
                ),

                severity=(
                    comment_issue.get(
                        "severity",
                        "info",
                    )
                ),

                category=(
                    comment_issue.get(
                        "type",
                        "comment",
                    )
                ),

                message=(
                    comment_issue.get(
                        "message",
                        "Comment detected.",
                    )
                ),

                recommendation=(
                    comment_issue.get(
                        "recommendation",
                        (
                            "Review this comment "
                            "and keep it only if "
                            "it provides useful "
                            "context."
                        ),
                    )
                ),
            )

            db.add(
                issue
            )

    # =====================================================
    # 12. COMMIT ISSUES
    # =====================================================

    db.commit()

    # =====================================================
    # 13. RESPONSE
    # =====================================================

    return {
        "success": True,

        "project_id": project.id,

        "analysis_id": analysis.id,

        "upload_id": upload_id,

        "filename": safe_filename,

        "project": project_info,

        "summary": {

            "score": (
                analysis_result.get(
                    "score",
                    0,
                )
            ),

            "files_analyzed": (
                analysis_result.get(
                    "files_analyzed",
                    0,
                )
            ),

            "languages": languages,

            "analyzed_languages": (
                analysis_result.get(
                    "analyzed_languages",
                    {},
                )
            ),

            "frameworks": frameworks,

            "project_type": project_type,

            "functions": (
                analysis_result.get(
                    "total_functions",
                    0,
                )
            ),

            "complexity": (
                analysis_result.get(
                    "complexity",
                    0,
                )
            ),

            "security_issues": (
                analysis_result.get(
                    "security_issues",
                    0,
                )
            ),

            "total_issues": (
                analysis_result.get(
                    "total_issues",
                    0,
                )
            ),
        },

        "files": (
            analysis_result.get(
                "files",
                [],
            )
        ),
    }


# =========================================================
# RE-ANALYZE EXISTING ANALYSIS
# =========================================================

@router.post("/reanalyze/{analysis_id}")
def reanalyze_analysis_endpoint(
    analysis_id: int,
    db: Session = Depends(get_db),
):
    """
    Re-run analysis on an existing project.
    Creates a NEW Analysis database record and returns its ID.
    """

    analysis = db.get(Analysis, analysis_id)

    if not analysis:
        raise HTTPException(
            status_code=404,
            detail=f"Analysis with id {analysis_id} not found.",
        )

    # -------------------------------------------------
    # Resolve the project directory using the stored
    # upload_id whenever available (reliable). Falls
    # back to scanning the uploads directory for older
    # analyses created before upload_id was tracked.
    # -------------------------------------------------

    resolved_upload_id = analysis.upload_id
    scan_path = None

    if resolved_upload_id:

        try:
            project_root_result = get_project_root(
                resolved_upload_id
            )

            if project_root_result.get("success"):
                scan_path = project_root_result["path"]

        except Exception:
            scan_path = None

    if not scan_path:

        upload_dir = Path("uploads")

        if upload_dir.exists():
            for sub in upload_dir.iterdir():
                if sub.is_dir():
                    scan_path = sub
                    resolved_upload_id = sub.name
                    break

        if not scan_path:
            scan_path = upload_dir

    try:
        reanalysis_result = reanalyze_project(
            project_path=str(scan_path),
            project_id=analysis.project_id,
            db=db,
            upload_id=resolved_upload_id,
        )

        new_id = reanalysis_result.get("id") or reanalysis_result.get("analysis_id")

        return {
            "success": True,
            "message": "Re-analysis completed successfully and saved in database.",
            "analysis_id": new_id,
            "new_analysis_id": new_id,
            "analysis": reanalysis_result,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Re-analysis failed: {str(error)}",
        )