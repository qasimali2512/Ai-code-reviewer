from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from pydantic import (
    BaseModel,
    EmailStr,
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import (
    User,
    UserSettings,
)

from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
)

from app.core.auth_dependency import (
    get_current_user,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)


# =========================================================
# SCHEMAS
# =========================================================

class SignupRequest(BaseModel):

    name: str

    email: EmailStr

    password: str


class LoginRequest(BaseModel):

    email: EmailStr

    password: str


# =========================================================
# SIGNUP
# =========================================================

@router.post("/signup")
def signup(
    request: SignupRequest,
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # Normalize input
    # -----------------------------------------------------

    name = request.name.strip()

    email = (
        request.email
        .lower()
        .strip()
    )


    # -----------------------------------------------------
    # Validate name
    # -----------------------------------------------------

    if not name:

        raise HTTPException(
            status_code=400,
            detail="Name is required.",
        )


    # -----------------------------------------------------
    # Validate password
    # -----------------------------------------------------

    if len(request.password) < 8:

        raise HTTPException(
            status_code=400,
            detail=(
                "Password must be at least "
                "8 characters."
            ),
        )


    # -----------------------------------------------------
    # Check existing user
    # -----------------------------------------------------

    existing_user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )


    if existing_user:

        raise HTTPException(
            status_code=409,
            detail=(
                "An account with this "
                "email already exists."
            ),
        )


    # -----------------------------------------------------
    # Create user
    # -----------------------------------------------------

    user = User(
        name=name,
        email=email,
        password_hash=hash_password(
            request.password
        ),
    )


    db.add(user)

    db.commit()

    db.refresh(user)


    # =====================================================
    # CREATE DEFAULT USER SETTINGS
    # =====================================================

    settings = UserSettings(
        user_id=user.id,

        theme="dark",

        language="English",

        compact_mode=False,

        email_notifications=True,

        analysis_notifications=True,

        security_alerts=True,

        marketing_emails=False,
    )


    db.add(settings)

    db.commit()


    # -----------------------------------------------------
    # Create access token
    # -----------------------------------------------------

    token = create_access_token(
        user_id=user.id,
        email=user.email,
    )


    # -----------------------------------------------------
    # Response
    # -----------------------------------------------------

    return {

        "success": True,

        "message": (
            "Account created successfully."
        ),

        "token": token,

        "user": {

            "id": user.id,

            "name": user.name,

            "email": user.email,
        },
    }


# =========================================================
# LOGIN
# =========================================================

@router.post("/login")
def login(
    request: LoginRequest,
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # Normalize email
    # -----------------------------------------------------

    email = (
        request.email
        .lower()
        .strip()
    )


    # -----------------------------------------------------
    # Find user
    # -----------------------------------------------------

    user = (
        db.query(User)
        .filter(
            User.email == email
        )
        .first()
    )


    if not user:

        raise HTTPException(
            status_code=401,
            detail=(
                "Invalid email or password."
            ),
        )


    # -----------------------------------------------------
    # Verify password
    # -----------------------------------------------------

    if not verify_password(
        request.password,
        user.password_hash,
    ):

        raise HTTPException(
            status_code=401,
            detail=(
                "Invalid email or password."
            ),
        )


    # =====================================================
    # MAKE SURE SETTINGS EXIST
    # =====================================================

    settings = (
        db.query(UserSettings)
        .filter(
            UserSettings.user_id == user.id
        )
        .first()
    )


    if not settings:

        settings = UserSettings(

            user_id=user.id,

            theme="dark",

            language="English",

            compact_mode=False,

            email_notifications=True,

            analysis_notifications=True,

            security_alerts=True,

            marketing_emails=False,
        )

        db.add(settings)

        db.commit()


    # -----------------------------------------------------
    # Create access token
    # -----------------------------------------------------

    token = create_access_token(
        user_id=user.id,
        email=user.email,
    )


    # -----------------------------------------------------
    # Response
    # -----------------------------------------------------

    return {

        "success": True,

        "message": (
            "Login successful."
        ),

        "token": token,

        "user": {

            "id": user.id,

            "name": user.name,

            "email": user.email,
        },
    }


# =========================================================
# CURRENT LOGGED-IN USER
# =========================================================
#
# Sidebar / Settings / Dashboard can use this endpoint
# to get the real user from the database.
#
# GET:
# /api/auth/me
#
# Requires:
# Authorization: Bearer <token>
#
# =========================================================

@router.get("/me")
def get_me(
    current_user: User = Depends(
        get_current_user
    ),
):

    return {

        "success": True,

        "user": {

            "id": current_user.id,

            "name": current_user.name,

            "email": current_user.email,
        },
    }


# =========================================================
# LOGOUT
# =========================================================
#
# JWT authentication is stateless, so the frontend removes
# the token. This endpoint exists for a clean API flow.
#
# =========================================================

@router.post("/logout")
def logout(
    current_user: User = Depends(
        get_current_user
    ),
):

    return {

        "success": True,

        "message": "Logout successful.",
    }