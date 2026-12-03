import {TELEGRAM_TOKEN} from "../../token.mjs";

// Adapter: инкапсулирует HTTP-взаимодействие с Telegram Bot API.
const apiUrl = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

export const telegramApiClient = {
    async getUpdates(offset) {
        const response = await fetch(`${apiUrl}/getUpdates?offset=${offset}`);
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.description ?? "Не удалось получить обновления");
        return data.result;
    },

    async sendMessage(chatId, text) {
        const response = await fetch(`${apiUrl}/sendMessage`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({chat_id: chatId, text})
        });
        const data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.description ?? "Не удалось отправить сообщение");
    }
};
