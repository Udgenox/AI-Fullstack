import {TELEGRAM_TOKEN} from "../token.mjs";

async function getUpdates() {
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates`);
    const date = await response.json();

    for (const update of date.result) {
        console.log(JSON.stringify(update, null, 2));
    }
}

await getUpdates();
setInterval(getUpdates, 30_000);
