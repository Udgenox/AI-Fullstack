# Архитектурные правила Telegram-бота

## Цель и текущий контекст

Проект — Telegram-бот на JavaScript с входящими обновлениями через webhook. Локально webhook будет доступен Telegram через публичный HTTPS-туннель ngrok. Поведение бота будет уточняться постепенно; новые сценарии добавляются как use case, а не размещаются в HTTP-обработчиках.

В проекте используется трёхслойное разделение по Separation of Concerns в терминах Clean Architecture:

1. **Presentation** — внешний HTTP-интерфейс и доставка входящих Telegram updates.
2. **Application** — сценарии приложения (use cases), координация действий и порты.
3. **Adapters** — интеграции с Telegram Bot API, конфигурацией и серверной средой.

Зависимости направлены внутрь: `presentation → application ← adapters`. Точка сборки (`src/index.js`) соединяет реализации адаптеров и use cases с HTTP-приложением. Presentation не обращается к Telegram API напрямую.

## C4-диаграммы

Актуальные C4-диаграммы уровней 1–3 хранятся в [docs/c4/](./docs/c4/README.md) как PlantUML-файлы. Это единственный источник архитектурных диаграмм; при изменении границ системы, контейнеров, компонентов, use cases или внешних интеграций обновлять эти файлы. При работе над C4 следовать локальному [skill](./skills/in-arch-c4-diagrams/SKILL.md); путь `docs/c4/` является project-specific настройкой.

## Правила реализации

- Не использовать `class`, наследование, `new` для собственных классов и классические сервисные объекты. Предпочитать функции и объектные литералы (`{ execute() {} }`) с явной передачей зависимостей.
- Не добавлять слой Domain без конкретной потребности. Бизнес-правила и сценарии размещать в Application.
- Presentation отвечает за внешний протокол: маршруты Hono, проверку webhook secret, базовую валидацию update, разбор Telegram-команд и форматирование ответов. Он вызывает Application-сценарии и отправляет ответ через внедрённый messaging port; прямых HTTP-вызовов Telegram Bot API в Presentation нет.
- Application содержит один use case на файл. Каждый use case получает нужные порты через аргументы фабрики и возвращает объект с операцией, например `{ execute }`. Use cases не знают структуру Telegram update и не форматируют HTTP-запросы.
- Adapters реализуют внешние порты: Telegram API, конфигурацию окружения и запуск Node HTTP server. Детали HTTP/fetch и имена переменных окружения не протекают в use cases.
- Не помещать секреты в исходники. Использовать `TELEGRAM_BOT_TOKEN`, `WEBHOOK_SECRET` и `WEATHER_API_KEY` из окружения; `.env` не коммитить.
- Webhook endpoint по умолчанию: `POST /webhooks/telegram`. Для локальной разработки запускать сервер и направлять ngrok на его порт; регистрировать публичный HTTPS URL через `setWebhook`.
- Изменения структуры сверять с C4-диаграммами уровней 1–3 в `docs/c4/`. В C4-контейнер выносить только независимо запускаемые части; модули одного Node.js процесса показывать как компоненты. При добавлении внешней системы или существенной границы обновлять диаграммы.
- Для будущих функций сначала определить use case и необходимые порты, затем подключить их в composition root. Не угадывать будущую функциональность бота.

## Ожидаемая структура

```text
src/
  index.js                         # composition root и запуск
  presentation/http/               # Hono routes и обработка webhook
  presentation/telegram/           # разбор Telegram updates и команд
  application/use-cases/           # один use case на файл
  adapters/config/                 # конфигурация из env
  adapters/telegram/               # клиент Telegram Bot API
  adapters/weather/                # WeatherAPI.com
  adapters/currency/               # курсы валют и пересчёт в USD
  adapters/advice/                 # Advice Slip API
  adapters/joke/                   # JokeAPI
  adapters/dog/                    # Dog CEO API
```
