# Архитектурный подход

При развитии проекта придерживайся простой трёхслойной архитектуры. Код Telegram-бота находится в `03/` и разделён на три слоя:

```text
03/
├── presentation/
│   └── telegramPollingServer.mjs
├── application/
│   └── echoMessageUseCase.mjs
└── adapters/
    └── telegramApiClient.mjs
```

## Ответственность слоёв

- **Presentation** (`presentation/telegramPollingServer.mjs`) запускает polling, получает обновления, ведёт `offset`, передаёт сообщения в сценарии приложения и обрабатывает ошибки цикла.
- **Application** (`application/echoMessageUseCase.mjs`) содержит сценарии приложения и правила обработки сообщений. Он не выполняет HTTP-запросы и не зависит от Telegram API напрямую.
- **Adapters** (`adapters/telegramApiClient.mjs`) изолирует Telegram Bot API и HTTP-детали: получение обновлений и отправку сообщений.

## Правила изменений

1. Сохраняй три слоя и их ответственность. Не добавляй отдельные слои Entities или Interfaces: проект использует простую трёхслойную архитектуру.
2. Основные компоненты оформляй объектами с именами `telegramPollingServer`, `echoMessageUseCase` и `telegramApiClient`, по одному объекту в соответствующем файле.
3. Направление связей: Presentation может вызывать Application и Adapters; Application не должен импортировать Presentation или Adapters; Adapters не должны зависеть от Application или Presentation.
4. Передавай необходимые действия из Adapters в Application через аргументы методов, как `sendMessage` в `echoMessageUseCase.execute`. Это сохраняет независимость сценария приложения от Telegram-клиента.
5. Не помещай HTTP-запросы, URL Telegram API или формат транспортного запроса внутрь Application.
6. Не помещай правила обработки сообщений в polling-сервер или Telegram-клиент.
7. Telegram-токен импортируй из общего `token.mjs`; не дублируй его в слоях и не добавляй в исходный код повторно.
8. Сохраняй текущее поведение бота: опрос обновлений с интервалом 30 секунд, продвижение `offset` после обработки обновления и эхо текстового сообщения через 5 секунд с префиксом «ха-ха-ха я повторяю твои сообщения:».
9. При добавлении новой функции размещай её в подходящем слое. Не создавай новый слой или файл-обёртку без необходимости.

## Запуск

Запуск текущего Telegram polling-сервера из корня репозитория:

```bash
node 03-3-layered-architecture/presentation/telegramPollingServer.mjs
```
