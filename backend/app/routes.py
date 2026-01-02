from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Request
from sqlmodel import select
from sqlmodel.ext.asyncio.session import AsyncSession
from typing import List, Optional
from datetime import datetime, timedelta
import uuid
from pathlib import Path

from .database import get_session
from .models import Country, Program, Application, PageContent, User, VerificationCode
from .schemas import (
    CountryCreate, CountryOut, CountryUpdate,
    ProgramCreate, ProgramOut, ProgramUpdate,
    ApplicationCreate, ApplicationOut, ApplicationUpdate,
    PageOut, PageUpdate, Token, VerifyCodeRequest, RequestCodeRequest
)
from .security import create_access_token, require_admin

router = APIRouter(prefix="/api")
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Auth
@router.post("/auth/request-code")
async def request_code(body: RequestCodeRequest, session: AsyncSession = Depends(get_session)):
    """Генерирует код для любого email и сразу отправляет в привязанный чат Telegram."""
    code = str(uuid.uuid4())[:8].upper()
    expires_at = datetime.utcnow() + timedelta(minutes=10)

    old_codes = (await session.exec(
        select(VerificationCode)
        .where(VerificationCode.email == body.email)
        .where(VerificationCode.is_used == False)
    )).all()
    for old in old_codes:
        await session.delete(old)

    verification = VerificationCode(
        code=code,
        email=body.email,
        expires_at=expires_at,
    )
    session.add(verification)
    await session.commit()

    from .telegram_service import send_code
    try:
        send_code(body.email, code)
    except Exception as e:
        # Не валим запрос, просто логируем
        print(f"Send code error: {e}")

    return {"status": "Code sent"}

@router.post("/auth/verify-code", response_model=Token)
async def verify_code(body: VerifyCodeRequest, session: AsyncSession = Depends(get_session)):
    """Верифицирует код и возвращает JWT"""
    verification = (await session.exec(
        select(VerificationCode)
        .where(VerificationCode.code == body.code)
        .where(VerificationCode.is_used == False)
        .where(VerificationCode.expires_at > datetime.utcnow())
    )).first()
    
    if not verification:
        raise HTTPException(status_code=401, detail="Invalid or expired code")
    
    # Находим или создаём пользователя по email из кода
    user = (await session.exec(select(User).where(User.email == verification.email))).first()
    if not user:
        user = User(
            email=verification.email,
            password_hash="",  # No password for Telegram-only auth
            role="ADMIN",
        )
        session.add(user)
        await session.flush()
    
    # Помечаем код как использованный
    verification.is_used = True
    session.add(verification)
    await session.commit()
    
    token = create_access_token({"sub": str(user.id), "role": user.role})
    return {"access_token": token, "token_type": "bearer", "user_id": user.id, "email": user.email, "role": user.role}


# Uploads
@router.post("/upload")
async def upload_image(request: Request, file: UploadFile = File(...), _: User = Depends(require_admin)):
    if file.content_type not in ("image/png", "image/x-png"):
        raise HTTPException(status_code=400, detail="Только PNG")
    filename = f"{uuid.uuid4().hex}.png"
    dest = UPLOAD_DIR / filename
    data = await file.read()
    dest.write_bytes(data)
    base = str(request.base_url).rstrip("/") if request else ""
    return {"url": f"{base}/uploads/{filename}"}

# Countries
@router.get("/countries", response_model=List[CountryOut])
async def list_countries(session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(Country).order_by(Country.name))).all()

@router.get("/countries/{slug}", response_model=Optional[CountryOut])
async def get_country(slug: str, session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(Country).where(Country.slug == slug))).first()

