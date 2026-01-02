import asyncio
import uuid
from datetime import datetime, timedelta
from typing import Optional
from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters
from sqlmodel import Session, select

from .config import settings
from .models import VerificationCode, User
from .database import engine


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Обработчик /start — генерирует код и отправляет ссылку на фронт"""
    telegram_id = update.effective_user.id
    
    with Session(engine) as session:
        # Проверяем, есть ли юзер с этим telegram_id
        user = session.exec(
            select(User).where(User.telegram_id == telegram_id)
        ).first()
        
        if not user:
            await update.message.reply_text(
                f"❌ Аккаунт не найден.\n\n"
                f"Ваш Telegram ID: `{telegram_id}`\n"
                f"Свяжитесь с администратором для регистрации.",
                parse_mode="Markdown"
            )
            return
        
        code = str(uuid.uuid4())[:8].upper()
        expires_at = datetime.utcnow() + timedelta(minutes=10)
        
        # Удаляем старые неиспользованные коды
        for old_code in session.exec(
            select(VerificationCode)
            .where(VerificationCode.telegram_id == telegram_id)
            .where(VerificationCode.is_used == False)
        ).all():
            session.delete(old_code)
        
        # Создаём новый код
        verification = VerificationCode(
            code=code,
            telegram_id=telegram_id,
            expires_at=expires_at,
            user_id=user.id
        )
        session.add(verification)
        session.commit()
    
    msg = (
        f"🔐 Ваш код входа: `{code}`\n\n"
        f"Введите этот код на странице входа:\n"
        f"http://localhost:5173/login\n\n"
        f"⏰ Код действует 10 минут"
    )
    await update.message.reply_text(msg, parse_mode="Markdown")


async def start_bot():
    """Инициализирует и запускает бота"""
    app = Application.builder().token(settings.telegram_bot_token).build()
    
    app.add_handler(CommandHandler("start", start))
    
    # Запуск polling в фоне (non-blocking)
    async with app:
        await app.start()
        await app.updater.start_polling()


def run_bot_in_background():
    """Запускает бота в отдельном потоке (для FastAPI)"""
    try:
        asyncio.run(start_bot())
    except Exception as e:
        print(f"Telegram bot error: {e}")
