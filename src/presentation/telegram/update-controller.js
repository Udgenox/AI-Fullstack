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
  "Примеры: /weather Минск · /convert 100 EUR · /advice · /joke programming · /dog",
].join("\n");

const unsupportedInputText = [
  "Рад буду помочь, выбери команду:",
  "/start — показать подсказку",
  "/weather <город> — узнать погоду",
  "/convert <сумма> <валюта> — пересчитать сумму в USD",
  "/advice — получить случайный короткий совет",
  "/joke [категория] — получить случайную безопасную шутку",
  "/dog — получить случайное фото собаки",
  "Например: /weather Минск, /convert 100 EUR, /advice, /joke programming или /dog",
].join("\n");

const jokeFormatHelp = "Формат: /joke или /joke <категория>\nНапример: /joke programming";

const formatJokeError = (error, category) => {
  if (error === "CATEGORY_NOT_FOUND") {
    return `❌ Не нашёл шуток в категории «${category}».\n\n${jokeFormatHelp}`;
  }
  return "⚠️ Сервис шуток сейчас недоступен, попробуй позже.";
};

const formatJoke = (joke) => joke.type === "single"
  ? joke.joke
  : `${joke.setup}\n\n${joke.delivery}`;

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

export const createTelegramUpdateController = ({ messenger, startConversation, getCurrentWeather, convertCurrencyToUsd, getRandomAdvice, getRandomJoke, getRandomDogImage }) => ({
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

    if (command.name === "joke") {
      if (command.argument && !/^[a-z]+$/i.test(command.argument)) {
        await messenger.sendMessage(chatId, `🤔 Не понял запрос.\n\n${jokeFormatHelp}`);
        return;
      }

      const category = command.argument || "Any";
      const result = await getRandomJoke.execute({ category });
      await messenger.sendMessage(chatId, result.ok ? formatJoke(result) : formatJokeError(result.error, category));
      return;
    }

    if (command.name === "dog") {
      const result = await getRandomDogImage.execute();
      if (!result.ok) {
        await messenger.sendMessage(chatId, "⚠️ Сервис с фото собак сейчас недоступен, попробуй позже.");
        return;
      }

      try {
        await messenger.sendPhoto(chatId, result.imageUrl);
      } catch {
        await messenger.sendMessage(chatId, "⚠️ Не получилось отправить фото, попробуй ещё раз.");
      }
      return;
    }

    await messenger.sendMessage(chatId, unsupportedInputText);
  },
});
