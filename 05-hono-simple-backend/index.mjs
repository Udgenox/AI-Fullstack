import {serve} from "@hono/node-server";
import {Hono} from "hono";

const app = new Hono();
const port = Number(process.env.PORT) || 3000;

const technologies = ["JavaScript", "Node.js", "HTTP", "SQL"];
const schedule = [
    {date: "2026-11-30", technology: "JavaScript", topic: "Основы языка"},
    {date: "2026-12-02", technology: "Node.js", topic: "Создание HTTP-сервера"},
    {date: "2026-12-04", technology: "HTTP", topic: "Маршрутизация и запросы"},
    {date: "2026-12-07", technology: "SQL", topic: "Основы запросов"},
];

app.get("/technologies", (context) => context.json(technologies));

app.get("/schedule", (context) => {
    const from = context.req.query("from");
    const to = context.req.query("to");
    const filteredSchedule = schedule.filter(({date}) =>
        (from === undefined || date >= from) && (to === undefined || date <= to)
    );

    return context.json(filteredSchedule);
});

app.get("/echo", (context) => {
    const message = context.req.query("message");

    if (message === undefined) {
        return context.text("Missing query parameter: message", 400);
    }

    return context.text(message);
});

app.notFound((context) => context.text("Not found", 404));

serve({fetch: app.fetch, port}, () => {
    console.log(`Hono backend listening on http://localhost:${port}`);
});
