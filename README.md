Студент: Кудревич Алёна Юрьевна
Группа: ПИ-231

# TechStore - Интернет-магазин электроники
Полноценный Fullstack-проект интернет-магазина. Бэкенд написан на Node.js (Express), база данных — MySQL (через Prisma ORM), кэширование — Memcached. Всё упаковано в Docker. Медиафайлы хранятся в Cloudinary.

## Рабочий деплой
- **Фронтенд:** https://internet-magazin-1.onrender.com/main.html
- **Бэкенд (API):** https://internet-magazin-v1pi.onrender.com/api
- **Swagger (документация):** https://internet-magazin-v1pi.onrender.com/api-docs
- **Медиа (Cloudinary):** https://res.cloudinary.com/eirjpsxs/

## Локальный запуск бэкенда
Для запуска проекта понадобятся установленные Docker и Docker Compose.
1. Перейдите в папку с бэкендом: `cd backend`
2. Убедитесь, что в корне папки `backend` есть файл `.env` (пример лежит в `.env.example`).
3. Запустите проект одной командой: `docker compose up --build -d`
4. Сервер будет доступен по адресу: `http://localhost:3000/api`

## Локальный запуск фронтенда
Фронтенд представляет собой статические HTML/CSS/JS файлы. Откройте корневую папку проекта в VS Code и запустите `main.html` через расширение Live Server (или любой другой локальный сервер). Сайт будет доступен по адресу вида `http://127.0.0.1:5500/main.html`.

## Документация API
- `GET /api/products` — Получение каталога товаров (с поиском, фильтрами, сортировкой и пагинацией).
- `GET /api/products/:id` — Получение одного товара по ID.
- `GET /api/categories` — Получение списка категорий с количеством товаров.
- `POST /api/auth/register` — Регистрация пользователя.
- `POST /api/auth/login` — Авторизация (получение JWT-токена).
- `GET /api/cart` — Получение корзины (требует токен).
- `POST /api/cart/items` — Добавление товара в корзину (требует токен).
- `PATCH /api/cart/items/:id` — Изменение количества товара (требует токен).
- `DELETE /api/cart/items/:id` — Удаление товара из корзины (требует токен).
- `POST /api/cart/apply-promo` — Применение промокода `SAVE10`.

## Environment Variables (Переменные окружения)
Файл `.env` в папке `backend` должен содержать следующие переменные:
- `PORT` — порт сервера (по умолчанию 3000);
- `DATABASE_URL` — строка подключения к MySQL (в формате `mysql://user:password@host:port/dbname`);
- `JWT_SECRET` — секретный ключ для генерации JWT-токенов;
- `MEMCACHED_SERVERS` — адрес сервера Memcached (например, `memcached:11211`).

## Стек технологий
Backend: Node.js, Express.js. База данных: MySQL 8.0, Prisma ORM. Кэширование: Memcached. Авторизация: JWT, bcryptjs. Инфраструктура: Docker, Docker Compose. Frontend: HTML, CSS, JavaScript (ES6+). Медиа: Cloudinary.