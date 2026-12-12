const apiBase = "https://api.telegram.org";

const callTelegram = async (token, method, payload) => {
  const response = await fetch(`${apiBase}/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(`Telegram API ${method} failed: ${result.description || response.statusText}`);
  }
  return result.result;
};

export const createTelegramApi = (token) => ({
  sendMessage: (chatId, text) => callTelegram(token, "sendMessage", { chat_id: chatId, text }),
  sendPhoto: (chatId, photo) => callTelegram(token, "sendPhoto", { chat_id: chatId, photo }),
  setWebhook: ({ url, secretToken }) => callTelegram(token, "setWebhook", {
    url,
    secret_token: secretToken,
    allowed_updates: ["message"],
  }),
  getWebhookInfo: () => callTelegram(token, "getWebhookInfo", {}),
});
