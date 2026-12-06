import "dotenv/config";
import { readConfig } from "../src/adapters/config/env.js";
import { createTelegramApi } from "../src/adapters/telegram/telegram-api.js";

const config = readConfig();
const telegram = createTelegramApi(config.telegramBotToken);
const info = await telegram.getWebhookInfo();

console.log(JSON.stringify({
  url: info.url || null,
  pendingUpdates: info.pending_update_count,
  lastError: info.last_error_message || null,
  allowedUpdates: info.allowed_updates || null,
}, null, 2));
