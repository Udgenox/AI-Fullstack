export const createStartConversation = () => ({
  execute: () => ({
    greeting: "Привет! Я показываю погоду, перевожу валюту в доллары США, даю случайный совет, шучу и присылаю фото собак.",
    commands: [
      { command: "/start", description: "приветствие и список команд" },
      { command: "/weather <город>", description: "текущая погода" },
      { command: "/convert <сумма> <валюта>", description: "пересчёт в USD" },
      { command: "/advice", description: "случайный короткий совет" },
      { command: "/joke [категория]", description: "случайная безопасная шутка" },
      { command: "/dog", description: "случайное фото собаки" },
    ],
  }),
});
