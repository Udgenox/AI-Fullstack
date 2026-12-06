import { Hono } from "hono";

export const createHttpApp = ({ telegramUpdateController, webhookSecret, webhookPath }) => {
  const app = new Hono();

  app.get("/health", (context) => context.json({ status: "ok" }));

  app.post(webhookPath, async (context) => {
    const receivedSecret = context.req.header("X-Telegram-Bot-Api-Secret-Token");
    if (receivedSecret !== webhookSecret) return context.text("Forbidden", 403);

    let update;
    try {
      update = await context.req.json();
    } catch {
      return context.text("Invalid JSON", 400);
    }

    if (!update || !Number.isInteger(update.update_id)) {
      return context.text("Invalid Telegram update", 400);
    }

    await telegramUpdateController.execute(update);
    return context.body(null, 200);
  });

  return app;
};
