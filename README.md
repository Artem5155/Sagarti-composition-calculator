# Sagarti Composition Calculator

Калькулятор длины подвесов декоративных композиций.

## Требования

- Node.js 24+
- PostgreSQL

## Локальный запуск

```powershell
Copy-Item .env.example .env
```

Укажите рабочее подключение к PostgreSQL в `DATABASE_URL`, затем выполните:

```powershell
npm run db:migrate
npm run db:seed
npm run dev
```

Приложение откроется по адресу <http://localhost:3000>.

## Админка

Админка доступна по адресу <http://localhost:3000/admin>.

При первом запуске откройте <http://localhost:3000/admin/register> и создайте администратора.
После этого регистрация автоматически закрывается, а вход выполняется через
<http://localhost:3000/admin/login>.

Пароль хранится только в виде `scrypt`-хэша. Сессии сохраняются в PostgreSQL,
а браузер получает защищённую `HttpOnly` cookie сроком на 7 дней.

## Изображения через Яндекс Диск

В админке можно загружать изображения коллекций и композиций. Файлы сохраняются в приватной папке Яндекс Диска, а в базе данных хранится только внутренний адрес изображения. Для включения функции добавьте в `.env`:

```env
YANDEX_DISK_TOKEN="ваш OAuth-токен"
YANDEX_DISK_FOLDER="/Sagarti"
```

Токен используется только на сервере: браузер его не получает. Подробные шаги настройки приведены в [SETUP.md](./SETUP.md).

## Команды

- `npm run dev` — сервер разработки.
- `npm run build` — production-сборка.
- `npm run lint` — проверка ESLint.
- `npm run db:generate` — генерация Prisma Client.
- `npm run db:migrate` — создание и применение миграций.
- `npm run db:seed` — добавление тестовых данных.
