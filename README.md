# Slice House

Slice House — учебный сайт пиццерии в Алматы. Гости смотрят меню, ищут пиццу по названию и составу и бронируют столик через форму. Администратор на отдельной странице видит заявки, добавляет и удаляет пиццы. Сервер написан на Node.js и Express, данные хранятся в PostgreSQL, поэтому меню и заявки сохраняются после перезапуска сервера.

## Команда

| Участник | Что сделал | Файлы |
|---|---|---|
| Бекзат | База данных: таблицы, стартовые данные, скрипт настройки, документация | database/schema.sql, database/seed.sql, setup.js, README.md, docs/ |
| Мейржан | Бэкенд: сервер Express, 5 маршрутов API, проверка данных на сервере, тесты | server.js, db.js, validation.js, test/ |
| Бекжан | Фронтенд: страницы, стили, меню с поиском, модальное окно, тема, бургер-меню, форма, админка | public/ |

## Fixes

| Feedback (что было не так) | Что изменили | Файлы |
|---|---|---|
| No mistakes in the Midterm feedback | — | — |

## Запуск на новом компьютере

1. Установите Node.js 22 или 24 и PostgreSQL 16 или 17 (вместе с pgAdmin).
2. В pgAdmin откройте Query Tool для базы postgres и выполните `CREATE DATABASE slice_house;`.
3. Откройте терминал в папке проекта (где лежит package.json) и выполните `npm ci`.
4. Скопируйте .env.example в .env: в PowerShell `Copy-Item .env.example .env`, на macOS/Linux `cp .env.example .env`. Впишите в .env свой пароль PostgreSQL в PGPASSWORD.
5. Выполните `npm run db:setup`. Команда создаёт таблицы (database/schema.sql) и добавляет 10 пицц (database/seed.sql).
6. Выполните `npm start` и откройте http://localhost:3000. Админка: http://localhost:3000/admin.html. Остановить сервер: Ctrl+C.
7. `npm test` запускает тесты проверки данных.

## API

| Метод | Маршрут | Что делает | Ответ |
|---|---|---|---|
| GET | /api/pizzas | Возвращает всё меню | 200 + массив |
| POST | /api/pizzas | Добавляет пиццу (админка) | 201 / 400 |
| DELETE | /api/pizzas/:id | Удаляет пиццу (админка) | 204 / 404 |
| POST | /api/bookings | Сохраняет заявку на бронирование из формы | 201 / 400 |
| GET | /api/bookings | Возвращает все заявки (админка) | 200 + массив |

Все ответы в формате JSON. Ошибка в данных возвращает 400 и сообщение в поле error. При сбое базы сервер пишет причину в терминал (console.error) и отвечает кодом 500.

## Таблицы базы данных

**pizzas** — меню:
id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL UNIQUE, category VARCHAR(20) NOT NULL (classic, meat, veggie), size VARCHAR(20) NOT NULL, price INTEGER NOT NULL CHECK (price > 0), image TEXT NOT NULL, ingredients TEXT NOT NULL.

**bookings** — заявки посетителей:
id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(254) NOT NULL, phone VARCHAR(32) NOT NULL, date DATE NOT NULL, guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10), created_at TIMESTAMPTZ DEFAULT NOW().

Все запросы с данными посетителя используют плейсхолдеры $1, $2. Пароль от базы хранится только в .env, который указан в .gitignore и не загружается на GitHub.
