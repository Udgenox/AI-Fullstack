export const NGROK_URL = "https://tinwork-showman-uncurled.ngrok-free.dev";
export const WEBHOOK_URL = new URL("/telegram/webhook", NGROK_URL).toString();
