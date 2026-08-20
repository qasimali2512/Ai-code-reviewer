from __future__ import annotations

import shutil
import tempfile
from pathlib import Path

from fastapi import (
    APIRouter,
    File,
    Form,
    HTTPException,
    UploadFile,
)

from fastapi.responses import (
    FileResponse,
)

from starlette.background import (
    BackgroundTask,
)

from pydantic import BaseModel

from app.services.code_cleaner import (
    clean_file,
)

from app.services.github_cleaner import (
    clean_github_repository,
)

from app.services.text_cleaner import (
    clean_text,
)

from app.services.zip_cleaner import (
    clean_uploaded_zip,
)


router = APIRouter(
    prefix="/api/clean",
    tags=["Code Cleaning"],
)


# =========================================================
# REQUEST MODELS
# =========================================================

class TextCleanRequest(
    BaseModel
):
    code: str
    language: str


class GithubCleanRequest(
    BaseModel
):
    github_url: str
    branch: str | None = None


# =========================================================
# ERROR HELPER
# =========================================================

def _safe_string(value):
    """
    Convert any value into a frontend-safe string.

    Prevents Python dictionaries/objects from being
    accidentally returned as the main error message.
    """

    if value is None:
        return ""

    if isinstance(
        value,
        str,
    ):
        return value

    try:
        return str(value)

    except Exception:
        return "Unknown error."


def _build_cleaner_error(
    result,
):
    """
    Convert cleaner result into a consistent,
    JSON-safe error response.
    """

    if not isinstance(
        result,
        dict,
    ):
        return {
            "success": False,
            "error_type": "invalid_cleaner_response",
            "message": (
                "Code cleaner returned an invalid response."
            ),
        }

    message = result.get(
        "message"
    )

    if not message:
        message = result.get(
            "error"
        )

    if not message:
        message = (
            "Unable to clean file."
        )

    error_response = {
        "success": False,
        "error_type": _safe_string(
            result.get(
                "error_type",
                "cleaning_error",
            )
        ),
        "message": _safe_string(
            message
        ),
    }

    # -----------------------------------------------------
    # Syntax error information
    # -----------------------------------------------------

    syntax_error = result.get(
        "syntax_error"
    )

    if syntax_error:

        if isinstance(
            syntax_error,
            dict,
        ):
            syntax_message = (
                syntax_error.get(
                    "message"
                )
                or "Syntax error detected."
            )

            syntax_data = {
                "message": _safe_string(
                    syntax_message
                ),
            }

            if syntax_error.get(
                "line"
            ) is not None:
                syntax_data["line"] = (
                    syntax_error.get(
                        "line"
                    )
                )

            if syntax_error.get(
                "column"
            ) is not None:
                syntax_data["column"] = (
                    syntax_error.get(
                        "column"
                    )
                )

            if syntax_error.get(
                "text"
            ):
                syntax_data["text"] = (
                    _safe_string(
                        syntax_error.get(
                            "text"
                        )
                    )
                )

            error_response[
                "syntax_error"
            ] = syntax_data

        else:
            error_response[
                "syntax_error"
            ] = {
                "message": _safe_string(
                    syntax_error
                )
            }

    # -----------------------------------------------------
    # Details
    # -----------------------------------------------------

    if result.get(
        "details"
    ):
        error_response[
            "details"
        ] = _safe_string(
            result.get(
                "details"
            )
        )

    return error_response


# =========================================================
# SINGLE FILE
# =========================================================

