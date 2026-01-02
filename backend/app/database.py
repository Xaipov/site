from sqlalchemy import text
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from sqlmodel import SQLModel
from sqlmodel.ext.asyncio.session import AsyncSession

from .config import settings

ASYNC_DATABASE_URL = settings.database_url.replace("sqlite://", "sqlite+aiosqlite://")
engine = create_async_engine(ASYNC_DATABASE_URL, connect_args={"check_same_thread": False})
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
        await _ensure_migrations(conn)


async def get_session():
    async with AsyncSessionLocal() as session:
        yield session


async def _ensure_migrations(conn=None):
    """Lightweight migrations for new columns without Alembic."""
    if conn is None:
        async with engine.begin() as conn_local:
            await _ensure_migrations(conn_local)
            return
    # PageContent columns
    res = await conn.execute(text("PRAGMA table_info(pagecontent)"))
    columns = {row[1] for row in res.fetchall()}
    if "hero_image" not in columns:
        await conn.execute(text("ALTER TABLE pagecontent ADD COLUMN hero_image TEXT"))
    for col in ["title_en", "body_en", "seo_title_en", "seo_description_en"]:
        if col not in columns:
            await conn.execute(text(f"ALTER TABLE pagecontent ADD COLUMN {col} TEXT"))

    # Country columns
    res = await conn.execute(text("PRAGMA table_info(country)"))
    columns = {row[1] for row in res.fetchall()}
    for col in ["name_en", "description_en", "seo_title_en", "seo_description_en"]:
        if col not in columns:
            await conn.execute(text(f"ALTER TABLE country ADD COLUMN {col} TEXT"))

    # Program columns
    res = await conn.execute(text("PRAGMA table_info(program)"))
    columns = {row[1] for row in res.fetchall()}
    for col in [
        "title_en", "summary_en", "requirements_en", "timeline_en", "cost_en", "body_en",
        "seo_title_en", "seo_description_en"
    ]:
        if col not in columns:
            await conn.execute(text(f"ALTER TABLE program ADD COLUMN {col} TEXT"))
