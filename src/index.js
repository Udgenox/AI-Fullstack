import "dotenv/config";
import { serve } from "@hono/node-server";
import { readConfig } from "./adapters/config/env.js";
import { createTelegramApi } from "./adapters/telegram/telegram-api.js";
import { createHandleTelegramUpdate } from "./application/use-cases/handle-telegram-update.js";
import { createHttpApp } from "./presentation/http/app.js";

const config = readConfig();
const telegram = createTelegramApi(config.telegramBotToken);
const handleTelegramUpdate = createHandleTelegramUpdate({ telegram });
const app = createHttpApp({
  handleTelegramUpdate,
  webhookSecret: config.webhookSecret,
  webhookPath: config.webhookPath,
});

serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Telegram bot listening on http://localhost:${info.port}`);
});
