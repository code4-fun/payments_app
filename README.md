# Billing Service (YooKassa Integration)

Сервис для обработки платежей и управления подписками в приложении.

---

## Стек

* Node.js 
* Express
* TypeScript
* Postgres
* Prisma
* express-validator
* jest / supertest
* Testcontainers

---

## Запуск проекта

```bash
git clone https://github.com/code4-fun/payments_app.git
cd payments_app
docker compose -f docker-compose.prod.yml up -d --build
```

Альтернативный способ #1

```bash
git clone https://github.com/code4-fun/payments_app.git
cd payments_app
docker compose -f docker-compose.dev.yml up -d --build
npx prisma generate
npx prisma migrate deploy
npm install
npm run start-dev
```

Альтернативный способ #2

```bash
git clone https://github.com/code4-fun/payments_app.git
cd payments_app
docker compose -f docker-compose.dev.yml up -d --build
npx prisma generate
npx prisma migrate deploy
npm install
npm run build
npm start
```

Сервер запускается на:

```
http://localhost:3000
```

Запуск тестов

```bash
npm test
```

---

## API

### POST `/api/billing/payments`

```bash
curl -X POST http://localhost:3000/api/billing/payments \
  -H "Content-Type: application/json" \
  -d '{
    "userId": 1,
    "amount": 1000,
    "provider": "YOOKASSA",
    "plan": "PRO"
  }'
```

Создание платежа и инициация оплаты через провайдера (например, YooKassa).

#### Body

```json
{
  "userId": 1,
  "amount": 1000,
  "provider": "YOOKASSA",
  "plan": "PRO"
}
```

#### Поведение

* Создаётся запись Payment со статусом PENDING
* Выполняется запрос к платёжному провайдеру
* Сохраняется providerPaymentId
* Возвращается ссылка для редиректа на страницу оплаты

#### Response

```json
{
  "success": true,
  "paymentId": 10,
  "confirmationUrl": "https://yookassa.ru/checkout/..."
}
```

---

### GET `/api/billing/payments`

```bash
curl "http://localhost:3000/api/billing/payments?userId=1"
```

Получение списка платежей пользователя.

#### Query params

`userId` — обязательный параметр

#### Поведение

* Возвращает список платежей пользователя
* Сортировка: createdAt DESC

#### Response

```json
{
  "success": true,
  "payments": [
    {
      "id": 10,
      "amount": 2000,
      "currency": "RUB",
      "status": "SUCCEEDED",
      "plan": "PRO",
      "createdAt": "2026-02-10T12:00:00.000Z"
    }
  ]
}
```

---

### GET `/health`

```bash
curl http://localhost:3000/health
```

Health-check endpoint.

#### Response

```json
{
  "status": "ok",
  "timestamp": 1700000000000
}
```

---

### GET `/api/billing/payments/return`

```bash
curl "http://localhost:3000/api/billing/payments/return?paymentId=10"
```

Endpoint возврата пользователя после успешной оплаты на стороне провайдера.

---

### POST `/api/billing/webhook/yookassa`

```bash
curl -X POST http://localhost:3000/api/billing/webhook/yookassa \
  -H "Content-Type: application/json" \
  -H "X-Forwarded-For: 185.71.76.1" \
  -d '{
    "type": "notification",
    "event": "payment.succeeded",
    "object": {
      "id": "provider_payment_id"
    }
  }'
```

Webhook для получения уведомлений от YooKassa.

#### Body

```json
{
  "type": "notification",
  "event": "payment.succeeded",
  "object": {
    "id": "provider_payment_id",
    "status": "succeeded"
  }
}
```

#### Поведение

* Проверяется IP-адрес отправителя (white list)
* По providerPaymentId находится платёж
* Обновляется статус платежа
* Создаётся запись PaymentEvent (для идемпотентности)
* При payment.succeeded создаётся Subscription

#### Response

```json
{
  "received": true
}
```

---

## Обработка ошибок

| Статус | Описание                               |
| ------ | -------------------------------------- |
| 400    | Некорректный JSON или ошибка валидации |
| 404    | Файл или маршрут не найден             |
| 500    | Внутренняя ошибка сервера              |

* Валидация входных данных через `express-validator`
* Централизованный error-handling
* Формат ошибок:

```json
{
  "errors": [
    { 
      "message": "Error message",
      "field": "Optional field (for validation errors)"
    }
  ]
}
```

---

## Также реализовано

* Проверка подлинности webhook'а (IPs white list + запрос к Yookassa API)
* Идемпотентность webhook'а
* Логирование. Логи пишутся в консоль и в файлы (папка `/storage/docker/logs`)
* Интеграционные тесты
* Docker-конфигурация

---