@router.post("/countries", response_model=CountryOut)
async def create_country(body: CountryCreate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    country = Country(**body.dict())
    session.add(country)
    await session.commit()
    await session.refresh(country)
    return country

@router.put("/countries/{country_id}", response_model=CountryOut)
async def update_country(country_id: int, body: CountryUpdate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    country = await session.get(Country, country_id)
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(country, k, v)
    session.add(country)
    await session.commit()
    await session.refresh(country)
    return country

@router.delete("/countries/{country_id}")
async def delete_country(country_id: int, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    country = await session.get(Country, country_id)
    if not country:
        raise HTTPException(status_code=404, detail="Country not found")

    attached_program = (await session.exec(select(Program.id).where(Program.country_id == country_id))).first()
    if attached_program:
        raise HTTPException(status_code=400, detail="Нельзя удалить страну, пока есть программы")

    await session.delete(country)
    await session.commit()
    return {"ok": True}

# Programs
@router.get("/programs", response_model=List[ProgramOut])
async def list_programs(session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(Program).order_by(Program.title))).all()

@router.get("/programs/{slug}", response_model=Optional[ProgramOut])
async def get_program(slug: str, session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(Program).where(Program.slug == slug))).first()

@router.get("/programs/country/{slug}", response_model=List[ProgramOut])
async def programs_by_country(slug: str, session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(Program).join(Country).where(Country.slug == slug))).all()

@router.post("/programs", response_model=ProgramOut)
async def create_program(body: ProgramCreate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    program = Program(**body.dict())
    session.add(program)
    await session.commit()
    await session.refresh(program)
    return program

@router.put("/programs/{program_id}", response_model=ProgramOut)
async def update_program(program_id: int, body: ProgramUpdate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    program = await session.get(Program, program_id)
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(program, k, v)
    session.add(program)
    await session.commit()
    await session.refresh(program)
    return program

@router.delete("/programs/{program_id}")
async def delete_program(program_id: int, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    program = await session.get(Program, program_id)
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    await session.delete(program)
    await session.commit()
    return {"ok": True}

# Applications
@router.post("/applications", response_model=ApplicationOut)
async def create_application(body: ApplicationCreate, session: AsyncSession = Depends(get_session)):
    if not body.email and not body.phone:
        raise HTTPException(status_code=400, detail="Email или телефон обязательны")
    app = Application(**body.dict())
    session.add(app)
    await session.commit()
    await session.refresh(app)
    try:
        from .telegram_service import send_application
        send_application(app.name, app.email or "", app.phone or "", app.comment or "")
    except Exception as e:
        print(f"Send application error: {e}")
    return app

@router.get("/applications", response_model=List[ApplicationOut])
async def list_applications(
    status: Optional[str] = None,
    country_id: Optional[int] = None,
    _: User = Depends(require_admin),
    session: AsyncSession = Depends(get_session)
):
    query = select(Application)
    if status:
        query = query.where(Application.status == status)
    if country_id:
        query = query.where(Application.country_id == country_id)
    return (await session.exec(query.order_by(Application.created_at.desc()))).all()

@router.patch("/applications/{application_id}", response_model=ApplicationOut)
async def update_application(application_id: int, body: ApplicationUpdate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    app = await session.get(Application, application_id)
    if not app:
        raise HTTPException(status_code=404, detail="Application not found")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(app, k, v)
    session.add(app)
    await session.commit()
    await session.refresh(app)
    return app

# Pages
@router.get("/pages/{key}", response_model=Optional[PageOut])
async def get_page(key: str, session: AsyncSession = Depends(get_session)):
    return (await session.exec(select(PageContent).where(PageContent.key == key))).first()

@router.put("/pages/{key}", response_model=PageOut)
async def upsert_page(key: str, body: PageUpdate, _: User = Depends(require_admin), session: AsyncSession = Depends(get_session)):
    page = (await session.exec(select(PageContent).where(PageContent.key == key))).first()
    if page:
        for k, v in body.dict(exclude_unset=True).items():
            setattr(page, k, v)
    else:
        page = PageContent(key=key, **body.dict(exclude_unset=True))
        session.add(page)
    await session.commit()
    await session.refresh(page)
    return page
