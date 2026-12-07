cat << 'EOF' > README.md
# Кав'ярні API — Завдання №4

RESTful web service на **Node.js + Express + PostgreSQL** для каталогу кав'ярень та міст: шарова архітектура, валідація Zod, автентифікація JWT із ролями `USER`/`ADMIN`, міграції, seed, документація OpenAPI (Swagger UI) та інтеграційні тести.

## Сутність «Кав'ярня»

| Поле | Тип у БД | Обмеження | Призначення |
|---|---|---|---|
| `id` | `uuid` | PRIMARY KEY, `gen_random_uuid()` | ідентифікатор |
| `name` | `varchar(200)` | NOT NULL, UNIQUE (без урахування регістру) | назва кав'ярні |
| `description` | `text` | до 2000 символів | опис |
| `address` | `varchar(300)` | NOT NULL | адреса |
| `cityId` → `city_id` | `integer` | NOT NULL, FOREIGN KEY → `cities` (RESTRICT) | зв'язок із містом |
| `rating` | `smallint` | CHECK 1–5 | оцінка |
| `hasSeating` → `has_seating` | `boolean` | NOT NULL, DEFAULT true | наявність місць |
| `websiteUrl` → `website_url` | `text` | формат URL (http/https), до 500 символів | сайт |
| `createdAt`, `updatedAt` | `timestamptz` | DEFAULT now(), тригер для `updated_at` | службові |

## Ендпоїнти

Базова адреса — `http://localhost:3000/api/v1`. Документація: **`/api-docs`** (Swagger UI).

| Метод | Шлях | Доступ | Успіх | Помилки |
|---|---|---|---|---|
| GET | `/cafes` | публічний | 200 (масив + `X-Total-Count`) | 400 |
| GET | `/cafes/count` | публічний | 200 `{ total }` | 400 |
| GET | `/cafes/:id` | публічний | 200 | 400, 404 |
| POST | `/cafes` | токен | 201 + `Location` | 400, 401, 409 |
| PUT | `/cafes/:id` | токен | 204 | 400, 401, 404, 409 |
| PATCH | `/cafes/:id` | токен | 204 | 400, 401, 404, 409 |
| DELETE | `/albums` / `/cafes/:id` | ADMIN | 204 | 401, 403, 404 |
| GET | `/cities` | публічний | 200 | — |
| POST | `/auth/sign-up` | публічний | 201 `{ user, token }` | 400, 409, 429 |
| POST | `/auth/sign-in` | публічний | 200 `{ user, token }` | 400, 401, 429 |
| POST | `/auth/refresh-token` | токен | 200 `{ user, token }` | 401 |
| GET | `/auth/me` | токен | 200 | 401 |
| GET | `/health` (без `/api/v1`) | публічний | 200 / 503 | — |

Відповіді `sign-up`, `sign-in` і `refresh-token` містять токен і в тілі, і в заголовку `Authorization: Bearer <jwt>`.

## Запуск «з нуля»

Потрібні Node.js і Docker.

```bash
npm ci
cp .env.example .env
docker compose up -d --wait
npm run migrate:up
npm run seed
npm run dev
```
## Автоматичні тести (один раз створити тестову базу cafes_test, далі — npm test):
docker exec -it cafes-db createdb -U cafes_user cafes_test
npm test
### Перевірка якості коду й тестів
```Bash
npm run lint && npm run format:check && npm test 
```
## Чому лише параметризовані запити
Усі значення потрапляють у SQL лише як параметри $1, $2, …, а назви полів для сортування перевіряються за білим списком (SORT_COLUMNS), що захищає від SQL-ін'єкцій.
## Використання ШІ
Під час підготовки проєкту використовувався ШІ-асистент для пояснення архітектури, адаптації коду та тестів під предметну область «Кав'ярні» й оформлення документації.
