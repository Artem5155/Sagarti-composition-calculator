# Инструкция по запуску проекта Sagarti

Эта инструкция для случая, когда проект передали архивом, без настроенного окружения на компьютере.

## 1. Что нужно установить

Перед запуском установите:

1. **Node.js LTS**

   Скачать: https://nodejs.org/

   После установки проверьте:

   ```powershell
   node -v
   npm -v
   ```

2. **PostgreSQL**

   Скачать: https://www.postgresql.org/download/

   При установке запомните пароль пользователя `postgres`.

   Проверка:

   ```powershell
   psql --version
   ```

3. **VS Code** — по желанию, но удобно для работы с проектом.

   Скачать: https://code.visualstudio.com/

4. **Git** — необязательно, если проект передан архивом, но полезно.

   Скачать: https://git-scm.com/downloads

   Проверка:

   ```powershell
   git --version
   ```

## 2. Распаковать проект

Распакуйте архив в удобную папку, например:

```text
D:\Projects\sagarti
```

Откройте эту папку в терминале или VS Code.

## 3. Установить зависимости проекта

В папке проекта выполните:

```powershell
npm install
```

Если PowerShell ругается на запуск `npm.ps1`, используйте команды через `npm.cmd`:

```powershell
npm.cmd install
```

## 4. Создать базу данных PostgreSQL

Создайте базу данных с названием `sagarti`.

Вариант 1:

```powershell
createdb sagarti
```

Вариант 2, через `psql`:

```powershell
psql -U postgres
```

Затем внутри `psql`:

```sql
CREATE DATABASE sagarti;
```

Выйти из `psql`:

```sql
\q
```

## 5. Создать файл `.env`

В корне проекта скопируйте файл `.env.example` в `.env`:

```powershell
Copy-Item .env.example .env
```

Откройте `.env` и заполните `DATABASE_URL`.

Пример:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/sagarti"
```

Где:

- `postgres` — пользователь PostgreSQL;
- `password` — пароль пользователя PostgreSQL;
- `localhost` — адрес базы на вашем компьютере;
- `5432` — стандартный порт PostgreSQL;
- `sagarti` — название базы данных.

Файл `.env` нельзя выкладывать в GitHub или отправлять посторонним, потому что там могут быть пароли и секреты.

## 6. Применить миграции базы данных

Выполните:

```powershell
npm.cmd run db:migrate
```

Если обычный `npm` работает без ошибок, можно так:

```powershell
npm run db:migrate
```

## 7. Заполнить тестовыми данными

```powershell
npm.cmd run db:seed
```

Эта команда создаст тестовую коллекцию, композицию и элементы с точками крепления.

## 8. Запустить проект

```powershell
npm.cmd run dev
```

После запуска откройте в браузере:

```text
http://localhost:3000
```

Если порт `3000` занят, Next.js может предложить другой адрес, например:

```text
http://localhost:3001
```

## 9. Создать первого администратора

Откройте:

```text
http://localhost:3000/admin/register
```

Создайте первого администратора.

После создания первого администратора регистрация закроется. Далее входить нужно через:

```text
http://localhost:3000/admin/login
```

Админка:

```text
http://localhost:3000/admin
```

## Полезные команды

Проверить проект перед запуском или публикацией:

```powershell
npm.cmd run lint
npm.cmd run build
```

Перегенерировать Prisma Client:

```powershell
npm.cmd run db:generate
```

Применить новые миграции:

```powershell
npm.cmd run db:migrate
```

Повторно заполнить тестовые данные:

```powershell
npm.cmd run db:seed
```

## Частые проблемы

### PowerShell запрещает запуск `npm.ps1`

Используйте `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

### Ошибки Prisma после изменения базы

Остановите сервер:

```powershell
Ctrl + C
```

Затем выполните:

```powershell
npm.cmd run db:generate
npm.cmd run dev
```

### PostgreSQL не найден

Проверьте, установлен ли PostgreSQL:

```powershell
psql --version
```

Если команда не найдена, PostgreSQL либо не установлен, либо не добавлен в `PATH`.

### Не получается подключиться к базе

Проверьте в `.env`:

- правильный пароль;
- правильное имя пользователя;
- существует ли база `sagarti`;
- запущен ли PostgreSQL.

