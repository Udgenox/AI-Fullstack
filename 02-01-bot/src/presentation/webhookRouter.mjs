import {Hono} from "hono";
import {WEBHOOK_SECRET} from "../../../token.mjs";
import {echoMessageUseCase} from "../application/echoMessageUseCase.mjs";
import {telegramApiClient} from "../adapters/telegramApiClient.mjs";

export const webhookRouter = new Hono();

webhookRouter.post("/telegram/webhook", async (c) => {
    if (c.req.header("X-Telegram-Bot-Api-Secret-Token") !== WEBHOOK_SECRET) {
        return c.json({message: "Unauthorized"}, 401);
    }

    const update = await c.req.json();
    console.log("webhook:", JSON.stringify(update, null, 2));
    await echoMessageUseCase.execute(update.message, telegramApiClient.sendMessage);
    return c.json({});
});
