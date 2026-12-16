# BuildMart

Интернет-магазин стройматериалов с поиском, фильтрацией и пагинацией каталога, личной корзиной, промокодами и управлением товарами для администраторов. REST API на TypeScript и NestJS использует PostgreSQL, TypeORM и Redis. Витрина на React и Vite.

[Открыть магазин](https://buildmart-storefront.onrender.com) · [Swagger API](https://buildmart-api-bbpa.onrender.com/docs)

![Каталог BuildMart с фильтрами и карточками товаров](docs/storefront.png)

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

Тесты проверяют запрет удаления товара для покупателя, изоляцию корзин и расчёт скидки `SAVE10`. Они создают временных пользователей, поэтому запускайте их в отдельном локальном окружении. Откройте отдельное окно PowerShell в корне репозитория и выполните команды по порядку.

```powershell
$env:PORT = '13087'
$env:DATABASE_URL = 'postgresql://buildmart:buildmart_local@postgres:5432/buildmart'
$env:REDIS_URL = 'redis://redis:6379'
docker compose --env-file .env.example -p buildmart-portfolio-test up --build -d
npm.cmd --prefix backend run test:integration
docker compose --env-file .env.example -p buildmart-portfolio-test down -v
```

Перед запуском тестов дождитесь ответа от локального API на порту 13087. Последняя команда удаляет тестовое окружение вместе с его базой.

## Кэширование каталога в Redis

Ответы каталога кэшируются по параметрам запроса. При изменении товара сервер проверяет JWT и роль администратора, обновляет запись в PostgreSQL и меняет версию ключей в Redis. Следующий запрос получает свежие данные из базы, а старые записи истекают по TTL. [Код каталога и кэша](backend/src/products.ts) · [Проверка роли](backend/src/auth.ts)

## Конфигурация и развёртывание

<details>
<summary>Переменные окружения и настройка Render</summary>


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

### Развёртывание

1. Создайте PostgreSQL в [Neon](https://neon.com/docs/connect/connect-from-any-app). Для `DATABASE_URL` используйте прямую строку подключения с TLS (`sslmode=require`). Миграции запускаются автоматически.
2. Для текущей конфигурации используйте созданную базу [Redis Cloud](https://redis.io/cloud/): скопируйте её URI подключения и задайте его в Render как `REDIS_URL`. Не используйте вместо URI команду `redis-cli`. При создании нового окружения можно выбрать любой совместимый с Redis сервис; для Render Key Value используйте внутренний URL.
3. Подключите Git-репозиторий как [Render Blueprint](https://render.com/docs/infrastructure-as-code). Конфигурация `render.yaml` запускает бэкенд из Dockerfile. Задайте `DATABASE_URL`, `REDIS_URL` и `CORS_ORIGINS`. Для назначения первого администратора можно запустить `npm.cmd run build` и `npm.cmd run admin -- admin@example.com` из `backend`, передав прямой URL Neon через окружение.
4. Задайте витрине `VITE_API_URL=https://<service>.onrender.com/api`. Swagger будет доступен по адресу `https://<service>.onrender.com/docs`.
5. Демонстрационный каталог уже содержит по три URL Cloudinary на товар. Для переноса изображений в другой аккаунт Cloudinary задайте `CLOUDINARY_URL`, `API_URL` и `ADMIN_TOKEN` в окружении или в корневом `.env` и выполните `npm.cmd run media` из каталога `backend`. Скрипт загружает изображения в выбранный аккаунт и сохраняет новые URL через API администратора. Заменить фотографии товара можно через `PATCH /api/products/:id`.

</details>
