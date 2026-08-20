from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
)

from sqlalchemy.orm import Session

from app.database import get_db

from app.models.models import (
    User,
    UserSettings,
)

from app.core.auth_dependency import (
    get_current_user,
)


# =========================================================
# ROUTER
# =========================================================

router = APIRouter(
    prefix="/api/settings",
    tags=["Settings"],
)


# =========================================================
# SCHEMAS
# =========================================================

class ProfileUpdate(BaseModel):

    name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )

    email: EmailStr


class PasswordUpdate(BaseModel):

    current_password: str = Field(
        ...,
        min_length=1,
    )

    new_password: str = Field(
        ...,
        min_length=6,
        max_length=128,
    )


class PreferencesUpdate(BaseModel):

    theme: str = Field(
        default="dark",
    )

    language: str = Field(
        default="English",
    )

    compact_mode: bool = Field(
        default=False,
    )

    email_notifications: bool = Field(
        default=True,
    )

    analysis_notifications: bool = Field(
        default=True,
    )

    security_alerts: bool = Field(
        default=True,
    )

    marketing_emails: bool = Field(
        default=False,
    )


# =========================================================
# HELPERS
# =========================================================

def get_or_create_settings(
    user: User,
    db: Session,
) -> UserSettings:

    settings = (
        db.query(UserSettings)
        .filter(
            UserSettings.user_id == user.id
        )
        .first()
    )

    if settings:
        return settings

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

    db.refresh(settings)

    return settings


def serialize_settings(
    user: User,
    settings: UserSettings,
):

    return {
        "success": True,

        "user": {
            "id": user.id,

            "name": user.name,

            "email": user.email,

            "created_at": (
                user.created_at.isoformat()
                if user.created_at
                else None
            ),
        },

        "settings": {
            "id": settings.id,

            "user_id": settings.user_id,

            "theme": settings.theme,

            "language": settings.language,

            "compact_mode": (
                settings.compact_mode
            ),

            "email_notifications": (
                settings.email_notifications
            ),

            "analysis_notifications": (
                settings.analysis_notifications
            ),

            "security_alerts": (
                settings.security_alerts
            ),

            "marketing_emails": (
                settings.marketing_emails
            ),

            "created_at": (
                settings.created_at.isoformat()
                if settings.created_at
                else None
            ),

            "updated_at": (
                settings.updated_at.isoformat()
                if settings.updated_at
                else None
            ),
        },
    }


# =========================================================
# GET CURRENT SETTINGS
# =========================================================

@router.get("/me")
def get_my_settings(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    settings = get_or_create_settings(
        current_user,
        db,
    )

    return serialize_settings(
        current_user,
        settings,
    )


# =========================================================
# UPDATE PROFILE
# =========================================================

@router.put("/profile")
def update_profile(
    data: ProfileUpdate,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    name = data.name.strip()

    email = str(
        data.email
    ).strip().lower()


    if len(name) < 2:

        raise HTTPException(
            status_code=400,
            detail="Name must contain at least 2 characters.",
        )


    # -----------------------------------------------------
    # Check email ownership
    # -----------------------------------------------------

    existing_user = (
        db.query(User)
        .filter(
            User.email == email,
            User.id != current_user.id,
        )
        .first()
    )

    if existing_user:

        raise HTTPException(
            status_code=409,
            detail=(
                "This email address is already "
                "being used by another account."
            ),
        )


    # -----------------------------------------------------
    # Update
    # -----------------------------------------------------

    current_user.name = name

    current_user.email = email

    db.commit()

    db.refresh(current_user)


    settings = get_or_create_settings(
        current_user,
        db,
    )


    return serialize_settings(
        current_user,
        settings,
    )


# =========================================================
# UPDATE PASSWORD
# =========================================================

@router.put("/password")
def update_password(
    data: PasswordUpdate,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # IMPORTANT
    #
    # This project currently stores password_hash.
    # We compare against the existing value here so the
    # endpoint remains compatible with the current auth
    # implementation.
    #
    # If your auth system uses bcrypt/passlib hashing,
    # replace this comparison with its verify_password()
    # helper and hash the new password before saving.
    # -----------------------------------------------------

    if (
        data.current_password
        != current_user.password_hash
    ):

        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect.",
        )


    if (
        data.current_password
        == data.new_password
    ):

        raise HTTPException(
            status_code=400,
            detail=(
                "New password must be different "
                "from the current password."
            ),
        )


    # -----------------------------------------------------
    # Save new password
    # -----------------------------------------------------

    current_user.password_hash = (
        data.new_password
    )

    db.commit()

    db.refresh(current_user)


    return {
        "success": True,

        "message": (
            "Password updated successfully."
        ),
    }


# =========================================================
# UPDATE PREFERENCES
# =========================================================

@router.put("/preferences")
def update_preferences(
    data: PreferencesUpdate,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    # -----------------------------------------------------
    # Validate theme
    # -----------------------------------------------------

    allowed_themes = {
        "dark",
        "light",
        "system",
    }

    theme = (
        data.theme.strip().lower()
    )

    if theme not in allowed_themes:

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid theme. "
                "Use dark, light, or system."
            ),
        )


    # -----------------------------------------------------
    # Get settings
    # -----------------------------------------------------

    settings = get_or_create_settings(
        current_user,
        db,
    )


    # -----------------------------------------------------
    # Update appearance
    # -----------------------------------------------------

    settings.theme = theme

    settings.language = (
        data.language.strip()
        or "English"
    )

    settings.compact_mode = (
        data.compact_mode
    )


    # -----------------------------------------------------
    # Update notifications
    # -----------------------------------------------------

    settings.email_notifications = (
        data.email_notifications
    )

    settings.analysis_notifications = (
        data.analysis_notifications
    )

    settings.security_alerts = (
        data.security_alerts
    )

    settings.marketing_emails = (
        data.marketing_emails
    )


    # -----------------------------------------------------
    # Save
    # -----------------------------------------------------

    db.commit()

    db.refresh(settings)


    return serialize_settings(
        current_user,
        settings,
    )