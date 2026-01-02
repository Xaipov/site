from datetime import datetime
from typing import Optional, List
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    password_hash: str
    role: str = Field(default="ADMIN")
    telegram_id: Optional[int] = Field(default=None, index=True, unique=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Country(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    name_en: Optional[str] = None
    slug: str = Field(index=True, unique=True)
    description: Optional[str] = None
    description_en: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    programs: List["Program"] = Relationship(back_populates="country")
    applications: List["Application"] = Relationship(back_populates="country")


class Program(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    title_en: Optional[str] = None
    slug: str = Field(index=True, unique=True)
    summary: Optional[str] = None
    summary_en: Optional[str] = None
    requirements: Optional[str] = None
    requirements_en: Optional[str] = None
    timeline: Optional[str] = None
    timeline_en: Optional[str] = None
    cost: Optional[str] = None
    cost_en: Optional[str] = None
    body: Optional[str] = None
    body_en: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None
    country_id: int = Field(foreign_key="country.id")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    country: Optional[Country] = Relationship(back_populates="programs")
    applications: List["Application"] = Relationship(back_populates="program")


class PageContent(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    key: str = Field(index=True, unique=True)
    title: str
    title_en: Optional[str] = None
    body: str
    body_en: Optional[str] = None
    hero_image: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Application(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    country_id: Optional[int] = Field(default=None, foreign_key="country.id")
    program_id: Optional[int] = Field(default=None, foreign_key="program.id")
    comment: Optional[str] = None
    status: str = Field(default="NEW")
    admin_note: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    country: Optional[Country] = Relationship(back_populates="applications")
    program: Optional[Program] = Relationship(back_populates="applications")


class VerificationCode(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    code: str = Field(index=True, unique=True)
    telegram_id: Optional[int] = Field(default=None, index=True)
    email: Optional[str] = Field(default=None, index=True)
    is_used: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: datetime = Field()
