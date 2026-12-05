import "dotenv/config";
import { readConfig } from "../src/adapters/config/env.js";
import { createTelegramApi } from "../src/adapters/telegram/telegram-api.js";

const config = readConfig();
if (!config.publicUrl) throw new Error("Set PUBLIC_URL to your public ngrok HTTPS URL");

const telegram = createTelegramApi(config.telegramBotToken);
const result = await telegram.setWebhook({
  url: `${config.publicUrl}${config.webhookPath}`,
  secretToken: config.webhookSecret,
});
console.log(`Webhook registered: ${result}`);
