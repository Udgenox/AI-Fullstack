import {serve} from "@hono/node-server";
import {PORT, WEBHOOK_URL} from "../config.mjs";
import {httpApp} from "./presentation/httpApp.mjs";
import {telegramApiClient} from "./adapters/telegramApiClient.mjs";

serve({fetch: httpApp.fetch, port: PORT}, async (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);

    try {
        const result = await telegramApiClient.setWebhook(WEBHOOK_URL);
        console.log("setWebhook:", result);
    } catch (error) {
        console.error("Не удалось настроить webhook:", error.message);
    }
});
