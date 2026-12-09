export const PORT = Number(process.env.PORT) || 3000;
export const PUBLIC_URL = process.env.PUBLIC_URL;
export const WEBHOOK_URL = new URL("/telegram/webhook", PUBLIC_URL).toString();
