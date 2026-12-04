import {Hono} from "hono";
import {webhookRouter} from "./webhookRouter.mjs";

const app = new Hono();

app.route("/", webhookRouter);
app.notFound((context) => context.text("Not found", 404));

export const httpApp = app;
