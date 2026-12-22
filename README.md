# Cinema API

REST API для керування фільмами, залами, сеансами та бронюваннями. Дані зберігаються в масивах у пам'яті процесу; після перезапуску вони скидаються. База даних не використовується.

## Вимоги
- Node.js 20+
- npm

## Встановлення та запуск

```bash
npm install
cp .env.example .env
npm run start:dev
```

Сервер буде доступний на `http://localhost:3000`, документація Swagger — `http://localhost:3000/docs`.

Для production-збірки:

```bash
npm run build
npm run start:prod
```

## Змінні середовища

Приклад `.env`:

```env
PORT=3000
```

## API
- `GET/POST/PATCH/DELETE /films`
- `GET/POST/DELETE /halls`
- `GET/POST /showings`
- `GET /showings/:id/seats`
- `GET /bookings`
- `POST /showings/:id/bookings`
- `GET /showings/:id/bookings`
- `DELETE /bookings/:id`

Усі ці маршрути описані в Swagger на `/docs`. Приклади запитів, включно з негативними сценаріями, є у файлі `requests.http`.

## Перевірка запитів
Відкрийте `requests.http` у VS Code з розширенням **REST Client** і виконуйте запити згори вниз. Ідентифікатори наступних запитів беруться з відповідей попередніх запитів.
