# Telegram webhook bot

Минимальный каркас Telegram-бота на Hono. Архитектурные правила и C4-диаграммы: [AGENTS.md](./AGENTS.md).

## Локальный запуск через ngrok

1. Установите зависимости: `pnpm install`.
2. Скопируйте `.env.example` в `.env` и заполните `TELEGRAM_BOT_TOKEN` токеном бота из BotFather.
3. Создайте значение `WEBHOOK_SECRET` сами. Например, выполните `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` и вставьте выведенную строку в `.env`. Telegram не выдаёт этот секрет: он нужен, чтобы бот мог проверять, что webhook-запрос пришёл от Telegram.
4. Запустите сервер: `pnpm dev`.
5. В другом терминале запустите туннель: `ngrok http 3000`. В выводе ngrok найдите HTTPS адрес `Forwarding`, например `https://abc123.ngrok-free.app`, и укажите его в `.env` как `PUBLIC_URL` без завершающего слэша. Этот адрес выдаёт ngrok; при новом запуске он может измениться.
6. Зарегистрируйте webhook в Telegram: `pnpm set-webhook`. Скрипт отправит `PUBLIC_URL` вместе с путём `/webhooks/telegram` и секретом `WEBHOOK_SECRET`.
7. Проверьте туннель: откройте `https://<ngrok-host>/health`.

При каждом изменении ngrok URL обновляйте `PUBLIC_URL` и повторно запускайте `pnpm set-webhook`.

Бот пока отвечает только на `/start`; следующие сценарии добавляются в `src/application/use-cases/`.
