from datetime import datetime

from sqlalchemy import (
    String,
    Integer,
    Text,
    DateTime,
    ForeignKey,
    JSON,
    Boolean,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
    relationship,
)

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    projects: Mapped[list["Project"]] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )

    # =====================================================
    # USER SETTINGS
    # =====================================================

    settings: Mapped["UserSettings | None"] = relationship(
        back_populates="user",
        cascade="all, delete-orphan",
        uselist=False,
    )


class UserSettings(Base):
    __tablename__ = "user_settings"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
        index=True,
    )

    # =====================================================
    # APPEARANCE
    # =====================================================

    theme: Mapped[str] = mapped_column(
        String(30),
        default="dark",
        nullable=False,
    )

    language: Mapped[str] = mapped_column(
        String(50),
        default="English",
        nullable=False,
    )

    compact_mode: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # =====================================================
    # NOTIFICATIONS
    # =====================================================

    email_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    analysis_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    security_alerts: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    marketing_emails: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    # =====================================================
    # TIMESTAMPS
    # =====================================================

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    # =====================================================
    # USER RELATION
    # =====================================================

    user: Mapped["User"] = relationship(
        back_populates="settings",
    )


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
    )

    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    github_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    language: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    user: Mapped["User"] = relationship(
        back_populates="projects",
    )

    analyses: Mapped[list["Analysis"]] = relationship(
        back_populates="project",
        cascade="all, delete-orphan",
    )


class Analysis(Base):
    __tablename__ = "analyses"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id"),
        nullable=False,
    )

    upload_id: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="pending",
    )

    score: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    project_type: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True,
    )

    languages: Mapped[dict | None] = mapped_column(
        JSON,
        nullable=True,
    )

    frameworks: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True,
    )

    files_analyzed: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    total_functions: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    complexity: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    security_issues: Mapped[int] = mapped_column(
        Integer,
        default=0,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    completed_at: Mapped[datetime | None] = mapped_column(
        DateTime,
        nullable=True,
    )

    project: Mapped["Project"] = relationship(
        back_populates="analyses",
    )

    issues: Mapped[list["Issue"]] = relationship(
        back_populates="analysis",
        cascade="all, delete-orphan",
    )

    ai_review_issues: Mapped[
        list["AIReviewIssue"]
    ] = relationship(
        back_populates="analysis",
        cascade="all, delete-orphan",
    )


class Issue(Base):
    __tablename__ = "issues"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    analysis_id: Mapped[int] = mapped_column(
        ForeignKey("analyses.id"),
        nullable=False,
    )

    file_path: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )

    line_number: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    severity: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    recommendation: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    # ---------------------------------------------------
    # STATUS
    #
    # "open"     -> still present, not yet handled.
    # "resolved" -> user marked it fixed/handled manually,
    #               or it was auto-removed because an AI
    #               suggestion fixed the same file/line.
    # "ignored"  -> user chose to dismiss it (false
    #               positive, won't fix, etc).
    # ---------------------------------------------------

    status: Mapped[str] = mapped_column(
        String(30),
        default="open",
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    analysis: Mapped["Analysis"] = relationship(
        back_populates="issues",
    )


class AIReviewIssue(Base):
    __tablename__ = "ai_review_issues"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    analysis_id: Mapped[int] = mapped_column(
        ForeignKey("analyses.id"),
        nullable=False,
    )

    file_path: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )

    line: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True,
    )

    category: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    severity: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    title: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    problem: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    reason: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    current_code: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    suggested_code: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    why_better: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(30),
        default="pending",
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )

    analysis: Mapped["Analysis"] = relationship(
        back_populates="ai_review_issues",
    )


class DownloadRecord(Base):
    """
    Tracks every file / project download so the
    Downloads page can show real download history
    coming from the database instead of fake data.
    """

    __tablename__ = "download_records"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    project_id: Mapped[int | None] = mapped_column(
        ForeignKey("projects.id"),
        nullable=True,
    )

    analysis_id: Mapped[int | None] = mapped_column(
        ForeignKey("analyses.id"),
        nullable=True,
    )

    upload_id: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    download_type: Mapped[str] = mapped_column(
        String(20),
        default="file",
    )
    # "file" | "project"

    file_path: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True,
    )

    file_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
    )

    project: Mapped["Project | None"] = relationship()

    analysis: Mapped["Analysis | None"] = relationship()