import {createServer} from "node:http";

const port = Number(process.env.PORT) || 3000;

const server = createServer((request, response) => {
    const url = new URL(request.url, `http://${request.headers.host ?? "localhost"}`);

    const technologies = ["JavaScript", "Node.js", "HTTP", "SQL"];
    const schedule = [
        {date: "2026-11-30", technology: "JavaScript", topic: "Основы языка"},
        {date: "2026-12-02", technology: "Node.js", topic: "Создание HTTP-сервера"},
        {date: "2026-12-04", technology: "HTTP", topic: "Маршрутизация и запросы"},
        {date: "2026-12-07", technology: "SQL", topic: "Основы запросов"},
    ];

    if (request.method === "GET" && url.pathname === "/technologies") {
        response.writeHead(200, {"content-type": "application/json; charset=utf-8"});
        response.end(JSON.stringify(technologies));
        return;
    }

    if (request.method === "GET" && url.pathname === "/schedule") {
        const from = url.searchParams.get("from");
        const to = url.searchParams.get("to");
        const filteredSchedule = schedule.filter(({date}) =>
            (from === null || date >= from) && (to === null || date <= to)
        );

        response.writeHead(200, {"content-type": "application/json; charset=utf-8"});
        response.end(JSON.stringify(filteredSchedule));
        return;
    }

    if (request.method === "GET" && url.pathname === "/echo") {
        const message = url.searchParams.get("message");

        if (message === null) {
            response.writeHead(400, {"content-type": "text/plain; charset=utf-8"});
            response.end("Missing query parameter: message");
            return;
        }

        response.writeHead(200, {"content-type": "text/plain; charset=utf-8"});
        response.end(message);
        return;
    }

    response.writeHead(404, {"content-type": "text/plain; charset=utf-8"});
    response.end("Not found");
});

server.listen(port, () => {
    console.log(`Vanilla Node.js backend listening on http://localhost:${port}`);
});
