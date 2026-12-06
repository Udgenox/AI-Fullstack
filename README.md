# Telegram webhook bot

Минимальный каркас Telegram-бота на Hono. Архитектурные правила и C4-диаграммы: [AGENTS.md](./AGENTS.md).

C4-диаграммы уровней 1–3: [docs/c4/](./docs/c4/README.md).

## Локальный запуск через ngrok

1. Установите зависимости: `pnpm install`.
2. Скопируйте `.env.example` в `.env` и заполните `TELEGRAM_BOT_TOKEN` токеном бота из BotFather и `WEATHER_API_KEY` ключом из аккаунта WeatherAPI.com.
3. Создайте значение `WEBHOOK_SECRET` сами. Например, выполните `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` и вставьте выведенную строку в `.env`. Telegram не выдаёт этот секрет: он нужен, чтобы бот мог проверять, что webhook-запрос пришёл от Telegram.
4. Запустите сервер: `pnpm dev`.
5. В другом терминале запустите туннель: `ngrok http 3000`. В выводе ngrok найдите HTTPS адрес `Forwarding`, например `https://abc123.ngrok-free.dev`, и укажите его в `.env` как `PUBLIC_URL` без завершающего слэша. Назначенный ngrok dev-домен обычно сохраняется при перезапуске агента.
6. Зарегистрируйте webhook в Telegram: `pnpm set-webhook`. Скрипт отправит `PUBLIC_URL` вместе с путём `/webhooks/telegram` и секретом `WEBHOOK_SECRET`.
7. Проверьте туннель: откройте `https://<ngrok-host>/health`.

При каждом изменении ngrok URL обновляйте `PUBLIC_URL` и повторно запускайте `pnpm set-webhook`.

## Команды бота

- `/start` — приветствие и краткая подсказка по командам.
- `/weather <город>` — текущие погодные условия, например `/weather Минск`. Можно добавить страну для уточнения: `/weather Париж, Франция`.
- `/convert <сумма> <валюта>` — пересчёт в доллары США по справочному курсу, например `/convert 100 EUR`. Валюту указывайте трёхбуквенным кодом.
- `/advice` — получить случайный короткий совет.

## Примеры ответов бота

**Команда `/start`:**

![Ответ бота на команду /start](screenshots/start.png)

**Команда `/weather`:**

![Ответ бота на команду /weather](screenshots/weather.png)

**Команда `/convert`:**

![Ответ бота на команду /convert](screenshots/convert.png)

**Команда `/advice`:**

![Ответ бота на команду /advice](screenshots/advice.png)

Команда `/advice` получает совет из бесплатного Advice Slip API, которому не нужен отдельный API-ключ. Она добавляет быстрый способ получить короткую рекомендацию; текст совета приходит на английском.

Текущая погода приходит от WeatherAPI.com; для запросов используется `WEATHER_API_KEY` из `.env`. Курсы получает Frankfurter; это справочные курсы, дата курса показывается в ответе. Для Frankfurter и Advice Slip отдельные API-ключи не нужны.

Разбор Telegram-команд находится в `src/presentation/telegram/update-controller.js`. Каждый сценарий приложения размещён в отдельном файле `src/application/use-cases/`. Внешние API — в `src/adapters/weather/`, `src/adapters/currency/` и `src/adapters/advice/`.
