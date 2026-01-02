import os
import uuid
from dotenv import load_dotenv
from pydantic import BaseModel

# Load environment variables from backend/.env if present
load_dotenv()

class Settings(BaseModel):
    app_name: str = "Citizenship API"
    # Rotate secret on every restart if env is not provided to force re-login
    secret_key: str = os.getenv("JWT_SECRET", uuid.uuid4().hex)
    jwt_algorithm: str = "HS256"
    jwt_expires_minutes: int = int(os.getenv("JWT_EXPIRES_MINUTES", "60"))
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./dev.db")
    telegram_bot_token: str = os.getenv("TELEGRAM_BOT_TOKEN", "")
    telegram_chat_id: int = int(os.getenv("TELEGRAM_CHAT_ID", "-5137269381"))

settings = Settings()