@router.post("/")
@router.post("/file")
async def clean_single_file(
    file: UploadFile = File(...),
):
    """
    Clean a single uploaded source file.

    Supports:

        POST /api/clean/
        POST /api/clean/file
    """

    # =====================================================
    # 1. Validate uploaded file
    # =====================================================

    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error_type": "missing_file",
                "message": "No file uploaded.",
            },
        )

    safe_name = Path(
        file.filename
    ).name

    if not safe_name:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "error_type": "invalid_filename",
                "message": "Invalid file name.",
            },
        )

    # =====================================================
    # 2. Temporary directory
    # =====================================================

    temp_dir = Path(
        tempfile.mkdtemp(
            prefix="codelens-clean-file-"
        )
    )

    try:

        # =================================================
        # 3. Create safe file path
        # =================================================

        path = (
            temp_dir
            / safe_name
        )

        # =================================================
        # 4. Save uploaded file
        # =================================================

        try:

            with path.open(
                "wb"
            ) as buffer:

                shutil.copyfileobj(
                    file.file,
                    buffer,
                )

        except Exception as exc:

            raise HTTPException(
                status_code=500,
                detail={
                    "success": False,
                    "error_type": "save_error",
                    "message": (
                        "Failed to save uploaded file."
                    ),
                    "details": (
                        f"{type(exc).__name__}: {exc}"
                    ),
                },
            )

        # =================================================
        # 5. Read original source
        # =================================================

        try:

            original_code = (
                path.read_text(
                    encoding="utf-8"
                )
            )

        except UnicodeDecodeError:

            raise HTTPException(
                status_code=400,
                detail={
                    "success": False,
                    "error_type": "encoding_error",
                    "message": (
                        "This file is not a "
                        "supported UTF-8 source file."
                    ),
                },
            )

        except Exception as exc:

            raise HTTPException(
                status_code=500,
                detail={
                    "success": False,
                    "error_type": "read_error",
                    "message": (
                        "Unable to read uploaded file."
                    ),
                    "details": (
                        f"{type(exc).__name__}: {exc}"
                    ),
                },
            )

        # =================================================
        # 6. Run cleaner
        # =================================================

        try:

            result = clean_file(
                str(path)
            )

        except Exception as exc:

            # ---------------------------------------------
            # IMPORTANT:
            #
            # This catches errors such as:
            #
            # re.error:
            # missing ), unterminated subpattern
            #
            # and converts them into JSON instead of
            # allowing an unhandled exception.
            # ---------------------------------------------

            error_message = (
                f"{type(exc).__name__}: {exc}"
            )

            print(
                "SINGLE FILE CLEANER ERROR:",
                repr(exc),
            )

            raise HTTPException(
                status_code=400,
                detail={
                    "success": False,
                    "error_type": "cleaner_exception",
                    "message": (
                        "Code cleaner failed."
                    ),
                    "details": error_message,
                },
            )

        # =================================================
        # 7. Validate cleaner response
        # =================================================

        if not isinstance(
            result,
            dict,
        ):

            raise HTTPException(
                status_code=500,
                detail={
                    "success": False,
                    "error_type": "invalid_cleaner_response",
                    "message": (
                        "Code cleaner returned "
                        "an invalid response."
                    ),
                },
            )

        # =================================================
        # 8. Handle cleaner failure
        # =================================================

        if not result.get(
            "success",
            False,
        ):

            error_response = (
                _build_cleaner_error(
                    result
                )
            )

            raise HTTPException(
                status_code=400,
                detail=error_response,
            )

        # =================================================
        # 9. Get cleaned code
        # =================================================

        cleaned_code = result.get(
            "code",
            "",
        )

        if cleaned_code is None:
            cleaned_code = ""

        cleaned_code = _safe_string(
            cleaned_code
        )

        # =================================================
        # 10. Get warnings
        # =================================================

        warnings = result.get(
            "warnings",
            [],
        )

        if not isinstance(
            warnings,
            list,
        ):
            warnings = [
                warnings
            ]

        warnings = [
            _safe_string(
                warning
            )
            for warning in warnings
        ]

        # =================================================
        # 11. Get rules
        # =================================================

        rules_applied = result.get(
            "rules_applied",
            [],
        )

        if not isinstance(
            rules_applied,
            list,
        ):
            rules_applied = []

        rules = []

        for rule in rules_applied:

            rule_id = _safe_string(
                rule
            )

            rules.append(
                {
                    "id": rule_id,
                    "name": (
                        rule_id
                        .replace(
                            "_",
                            " ",
                        )
                        .title()
                    ),
                    "issues": 1,
                    "status": "detected",
                }
            )

        # =================================================
        # 12. Return successful result
        # =================================================

        return {
            "success": True,

            "source": "file",

            "filename": safe_name,

            "language": result.get(
                "language"
            ),

            "formatter": result.get(
                "formatter"
            ),

            "original_code": original_code,

            "cleaned_code": cleaned_code,

            "changed": result.get(
                "changed",
                original_code != cleaned_code,
            ),

            "rules_applied": rules_applied,

            "stats": result.get(
                "stats",
                {},
            ),

            "warnings": warnings,

            "rules": rules,

            "output": result,
        }

    finally:

        # =================================================
        # 13. Always delete temporary directory
        # =================================================

        shutil.rmtree(
            temp_dir,
            ignore_errors=True,
        )


# =========================================================
# SINGLE TEXT
# =========================================================

