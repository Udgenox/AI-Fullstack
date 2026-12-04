import {serve} from "@hono/node-server";
import {WEBHOOK_URL} from "../config.mjs";
import {httpApp} from "./presentation/httpApp.mjs";
import {telegramApiClient} from "./adapters/telegramApiClient.mjs";

const port = Number(process.env.PORT) || 3000;

serve({fetch: httpApp.fetch, port}, async (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);

    try {
        const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
        console.log("setWebhook:", result);
    } catch (error) {
        console.error("Не удалось настроить webhook:", error.message);
    }
});
