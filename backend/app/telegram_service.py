import asyncio
from aiogram import Bot
from .config import settings


async def _send_message(text: str) -> None:
    bot = Bot(token=settings.telegram_bot_token)
    try:
        await bot.send_message(chat_id=settings.telegram_chat_id, text=text)
    except Exception as e:
        print(f"Telegram send error: {e}")
    finally:
        await bot.session.close()


def _dispatch(coro):
    """Запускает корутину: если есть активный цикл - через create_task, иначе asyncio.run."""
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        try:
            asyncio.run(coro)
        except Exception as e:
            print(f"Telegram send runner error: {e}")
    else:
        loop.create_task(coro)


def send_code(email: str, code: str) -> None:
    """Отправка кода в Telegram; не роняет запрос при ошибке токена/сети."""
    if not settings.telegram_bot_token:
        print("Telegram send skipped: empty bot token")
        return

    msg = (
        f"🔐 Код входа: {code}\n"
        f"Email: {email}\n"
        f"Срок: 10 минут"
    )
    _dispatch(_send_message(msg))


def send_application(name: str, email: str = "", phone: str = "", comment: str = "") -> None:
    """Уведомление о новой заявке."""
    if not settings.telegram_bot_token:
        print("Telegram send skipped: empty bot token")
        return

    lines = ["🆕 Новая заявка", f"Имя: {name}"]
    if email:
        lines.append(f"Email: {email}")
    if phone:
        lines.append(f"Телефон: {phone}")
    if comment:
        lines.append("Комментарий:")
        lines.append(comment[:800])
    msg = "\n".join(lines)

    _dispatch(_send_message(msg))
