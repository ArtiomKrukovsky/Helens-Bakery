# Order Worker

Cloudflare Worker для отправки заказов с сайта Helen's Bakery в Telegram владельца.
Принимает `POST` с JSON-заказом с разрешённого origin, проверяет данные, пересчитывает итог
и отправляет одно текстовое сообщение в закрытый чат через Telegram Bot API. Секреты
(`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`) хранятся только в Cloudflare Secrets и в клиентский
бандл не попадают.

Зависимостей нет: тесты запускаются встроенным `node --test`.

## Структура

- `src/index.js` — обработчик `fetch(request, env)` и чистые помощники (валидация, номер заказа,
  текст сообщения, обрезка до лимита Telegram).
- `src/index.test.js` — тесты `node --test`.
- `wrangler.toml` — имя Worker, точка входа, дата совместимости и публичная переменная
  `ALLOWED_ORIGINS` (без секретов).
- `package.json` — `"type": "module"`, `"private": true`, скрипт `test`.

## Настройка

### 1. Бот в Telegram

1. Откройте `@BotFather` в Telegram.
2. Создайте **отдельного** бота только для заказов: `/newbot`, задайте имя и username.
3. Сохраните токен вида `123456789:AA...` — это `TELEGRAM_BOT_TOKEN`. Никому его не пересылайте
   и не вставляйте в код, `wrangler.toml` или файлы репозитория.

### 2. Chat id владельца

Уведомления должны приходить только в ваш чат (личный или закрытую группу):

1. Напишите созданному боту любое сообщение (или добавьте бота в закрытую группу и напишите там).
2. Откройте в браузере
   `https://api.telegram.org/bot<ТОКЕН>/getUpdates` и найдите `"chat":{"id":...}`.
   Для группы id будет отрицательным, например `-1001234567890`.
3. Скопируйте число — это `TELEGRAM_CHAT_ID`.

Ссылка с токеном в адресной строке — секрет: не делитесь ею и не сохраняйте в закладки.
Если в чате лишние сообщения, их можно удалить после получения id.

### 3. Деплой Worker

Из папки `worker/`:

```bash
cd worker
npx wrangler login
npx wrangler deploy
```

Wrangler не добавлен в зависимости проекта — используется `npx wrangler` по требованию.
При необходимости можно создать Worker вручную в панели Cloudflare и вставить содержимое
`src/index.js`.

### 4. Секреты

Секреты не пишутся в `wrangler.toml` и не коммитятся:

```bash
cd worker
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
```

Для локальной разработки `npx wrangler dev` можно положить те же значения в `worker/.dev.vars`
(файл не коммитить). Без секретов Worker отвечает `500` с кодом `not_configured`, а сайт
показывает ошибку отправки и запасные действия — заказ не теряется.

### 5. Разрешённые origin

В `wrangler.toml` в `[vars]`:

```toml
ALLOWED_ORIGINS = "http://localhost:5173"
```

Это список origin сайта через запятую. Для production добавьте домен сайта, например:

```toml
ALLOWED_ORIGINS = "http://localhost:5173,https://your-domain.example"
```

Протокол и порт должны совпадать точно; без схемы (`https://`) origin не совпадёт. После правки
выполните `npx wrangler deploy` заново. Если переменная не задана, используется только
`http://localhost:5173`.

### 6. Endpoint при сборке сайта

Публичный URL Worker (например, `https://helens-bakery-order.<account>.workers.dev`) не является
секретом. Он передаётся сайту при сборке через `VITE_ORDER_ENDPOINT`:

PowerShell:

```powershell
$env:VITE_ORDER_ENDPOINT = "https://helens-bakery-order.<account>.workers.dev"
npm run build
```

bash:

```bash
VITE_ORDER_ENDPOINT="https://helens-bakery-order.<account>.workers.dev" npm run build
```

Можно прописать значение в локальный `.env.local` (не коммитить, если не нужно). Если переменная
не задана, сайт собирается без endpoint: форма при отправке показывает ошибку и кнопки
«Скопировать заказ» и «Написать в Instagram», корзина остаётся на месте.

### 7. Проверка

Тесты Worker (из корня репозитория):

```bash
node --test worker/
```

Или внутри `worker/`:

```bash
npm test
```

Локальная проверка с `wrangler dev`:

```bash
cd worker
npx wrangler dev --port 8787
```

и запрос с разрешённым `Origin: http://localhost:5173` (например, из консоли браузера или
`curl`). Для живой проверки заказа укажите `VITE_ORDER_ENDPOINT=http://localhost:8787` при запуске
`npm run dev`.

