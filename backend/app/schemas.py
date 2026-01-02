from datetime import datetime, timedelta
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field

# Auth
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    email: EmailStr
    role: str

class VerifyCodeRequest(BaseModel):
    code: str

class RequestCodeRequest(BaseModel):
    email: EmailStr

class UserOut(BaseModel):
    id: int
    email: EmailStr
    telegram_id: Optional[int] = None
    role: str

    class Config:
        from_attributes = True

# Country
class CountryBase(BaseModel):
    name: str
    name_en: Optional[str] = None
    slug: str
    description: Optional[str] = None
    description_en: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None

class CountryCreate(CountryBase):
    pass

class CountryUpdate(BaseModel):
    name: Optional[str] = None
    name_en: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    description_en: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None

class CountryOut(CountryBase):
    id: int
    class Config:
        from_attributes = True

# Program
class ProgramBase(BaseModel):
    title: str
    title_en: Optional[str] = None
    slug: str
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
    country_id: int

class ProgramCreate(ProgramBase):
    pass

class ProgramUpdate(BaseModel):
    title: Optional[str] = None
    title_en: Optional[str] = None
    slug: Optional[str] = None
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
    country_id: Optional[int] = None

class ProgramOut(ProgramBase):
    id: int
    class Config:
        from_attributes = True

# Page
class PageUpdate(BaseModel):
    title: Optional[str] = None
    title_en: Optional[str] = None
    body: Optional[str] = None
    body_en: Optional[str] = None
    hero_image: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    seo_title_en: Optional[str] = None
    seo_description_en: Optional[str] = None

class PageOut(PageUpdate):
    key: str
    id: int

    class Config:
        from_attributes = True

# Application
class ApplicationCreate(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    comment: Optional[str] = Field(default=None, max_length=2000)

class ApplicationUpdate(BaseModel):
    status: Optional[str] = Field(default=None)
    admin_note: Optional[str] = Field(default=None, max_length=2000)

class ApplicationOut(BaseModel):
    id: int
    name: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    country_id: Optional[int] = None
    program_id: Optional[int] = None
    comment: Optional[str] = None
    status: str
    admin_note: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
