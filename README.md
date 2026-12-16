# BuildMart

Интернет-магазин стройматериалов. Витрина на React работает с REST API на NestJS, TypeORM и PostgreSQL. Redis кэширует страницы каталога. Миграция при старте создаёт таблицы, загружает шесть демонстрационных товаров и добавляет промокод `SAVE10`.

[Открыть магазин](https://buildmart-storefront.onrender.com) · [Swagger API](https://buildmart-api-bbpa.onrender.com/docs)

![Каталог BuildMart с фильтрами и карточками товаров](docs/storefront.png)

### Как обновляется каталог

Когда администратор меняет цену, `AuthGuard` проверяет JWT, а `AdminGuard` проверяет роль по базе. Контроллер сохраняет новую цену в PostgreSQL и меняет версию ключей каталога в Redis. Следующий запрос загружает актуальные товары из PostgreSQL. Старые записи Redis истекают по TTL. [Проверка роли](backend/src/auth.ts) · [Обновление товара и кэш](backend/src/products.ts)

## Локальный запуск

1. Установите Node.js 24 LTS и запустите Docker Desktop.
2. Из корня репозитория выполните команды. В `.env` задайте случайный `JWT_SECRET` длиной от 32 байт.

   ```powershell
   Copy-Item .env.example .env
   docker compose up --build -d
   ```

3. В отдельном терминале из корня репозитория запустите витрину.

   ```powershell
   cd internet-shop
   npm.cmd ci
   npm.cmd run dev
   ```

4. Откройте [витрину](http://localhost:5173/), [Swagger UI](http://localhost:3000/docs) или [схему OpenAPI](http://localhost:3000/docs-json). Если Vite выбрал другой порт, добавьте его origin в `CORS_ORIGINS` и повторите `docker compose up -d`.

Каталог доступен гостям. Для корзины зарегистрируйтесь через **Sign in → Create account**. Добавьте товар, откройте корзину и введите `SAVE10`. Корзина привязана к аккаунту в PostgreSQL.

### Администратор

Зарегистрируйте аккаунт и назначьте ему роль из терминала с доступом к сервису.

```powershell
docker compose exec app node dist/admin.js admin@example.com
```

Войдите на витрину под этим аккаунтом и откройте **Account → Manage products**. Покупатель видит в **Account** свою роль и ссылку на корзину. Администратор также может добавить, изменить или удалить товар. После назначения роли заново войдите в аккаунт, чтобы обновить роль на витрине. API проверяет роль по БД при каждом защищённом запросе.

Для проверки напрямую через Swagger войдите через `POST /api/auth/login` и вставьте `access_token` в **Authorize**.

## Интеграционные тесты

Тесты проверяют запрет удаления товара для покупателя, изоляцию корзин и расчёт скидки `SAVE10`. Они создают временных пользователей, поэтому запускайте их в отдельном локальном окружении. Из корня репозитория в PowerShell:

```powershell
$env:PORT = '13087'
$env:DATABASE_URL = 'postgresql://buildmart:buildmart_local@postgres:5432/buildmart'
$env:REDIS_URL = 'redis://redis:6379'
docker compose --env-file .env.example -p buildmart-portfolio-test up --build -d
npm.cmd --prefix backend run test:integration
docker compose --env-file .env.example -p buildmart-portfolio-test down -v
```

Последняя команда удаляет отдельную тестовую базу. Если API ещё запускается, дождитесь ответа `http://localhost:13087/api/products` и повторите тесты.

## API

| Метод | Путь | Доступ |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Все |
| GET | `/api/products`, `/api/products/:id` | Все |
| POST | `/api/products` | Admin |
| PATCH, DELETE | `/api/products/:id` | Admin |
| GET | `/api/cart` | Авторизованные |
| POST | `/api/cart/items`, `/api/cart/apply-promo` | Авторизованные |
| PATCH, DELETE | `/api/cart/items/:id` | Владелец корзины |

У списка товаров есть параметры `page`, `limit`, `search`, `min_price`, `max_price`, `min_rating`, `sort_by` (`title` или `price`) и `order` (`asc` или `desc`). В ответе возвращаются `items` и `meta`. Поиск и пагинация выполняются PostgreSQL. При записи товара Redis меняет версию ключей каталога, а предыдущие записи удаляются по TTL. Удаление товара каскадно удаляет его из корзин.

Для добавления позиции передайте `{ "product_id": 1, "quantity": 2 }`. Для изменения передайте `{ "quantity": 3 }`, используя `id` позиции корзины. Для скидки передайте `{ "code": "SAVE10" }`.

## Переменные окружения

| Переменная | Назначение |
| --- | --- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Учётные данные локального PostgreSQL |
| `DATABASE_URL` | Строка подключения PostgreSQL. Compose формирует локальную по умолчанию |
| `REDIS_URL` | Строка подключения Redis. В Compose по умолчанию `redis://redis:6379` |
| `PORT` | Порт API. По умолчанию `3000`. Render задаёт переменную автоматически |
| `JWT_SECRET` | Случайный секрет для подписи JWT, от 32 байт |
| `CORS_ORIGINS` | Разрешённые адреса витрины через запятую, без завершающего слеша |
| `STOREFRONT_ORIGIN` | Дополнительный адрес публичной витрины в Render, без завершающего слеша |
| `CACHE_TTL_SECONDS` | Время жизни записи каталога, по умолчанию 90 секунд |
| `VITE_API_URL` | Адрес API с суффиксом `/api`. Устанавливается в `internet-shop/.env` перед сборкой витрины |
| `CLOUDINARY_URL` | Данные Cloudinary для команды `npm run media` |
| `API_URL`, `ADMIN_TOKEN` | Адрес API с суффиксом `/api` и токен администратора для загрузки изображений |

## Развёртывание

1. Создайте PostgreSQL в [Neon](https://neon.com/docs/connect/connect-from-any-app). Для `DATABASE_URL` используйте прямую строку подключения с TLS (`sslmode=require`). Миграции запускаются автоматически.
2. Для текущей конфигурации используйте созданную базу [Redis Cloud](https://redis.io/cloud/): скопируйте её URI подключения и задайте его в Render как `REDIS_URL`. Не используйте вместо URI команду `redis-cli`. При создании нового окружения можно выбрать любой совместимый с Redis сервис; для Render Key Value используйте внутренний URL.
3. Подключите Git-репозиторий как [Render Blueprint](https://render.com/docs/infrastructure-as-code). Конфигурация `render.yaml` запускает бэкенд из Dockerfile. Задайте `DATABASE_URL`, `REDIS_URL` и `CORS_ORIGINS`. Для назначения первого администратора можно запустить `npm.cmd run build` и `npm.cmd run admin -- admin@example.com` из `backend`, передав прямой URL Neon через окружение.
4. Задайте витрине `VITE_API_URL=https://<service>.onrender.com/api`. Swagger будет доступен по адресу `https://<service>.onrender.com/docs`.
5. Демонстрационный каталог уже содержит по три URL Cloudinary на товар. Для переноса изображений в другой аккаунт Cloudinary задайте `CLOUDINARY_URL`, `API_URL` и `ADMIN_TOKEN` в окружении или в корневом `.env` и выполните `npm.cmd run media` из каталога `backend`. Скрипт загружает изображения в выбранный аккаунт и сохраняет новые URL через API администратора. Заменить фотографии товара можно через `PATCH /api/products/:id`.

Рабочий деплой BuildMart — [каталог через API](https://buildmart-api-bbpa.onrender.com/api/products), [Swagger UI](https://buildmart-api-bbpa.onrender.com/docs) и [схема OpenAPI](https://buildmart-api-bbpa.onrender.com/docs-json).

Публичная витрина доступна на [BuildMart](https://buildmart-storefront.onrender.com). Render Static Site собирает её из каталога `internet-shop` с адресом публичного API в `VITE_API_URL`. На сервере этот адрес витрины добавлен через `STOREFRONT_ORIGIN`.

## Git Flow

Основная ветка — `master`, интеграционная — `develop`. Изменения вносите через `feature/*` от `develop`. Используйте Conventional Commits, например `feat: add catalog filters`.
