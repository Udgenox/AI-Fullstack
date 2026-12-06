export const createStartConversation = () => ({
  execute: () => ({
    greeting: "Привет! Я показываю погоду, перевожу валюту в доллары США и могу дать случайный совет.",
    commands: [
      { command: "/start", description: "приветствие и список команд" },
      { command: "/weather <город>", description: "текущая погода" },
      { command: "/convert <сумма> <валюта>", description: "пересчёт в USD" },
      { command: "/advice", description: "случайный короткий совет" },
    ],
  }),
});