## Контракт

Запрос: `POST` с `Content-Type: application/json`, тело не больше 16 КБ:

```json
{
  "customer": { "name": "Имя", "contact": "+375 (29) 123-45-67" },
  "receiptDate": "YYYY-MM-DD",
  "receiptTime": "ЧЧ:ММ",
  "fulfillment": "pickup",
  "comment": "Необязательно",
  "items": [
    {
      "productId": "classic-honey",
      "name": "Классический медовик",
      "pricing": "perKg",
      "quantity": 1.5,
      "unitPrice": 45,
      "options": [
        {
          "groupId": "filling",
          "groupLabel": "Начинка",
          "optionId": "homemade-caramel",
          "optionLabel": "Домашняя карамель"
        }
      ]
    }
  ],
  "total": 67.5,
  "website": ""
}
```

- `website` — honeypot: непустое значение получает `200` с номером заказа, но сообщение в
  Telegram не отправляется.
- `customer.contact` — телефон, Telegram или Instagram. Если значение похоже на телефон
  (начинается с `+` или цифры и состоит из цифр, пробелов, скобок и дефисов), принимается
  только белорусский номер: `+375`, `375` или `80`, код `17`, `25`, `29`, `33` или `44` и семь
  цифр. Иностранный номер получает `400 invalid_request` без отправки в Telegram. Контакт с
  буквами (ник Telegram или Instagram) принимается как раньше, до 100 символов.
- `receiptTime` — обязательное время получения в формате `ЧЧ:ММ` (24 часа). Дата и время
  получения не могут быть раньше текущего момента по Europe/Minsk (UTC+3), иначе
  `400 invalid_request`.
- Адрес доставки сайт не собирает: адрес и стоимость согласуются при подтверждении заказа.
  Если клиент всё же прислал поле `address`, Worker его игнорирует — оно не проверяется и не
  попадает в сообщение Telegram.
- `total` пересчитывается на сервере по позициям (округление до двух знаков); значение из запроса
  не используется.
- Ответ успеха: `{ "ok": true, "orderId": "HB-ГГГГММДД-ЧЧмм-XX", "createdAt": "<ISO>" }`.
- Ошибки общие и без деталей: `400 invalid_request`, `403 forbidden_origin`,
  `405 method_not_allowed`, `413 payload_too_large`, `415 unsupported_media_type`,
  `500 not_configured`, `502 telegram_failed`.
- Worker не логирует тело запроса, персональные данные и секреты; сообщение в Telegram уходит
  только на `env.TELEGRAM_CHAT_ID`, chat id из запроса игнорируется.
- Текст сообщения отправляется обычным текстом без `parse_mode`, с
  `disable_web_page_preview: true` и обрезкой до 4096 символов. После строки
  «Дата получения: ДД.ММ.ГГГГ» указывается «Время получения: ЧЧ:ММ».

## Чек-лист безопасности владельца

- [ ] Включить двухфакторную защиту (2FA) в аккаунте Cloudflare и в Telegram (облачный пароль).
- [ ] Использовать отдельного бота только для заказов; не переиспользовать личного бота.
- [ ] Хранить `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` только в Cloudflare Secrets (и локальном
      `.dev.vars`, который не коммитится). Не вставлять их в `wrangler.toml`, код или сообщения.
- [ ] Удалять сообщения с заказами в Telegram после обработки заказа.
- [ ] При подозрении на утечку токена сразу перевыпустить его через `@BotFather`
      (`/revoke` или новый токен) и обновить секрет: `npx wrangler secret put TELEGRAM_BOT_TOKEN`.
- [ ] Ограничить доступ к аккаунту Cloudflare: включить 2FA, не давать лишним людям роли в
      аккаунте, проверить активные сессии и API-токены.
- [ ] Проверить, что в production `ALLOWED_ORIGINS` содержит только домены сайта, а в собранном
      `dist/` нет токена бота, chat id и слова `TELEGRAM`.
- [ ] После сборки с `VITE_ORDER_ENDPOINT` сделать тестовый заказ и убедиться, что сообщение
      пришло только в нужный чат, а на сайте открылся экран успеха и корзина очистилась.

## Если появится спам

Turnstile на старте не подключён. Если в чат начнут приходить спам-заказы, добавьте Cloudflare
Turnstile: виджет на форму сайта и проверку токена (`siteverify`) в Worker перед отправкой в
Telegram. Формат заказа и остальные проверки при этом не меняются; ключи Turnstile тоже хранятся
только в Cloudflare Secrets (публичный site key — в переменных сборки сайта).
