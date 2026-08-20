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

from app.core.auth import (
    get_current_user,
)

from app.services.auth_service import (
    hash_password,
    verify_password,
)


router = APIRouter(
    prefix="/api/settings",
    tags=["Settings"],
)


# =========================================================
# SCHEMAS
# =========================================================

class ProfileUpdateRequest(BaseModel):
    name: str
    email: EmailStr


class PasswordUpdateRequest(BaseModel):
    current_password: str
    new_password: str


class PreferencesUpdateRequest(BaseModel):
    theme: str = "dark"
    language: str = "English"
    compact_mode: bool = False
    email_notifications: bool = True
    analysis_notifications: bool = True
    security_alerts: bool = True
    marketing_emails: bool = False


# =========================================================
# SETTINGS HELPER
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


# =========================================================
# GET SETTINGS
# =========================================================

@router.get("/me")
def get_settings(
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    settings = get_or_create_settings(
        current_user,
        db,
    )

    return {
        "success": True,
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
            "created_at": (
                current_user.created_at.isoformat()
                if current_user.created_at
                else None
            ),
        },
        "settings": {
            "theme": settings.theme,
            "language": settings.language,
            "compact_mode": settings.compact_mode,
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
        },
    }


# =========================================================
# UPDATE PROFILE
# =========================================================

@router.put("/profile")
def update_profile(
    request: ProfileUpdateRequest,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    name = request.name.strip()
    email = request.email.lower().strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name is required.",
        )

    if len(name) > 100:
        raise HTTPException(
            status_code=400,
            detail="Name is too long.",
        )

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
            detail="This email is already being used.",
        )

    current_user.name = name
    current_user.email = email

    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "message": "Profile updated successfully.",
        "user": {
            "id": current_user.id,
            "name": current_user.name,
            "email": current_user.email,
        },
    }


# =========================================================
# UPDATE PASSWORD
# =========================================================

@router.put("/password")
def update_password(
    request: PasswordUpdateRequest,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    if not verify_password(
        request.current_password,
        current_user.password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect.",
        )

    if len(request.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail=(
                "New password must be at least "
                "8 characters."
            ),
        )

    if request.current_password == request.new_password:
        raise HTTPException(
            status_code=400,
            detail=(
                "New password must be different "
                "from the current password."
            ),
        )

    current_user.password_hash = hash_password(
        request.new_password
    )

    db.commit()

    return {
        "success": True,
        "message": "Password updated successfully.",
    }


# =========================================================
# UPDATE PREFERENCES
# =========================================================

@router.put("/preferences")
def update_preferences(
    request: PreferencesUpdateRequest,
    current_user: User = Depends(
        get_current_user
    ),
    db: Session = Depends(get_db),
):

    allowed_themes = {
        "dark",
        "light",
        "system",
    }

    if request.theme not in allowed_themes:
        raise HTTPException(
            status_code=400,
            detail="Invalid theme.",
        )

    settings = get_or_create_settings(
        current_user,
        db,
    )

    settings.theme = request.theme
    settings.language = request.language
    settings.compact_mode = request.compact_mode

    settings.email_notifications = (
        request.email_notifications
    )

    settings.analysis_notifications = (
        request.analysis_notifications
    )

    settings.security_alerts = (
        request.security_alerts
    )

    settings.marketing_emails = (
        request.marketing_emails
    )

    db.commit()
    db.refresh(settings)

    return {
        "success": True,
        "message": "Preferences saved successfully.",
        "settings": {
            "theme": settings.theme,
            "language": settings.language,
            "compact_mode": settings.compact_mode,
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
        },
    }