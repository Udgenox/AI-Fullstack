export const createHandleTelegramUpdate = ({ telegram }) => ({
  execute: async (update) => {
    const message = update.message;
    if (!message?.chat?.id || typeof message.text !== "string") return;

    if (message.text.trim() === "/start") {
      await telegram.sendMessage(
        message.chat.id,
        "Привет! Бот подключён. Расскажи, что он должен уметь делать.",
      );
    }
  },
});
