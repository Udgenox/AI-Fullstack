import {TELEGRAM_TOKEN} from "../token.mjs";
let offset = 0;

async function getUpdates() {
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?offset=${offset}`);
    const date = await response.json();

    for (const update of date.result) {
        console.log(JSON.stringify(update, null, 2));
        offset = update.update_id + 1;

        const message = update.message;
        if (message?.text) {
            await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    chat_id: message.chat.id,
                    text: `ха-ха-ха я повторяю твои сообщения: ${message.text}`
                })
            });
        }
    }
}

await getUpdates();
setInterval(getUpdates, 30_000);
