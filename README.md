# Citizenship & Residency Platform

Новый стек: **React (Vite) frontend** + **FastAPI (Python) backend** + **SQLite**. Кроссплатформенно (Windows/Linux), запуск на localhost без Docker.

## Архитектура
- `frontend/` — React + Vite + Tailwind, публичный сайт + админка на `/admin`.
- `backend/` — FastAPI, SQLModel/SQLite, JWT (python-jose), bcrypt (passlib), роль ADMIN.
- `SQLite` — хранение контента, программ, заявок, пользователей, SEO-текстов (файл базы внутри backend).
- `.env` — конфигурация для dev/production.

## Структура каталогов
```
.
├─ package.json                # корневые скрипты (concurrently: frontend + backend)
├─ backend/ (FastAPI)
│  ├─ app/
│  │  ├─ main.py               # FastAPI + seed
│  │  ├─ routes.py             # REST маршруты
│  │  ├─ models.py             # SQLModel таблицы
│  │  ├─ schemas.py            # Pydantic схемы
│  │  ├─ security.py           # JWT + bcrypt
│  │  ├─ seed.py               # демо-данные и admin
│  │  └─ config.py
│  ├─ requirements.txt
│  └─ .env.example
├─ frontend/ (Vite React)
│  ├─ src/                     # страницы, компоненты, контекст
│  ├─ index.html
│  ├─ vite.config.ts
│  └─ .env.example
└─ README.md
```

## Быстрый старт (Windows)
1. Установить **Node.js LTS** и **Python 3.11+**.
2. Клонировать репозиторий и подготовить окружение:
   ```bash
   npm install            # корневой concurrently
   npm install --prefix frontend
   cd frontend && copy .env.example .env & cd ..  # Linux: cp

   cd backend
   python -m venv .venv
   .venv\Scripts\activate   # Linux: source .venv/bin/activate
   pip install -r requirements.txt
   copy .env.example .env   # Linux: cp .env.example .env
   cd ..
   ```
3. Запуск dev-режима (frontend + backend параллельно):
   ```bash
   npm run dev
   ```
   - Backend: http://localhost:4000/api
   - Frontend: http://localhost:3000
   - Админка: http://localhost:3000/admin (логин/пароль из `ADMIN_EMAIL` / `ADMIN_PASSWORD`).

## Быстрый старт (Linux)
Те же шаги, команды копирования:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Далее `npm install`, `npx prisma migrate dev --name init`, `npm run seed`, `npm run dev`.

## Важные .env переменные (backend)
```
DATABASE_URL=sqlite:///./dev.db
JWT_SECRET=dev_secret
JWT_EXPIRES_MINUTES=120
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeMe123!
```
Frontend: `VITE_API_URL=http://localhost:4000/api`.

## REST API (кратко)
- `POST /api/auth/login` — email+password → JWT.
- `GET /api/countries` / `GET /api/countries/:slug` — публично.
- `POST /api/countries` (+PUT/DELETE) — ADMIN.
- `GET /api/programs` / `GET /api/programs/:slug` / `GET /api/programs/country/:slug` — публично.
- `POST /api/programs` (+PUT/DELETE) — ADMIN.
- `POST /api/applications` — отправка заявки (валидация сервера).
- `GET /api/applications` / `PATCH /api/applications/:id` — ADMIN (статусы, заметки).
- `GET /api/pages/:key` / `PUT /api/pages/:key` — SEO/тексты.

## Безопасность
- helmet, CORS, cookie-parser, глобальная ValidationPipe (whitelist, forbidNonWhitelisted).
- JWT Bearer, роли через декоратор/guard, bcrypt хеши.
- Валидация форм на клиенте + серверная проверка.
- Prisma защищает от SQL injection; данные проверяются DTO.

## Продакшн деплой (VPS/Linux без Docker)
1. Установить Node.js LTS и Python 3.11+ на сервер.
2. Настроить env: `backend/.env` (DATABASE_URL, JWT), `frontend/.env` (VITE_API_URL на ваш домен /api).
3. Backend: создать venv, `pip install -r requirements.txt`, затем `uvicorn app.main:app --host 0.0.0.0 --port 4000` (или через systemd/supervisor/pm2-python).
4. Frontend: `npm install --prefix frontend && npm run build --prefix frontend`; раздавать `frontend/dist` через Nginx/Apache или `npm run preview` под процессом.
5. Nginx reverse proxy (пример):
    ```nginx
    server {
       server_name yourdomain.com;

       location /api/ {
          proxy_pass http://127.0.0.1:4000/api/;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
       }

       location / {
          root /var/www/citizenship-frontend; # путь к собранному dist
          try_files $uri /index.html;
       }
    }
    ```

## Скрипты
- Корень: `npm run dev` (frontend + backend через uvicorn), `npm run setup` (установка фронта).
- Backend (Python): запуск `uvicorn app.main:app --reload --port 4000`.
- Frontend (Vite): `npm run dev --prefix frontend`, `npm run build --prefix frontend`.

## Тестовые данные
`npm run seed` создаёт:
- ADMIN: `admin@example.com` / `ChangeMe123!`
- Страны: Португалия, Турция
- Программы: Golden Visa, Турция CBI
- Пример заявки и контент главной.

## Что дальше
- Добавить 2FA и аудит логов.
- Подключить file storage (S3/MinIO) для документов.
- Включить rate limiting (например, @nestjs/throttler) на auth и заявки.
