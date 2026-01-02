# Deployment Guide для uslugi-help.ru

## Требования

- VPS Ubuntu 22.04+ / Debian 11+ (2 vCPU, 2 ГБ RAM, 20 ГБ SSD)
- Домен uslugi-help.ru подключен к IP сервера
- Root или sudo доступ

## 1. Установка зависимостей

```bash
# Обновить систему
sudo apt update && sudo apt upgrade -y

# Установить Python 3.11+
sudo apt install -y python3.11 python3.11-venv python3-pip

# Установить Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Установить Nginx
sudo apt install -y nginx

# Установить Certbot для SSL
sudo apt install -y certbot python3-certbot-nginx

# Установить Git
sudo apt install -y git
```

## 2. Создание пользователя и загрузка кода

```bash
# Создать директорию проекта
sudo mkdir -p /var/www/uslugi-help
sudo chown -R $USER:$USER /var/www/uslugi-help
cd /var/www/uslugi-help

# Клонировать репозиторий
git clone <your-repo-url> .
# или загрузить через scp/sftp

# Права для www-data
sudo chown -R www-data:www-data /var/www/uslugi-help
```

## 3. Настройка Backend

```bash
cd /var/www/uslugi-help/backend

# Создать venv от www-data
sudo -u www-data python3.11 -m venv .venv
sudo -u www-data .venv/bin/pip install --upgrade pip
sudo -u www-data .venv/bin/pip install -r requirements.txt

# Создать .env файл
sudo -u www-data nano .env
```

Пример `.env`:
```env
JWT_SECRET=your_random_secret_here_change_me
DATABASE_URL=sqlite:///./data.db
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
TELEGRAM_CHAT_ID=-1001234567890
JWT_EXPIRES_MINUTES=1440
```

```bash
# Создать директорию для uploads
sudo -u www-data mkdir -p uploads

# Инициализировать БД (создаст data.db)
sudo -u www-data .venv/bin/python -c "from app.database import init_db; import asyncio; asyncio.run(init_db())"
```

## 4. Настройка Frontend

```bash
cd /var/www/uslugi-help/frontend

# Установить зависимости
sudo -u www-data npm install

# Создать .env для production
sudo -u www-data nano .env
```

Пример `.env`:
```env
VITE_API_URL=https://uslugi-help.ru/api
```

```bash
# Собрать production билд
sudo -u www-data npm run build
```

## 5. Настройка Systemd сервиса

```bash
# Скопировать service файл
sudo cp /var/www/uslugi-help/deploy/backend.service /etc/systemd/system/uslugi-backend.service

# Перезагрузить systemd
sudo systemctl daemon-reload

# Включить автозапуск
sudo systemctl enable uslugi-backend

# Запустить сервис
sudo systemctl start uslugi-backend

# Проверить статус
sudo systemctl status uslugi-backend

# Посмотреть логи
sudo journalctl -u uslugi-backend -f
```

## 6. Настройка Nginx

```bash
# Скопировать конфиг
sudo cp /var/www/uslugi-help/deploy/nginx-uslugi-help.conf /etc/nginx/sites-available/uslugi-help

# Создать симлинк
sudo ln -s /etc/nginx/sites-available/uslugi-help /etc/nginx/sites-enabled/

# Удалить дефолтный конфиг
sudo rm -f /etc/nginx/sites-enabled/default

# Проверить конфигурацию
sudo nginx -t

# Перезапустить Nginx
sudo systemctl restart nginx
```

## 7. Получение SSL сертификата

```bash
# Получить сертификат Let's Encrypt
sudo certbot --nginx -d uslugi-help.ru -d www.uslugi-help.ru

# Автообновление сертификата настроится автоматически
# Проверить: sudo systemctl status certbot.timer
```

## 8. Проверка работы

Откройте в браузере:
- https://uslugi-help.ru - главная страница
- https://uslugi-help.ru/api/countries - API должен вернуть JSON

## 9. Обновление кода

```bash
cd /var/www/uslugi-help

# Скачать изменения
sudo -u www-data git pull

# Обновить backend
cd backend
sudo -u www-data .venv/bin/pip install -r requirements.txt
sudo systemctl restart uslugi-backend

# Обновить frontend
cd ../frontend
sudo -u www-data npm install
sudo -u www-data npm run build
sudo systemctl reload nginx
```

## 10. Бэкапы

Создайте cron job для ежедневного бэкапа:

```bash
# Создать скрипт бэкапа
sudo nano /usr/local/bin/backup-uslugi.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/var/backups/uslugi-help"
DATE=$(date +%Y-%m-%d_%H-%M)
mkdir -p "$BACKUP_DIR"

# Бэкап БД и uploads
tar -czf "$BACKUP_DIR/backup-$DATE.tar.gz" \
    /var/www/uslugi-help/backend/data.db \
    /var/www/uslugi-help/backend/uploads

# Удалить старые (старше 7 дней)
find "$BACKUP_DIR" -name "backup-*.tar.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/backup-$DATE.tar.gz"
```

```bash
# Сделать исполняемым
sudo chmod +x /usr/local/bin/backup-uslugi.sh

# Добавить в cron (каждый день в 3 утра)
sudo crontab -e
```

Добавьте:
```
0 3 * * * /usr/local/bin/backup-uslugi.sh >> /var/log/backup-uslugi.log 2>&1
```

## Полезные команды

```bash
# Проверка статуса сервисов
sudo systemctl status uslugi-backend
sudo systemctl status nginx

# Просмотр логов
sudo journalctl -u uslugi-backend -f
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Перезапуск сервисов
sudo systemctl restart uslugi-backend
sudo systemctl reload nginx

# Проверка БД
cd /var/www/uslugi-help/backend
sudo -u www-data .venv/bin/python -c "
from app.database import AsyncSessionLocal
from sqlmodel import select
from app.models import Country
import asyncio

async def check():
    async with AsyncSessionLocal() as session:
        result = await session.exec(select(Country))
        countries = result.all()
        print(f'Countries in DB: {len(countries)}')
        
asyncio.run(check())
"
```

## Мониторинг

Рекомендуется настроить:
- Uptime monitoring (UptimeRobot, Pingdom)
- Disk space alerts
- Error tracking (Sentry)

## Firewall

```bash
# Настроить UFW
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```
