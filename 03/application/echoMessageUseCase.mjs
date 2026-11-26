// Application: содержит сценарий ответа на входящее текстовое сообщение.
export const echoMessageUseCase = {
    async execute(message, sendMessage) {
        if (!message?.text) return;

        await new Promise(resolve => setTimeout(resolve, 5_000));
        await sendMessage(
            message.chat.id,
            `ха-ха-ха я повторяю твои сообщения: ${message.text}`
        );
    }
};
