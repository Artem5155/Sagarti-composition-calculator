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

## Команды

- `npm run dev` — сервер разработки.
- `npm run build` — production-сборка.
- `npm run lint` — проверка ESLint.
- `npm run db:generate` — генерация Prisma Client.
- `npm run db:migrate` — создание и применение миграций.
- `npm run db:seed` — добавление тестовых данных.
