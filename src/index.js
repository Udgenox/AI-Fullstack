import "dotenv/config";
import { serve } from "@hono/node-server";

import { readConfig } from "./adapters/config/env.js";

import { createTelegramApi } from "./adapters/telegram/telegram-api.js";
import { createWeatherApi } from "./adapters/weather/weatherapi.js";
import { createFrankfurterApi } from "./adapters/currency/frankfurter-api.js";
import { createAdviceSlipApi } from "./adapters/advice/advice-slip-api.js";
import { createJokeApi } from "./adapters/joke/joke-api.js";
import { createDogCeoApi } from "./adapters/dog/dog-ceo.js";

import { createStartConversation } from "./application/use-cases/start-conversation.js";
import { createGetCurrentWeather } from "./application/use-cases/get-current-weather.js";
import { createConvertCurrencyToUsd } from "./application/use-cases/convert-currency-to-usd.js";
import { createGetRandomAdvice } from "./application/use-cases/get-random-advice.js";
import { createGetRandomJoke } from "./application/use-cases/get-random-joke.js";
import { createGetRandomDogImage } from "./application/use-cases/get-random-dog-image.js";

import { createTelegramUpdateController } from "./presentation/telegram/update-controller.js";
import { createHttpApp } from "./presentation/http/app.js";

// 1. Configuration
const config = readConfig();

// 2. Infrastructure
const telegram = createTelegramApi(config.telegramBotToken);
const weather = createWeatherApi(config.weatherApiKey);
const currency = createFrankfurterApi();
const advice = createAdviceSlipApi();
const jokes = createJokeApi();
const dogs = createDogCeoApi();

// 3. Application
const startConversation = createStartConversation();
const getCurrentWeather = createGetCurrentWeather({ weather });
const convertCurrencyToUsd = createConvertCurrencyToUsd({ currency });
const getRandomAdvice = createGetRandomAdvice({ advice });
const getRandomJoke = createGetRandomJoke({ jokes });
const getRandomDogImage = createGetRandomDogImage({ dogs });

// 4. Presentation
const telegramUpdateController = createTelegramUpdateController({
  messenger: telegram,
  startConversation,
  getCurrentWeather,
  convertCurrencyToUsd,
  getRandomAdvice,
  getRandomJoke,
  getRandomDogImage,
});

const app = createHttpApp({
  telegramUpdateController,
  webhookSecret: config.webhookSecret,
  webhookPath: config.webhookPath,
});

// 5. Start server
serve({ fetch: app.fetch, port: config.port }, (info) => {
  console.log(`Telegram bot listening on http://localhost:${info.port}`);
});