@router.post("/text")
async def clean_pasted_text(
    request: TextCleanRequest,
):

    if not request.code.strip():

        raise HTTPException(
            status_code=400,
            detail="Code cannot be empty.",
        )

    if not request.language.strip():

        raise HTTPException(
            status_code=400,
            detail="Language is required.",
        )

    try:

        return clean_text(
            request.code,
            request.language,
        )

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "TEXT CLEANER ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "Text cleaning failed: "
                f"{exc}"
            ),
        )


# =========================================================
# ZIP
# =========================================================

@router.post("/zip")
async def clean_zip(
    file: UploadFile = File(...),
):

    if not file.filename:

        raise HTTPException(
            status_code=400,
            detail="No ZIP file uploaded.",
        )

    if not file.filename.lower().endswith(
        ".zip"
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "Please upload a .zip "
                "project archive."
            ),
        )

    temp_input = Path(
        tempfile.mkdtemp(
            prefix="codelens-clean-upload-"
        )
    )

    input_path = (
        temp_input
        / Path(file.filename).name
    )

    try:

        with input_path.open(
            "wb"
        ) as buffer:

            shutil.copyfileobj(
                file.file,
                buffer,
            )

        result, work_dir = (
            clean_uploaded_zip(
                input_path
            )
        )

        output_zip = (
            Path(work_dir)
            / "cleaned-project.zip"
        )

        if not output_zip.exists():

            shutil.rmtree(
                work_dir,
                ignore_errors=True,
            )

            raise HTTPException(
                status_code=500,
                detail=(
                    "Cleaner finished but "
                    "cleaned ZIP was not created."
                ),
            )

        return FileResponse(
            path=output_zip,
            media_type="application/zip",
            filename=(
                "codelens-cleaned-project.zip"
            ),
            headers={
                "Cache-Control": (
                    "no-store, no-cache, "
                    "must-revalidate, max-age=0"
                ),
                "Pragma": "no-cache",
                "Expires": "0",
            },
            background=BackgroundTask(
                shutil.rmtree,
                work_dir,
                True,
            ),
        )

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "ZIP CLEANER ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "ZIP cleaning failed: "
                f"{exc}"
            ),
        )

    finally:

        shutil.rmtree(
            temp_input,
            ignore_errors=True,
        )


# =========================================================
# GITHUB
# =========================================================

@router.post("/github")
async def clean_github(
    github_url: str | None = Form(
        default=None
    ),
    branch: str | None = Form(
        default=None
    ),
):

    if not github_url:

        raise HTTPException(
            status_code=400,
            detail=(
                "GitHub repository URL is required."
            ),
        )

    github_url = github_url.strip()

    try:

        result, work_dir = (
            clean_github_repository(
                github_url,
                branch,
            )
        )

        output_zip = (
            Path(work_dir)
            / "cleaned-project.zip"
        )

        if not output_zip.exists():

            shutil.rmtree(
                work_dir,
                ignore_errors=True,
            )

            raise HTTPException(
                status_code=500,
                detail=(
                    "Cleaned GitHub ZIP "
                    "was not created."
                ),
            )

        return FileResponse(
            path=output_zip,
            media_type="application/zip",
            filename=(
                "codelens-github-cleaned-project.zip"
            ),
            headers={
                "Cache-Control": (
                    "no-store, no-cache, "
                    "must-revalidate, max-age=0"
                ),
                "Pragma": "no-cache",
                "Expires": "0",
            },
            background=BackgroundTask(
                shutil.rmtree,
                work_dir,
                True,
            ),
        )

    except HTTPException:
        raise

    except Exception as exc:

        print(
            "GITHUB CLEANER ERROR:",
            repr(exc),
        )

        raise HTTPException(
            status_code=500,
            detail=(
                "GitHub cleaning failed: "
                f"{exc}"
            ),
        )


# =========================================================
# GITHUB PREVIEW
# =========================================================

@router.post("/github/preview")
async def preview_github(
    github_url: str | None = Form(
        default=None
    ),
    branch: str | None = Form(
        default=None
    ),
):

    if not github_url:

        raise HTTPException(
            status_code=400,
            detail=(
                "GitHub repository URL is required."
            ),
        )

    github_url = github_url.strip()

    work_dir = None

    try:

        result, work_dir = (
            clean_github_repository(
                github_url,
                branch,
            )
        )

        return {
            "success": True,
            "source": "github",
            "github_url": github_url,
            "branch": branch,
            "result": result,
        }

    except HTTPException:
        raise

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                "GitHub preview failed: "
                f"{exc}"
            ),
        )

    finally:

        if work_dir:

            shutil.rmtree(
                work_dir,
                ignore_errors=True,
            )