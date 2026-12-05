const required = (name, value) => {
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

export const readConfig = (env = process.env) => ({
  telegramBotToken: required("TELEGRAM_BOT_TOKEN", env.TELEGRAM_BOT_TOKEN),
  webhookSecret: required("WEBHOOK_SECRET", env.WEBHOOK_SECRET),
  publicUrl: env.PUBLIC_URL?.replace(/\/$/, ""),
  port: Number(env.PORT || 3000),
  webhookPath: "/webhooks/telegram",
});
