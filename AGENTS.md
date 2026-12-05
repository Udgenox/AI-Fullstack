# Архитектурные правила Telegram-бота

## Цель и текущий контекст

Проект — Telegram-бот на JavaScript с входящими обновлениями через webhook. Локально webhook будет доступен Telegram через публичный HTTPS-туннель ngrok. Поведение бота будет уточняться постепенно; новые сценарии добавляются как use case, а не размещаются в HTTP-обработчиках.

В проекте используется трёхслойное разделение по Separation of Concerns в терминах Clean Architecture:

1. **Presentation** — внешний HTTP-интерфейс и доставка входящих Telegram updates.
2. **Application** — сценарии приложения (use cases), координация действий и порты.
3. **Adapters** — интеграции с Telegram Bot API, конфигурацией и серверной средой.

Зависимости направлены внутрь: `presentation → application ← adapters`. Точка сборки (`src/index.js`) соединяет реализации адаптеров и use cases с HTTP-приложением. Presentation не обращается к Telegram API напрямую.

## C4: System Context

```mermaid
 C4Context
   title Контекст Telegram-бота
   Person(user, "Пользователь", "Общается с ботом в Telegram")
   System(bot, "Telegram-бот", "Обрабатывает updates и выполняет сценарии приложения")
   System_Ext(telegram, "Telegram", "Доставляет webhook updates и предоставляет Bot API")
   System_Ext(ngrok, "ngrok", "Публикует локальный HTTPS endpoint для Telegram")
   Rel(user, telegram, "Отправляет сообщения")
   Rel(telegram, ngrok, "POST webhook update")
   Rel(ngrok, bot, "Проксирует HTTPS запрос")
   Rel(bot, telegram, "Вызывает Bot API")
```

## C4: Container / слои приложения

```mermaid
 C4Container
   title Контейнеры и границы Telegram-бота
   Person(user, "Пользователь")
   System_Ext(telegram, "Telegram", "Webhook и Bot API")
   System_Ext(ngrok, "ngrok", "Публичный HTTPS-туннель")
   Container_Boundary(app, "Telegram Bot · Node.js") {
     Container(presentation, "Presentation", "Hono", "Проверяет webhook и преобразует HTTP-вызов в запрос use case")
     Container(application, "Application", "JavaScript", "Выполняет сценарии обработки Telegram update")
     Container(adapters, "Adapters", "JavaScript / fetch", "Telegram Bot API, env-конфигурация и Node HTTP server")
   }
   Rel(user, telegram, "Сообщение")
   Rel(telegram, ngrok, "Webhook POST")
   Rel(ngrok, presentation, "HTTPS прокси")
   Rel(presentation, application, "Вызывает use case")
   Rel(application, adapters, "Использует внедрённый порт")
   Rel(adapters, telegram, "HTTPS Bot API")
```

## Правила реализации

- Не использовать `class`, наследование, `new` для собственных классов и классические сервисные объекты. Предпочитать функции и объектные литералы (`{ execute() {} }`) с явной передачей зависимостей.
- Не добавлять слой Domain без конкретной потребности. Бизнес-правила и сценарии размещать в Application.
- Presentation отвечает за HTTP: маршруты Hono, проверку webhook secret, базовую валидацию тела и HTTP-ответы. В нём нет бизнес-логики и вызовов Telegram Bot API.
- Application содержит use cases. Use case получает нужные зависимости через аргументы фабрики и возвращает объект с операциями, например `{ execute }`.
- Adapters реализуют внешние порты: Telegram API, конфигурацию окружения и запуск Node HTTP server. Детали HTTP/fetch и имена переменных окружения не протекают в use cases.
- Не помещать секреты в исходники. Использовать `TELEGRAM_BOT_TOKEN` и `WEBHOOK_SECRET` из окружения; `.env` не коммитить.
- Webhook endpoint по умолчанию: `POST /webhooks/telegram`. Для локальной разработки запускать сервер и направлять ngrok на его порт; регистрировать публичный HTTPS URL через `setWebhook`.
- Изменения структуры сверять с C4-контекстом и контейнерной диаграммой в этом файле. При добавлении внешней системы или существенной границы обновлять диаграммы.
- Для будущих функций сначала определить use case и необходимые порты, затем подключить их в composition root. Не угадывать будущую функциональность бота.

## Ожидаемая структура

```text
src/
  index.js                         # composition root и запуск
  presentation/http/               # Hono routes и обработка webhook
  application/use-cases/           # сценарии приложения
  adapters/config/                 # конфигурация из env
  adapters/telegram/               # клиент Telegram Bot API
```
