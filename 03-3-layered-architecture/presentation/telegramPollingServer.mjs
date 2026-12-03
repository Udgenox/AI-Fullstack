import {echoMessageUseCase} from "../application/echoMessageUseCase.mjs";
import {telegramApiClient} from "../adapters/telegramApiClient.mjs";

// Presentation: получает обновления и передаёт сообщения в application layer.
export const telegramPollingServer = {
    offset: 0,
    intervalMs: 30_000,

    async start() {
        while (true) {
            try {
                const updates = await telegramApiClient.getUpdates(this.offset);

                for (const update of updates) {
                    console.log(JSON.stringify(update, null, 2));
                    await echoMessageUseCase.execute(
                        update.message,
                        telegramApiClient.sendMessage
                    );
                    this.offset = update.update_id + 1;
                }
            } catch (error) {
                console.error("Ошибка бота:", error.message);
            }

            await new Promise(resolve => setTimeout(resolve, this.intervalMs));
        }
    }
};

await telegramPollingServer.start();
