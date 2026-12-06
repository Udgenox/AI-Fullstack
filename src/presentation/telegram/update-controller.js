const parseCommand = (text) => {
  const match = text.trim().match(/^\/([a-z]+)(?:@[a-z0-9_]+)?(?:\s+([\s\S]*))?$/i);
  if (!match) return null;
  return { name: match[1].toLowerCase(), argument: (match[2] || "").trim() };
};

const formatHelp = ({ greeting, commands }) => [
  greeting,
  "",
  ...commands.map(({ command, description }) => `${command} — ${description}`),
  "",
  "Примеры: /weather Минск · /convert 100 EUR · /advice",
].join("\n");

const unsupportedInputText = [
  "Пока я понимаю только команды. Вот что можно сделать:",
  "/start — показать подсказку",
  "/weather <город> — узнать погоду",
  "/convert <сумма> <валюта> — пересчитать сумму в USD",
  "/advice — получить случайный короткий совет",
  "Например: /weather Минск, /convert 100 EUR или /advice",
].join("\n");

const formatNumber = (value, fractionDigits = 1) => new Intl.NumberFormat("ru-RU", {
  maximumFractionDigits: fractionDigits,
}).format(value);

const formatWeather = (weather) => [
  `Погода в ${weather.location}:`,
  weather.condition,
  `Температура: ${formatNumber(weather.temperature)} °C (ощущается как ${formatNumber(weather.apparentTemperature)} °C)`,
  `Влажность: ${formatNumber(weather.humidity, 0)}%`,
  `Ветер: ${formatNumber(weather.windSpeed)} км/ч`,
  `Обновлено: ${weather.localTime}`,
].join("\n");

const formatWeatherError = (error) => ({
  CITY_REQUIRED: "Укажите город. Например: /weather Минск",
  CITY_NOT_FOUND: "Не нашёл такой город. Добавьте страну, например: /weather Минск, Беларусь",
  WEATHER_UNAVAILABLE: "Не удалось получить погоду. Попробуйте ещё раз позже.",
}[error] || "Не удалось получить погоду.");

const formatConversionError = (error) => ({
  INVALID_AMOUNT: "Сумма должна быть положительным числом.",
  INVALID_CURRENCY_FORMAT: "Формат: /convert <сумма> <валюта>. Например: /convert 100 EUR",
  INVALID_CURRENCY: "Не распознал валюту. Укажите трёхбуквенный код, например EUR, BYN или RUB.",
  RATE_UNAVAILABLE: "Не удалось получить курс валют. Попробуйте ещё раз позже.",
}[error] || "Не удалось выполнить конвертацию.");

const formatAdviceResult = (result) => result.ok
  ? `Совет на сегодня:\n${result.advice}`
  : "Не удалось получить совет. Попробуйте ещё раз позже.";

const formatConversion = (conversion) => {
  const amount = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(conversion.amount);
  const usd = new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(conversion.usdAmount);
  const rate = formatNumber(conversion.rate, 6);
  return `${amount} ${conversion.sourceCurrency} = ${usd}\nКурс на ${conversion.date}: 1 ${conversion.sourceCurrency} = ${rate} USD`;
};

export const createTelegramUpdateController = ({ messenger, startConversation, getCurrentWeather, convertCurrencyToUsd, getRandomAdvice }) => ({
  execute: async (update) => {
    const message = update.message;
    if (!message?.chat?.id || typeof message.text !== "string") return;

    const chatId = message.chat.id;
    const command = parseCommand(message.text);
    if (!command) {
      await messenger.sendMessage(chatId, unsupportedInputText);
      return;
    }

    if (command.name === "start") {
      const help = startConversation.execute();
      await messenger.sendMessage(chatId, formatHelp(help));
      return;
    }

    if (command.name === "weather") {
      const result = await getCurrentWeather.execute({ city: command.argument });
      await messenger.sendMessage(chatId, result.ok ? formatWeather(result.weather) : formatWeatherError(result.error));
      return;
    }

    if (command.name === "convert") {
      const match = command.argument.match(/^(\d+(?:[.,]\d+)?)\s+([a-z]{3})$/i);
      if (!match) {
        await messenger.sendMessage(chatId, formatConversionError("INVALID_CURRENCY_FORMAT"));
        return;
      }

      const result = await convertCurrencyToUsd.execute({
        amount: Number(match[1].replace(",", ".")),
        sourceCurrency: match[2],
      });
      await messenger.sendMessage(chatId, result.ok ? formatConversion(result) : formatConversionError(result.error));
      return;
    }

    if (command.name === "advice") {
      const result = await getRandomAdvice.execute();
      await messenger.sendMessage(chatId, formatAdviceResult(result));
      return;
    }

    await messenger.sendMessage(chatId, unsupportedInputText);
  },
});
