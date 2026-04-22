import { Hono } from "hono";
import type { Rate } from "../scrapers/types";
import { renderBody, renderIndex } from "./template";

export type WebServer = {
  setRate: (rate: Rate) => void;
  start: (port: number) => void;
};

type Client = {
  send: (event: string, data: string) => void;
  close: () => void;
};

export function newWebServer(): WebServer {
  const rates = new Map<string, Rate>();
  let updatedAt: Date | null = null;
  const clients = new Set<Client>();

  const currentRates = () => Array.from(rates.values());

  const broadcastSnapshot = () => {
    const html = renderBody(currentRates(), updatedAt);
    const payload = JSON.stringify(html);
    for (const c of clients) {
      try {
        c.send("snapshot", payload);
      } catch {
        clients.delete(c);
      }
    }
  };

  const app = new Hono();

  app.get("/", (c) => {
    return c.html(renderIndex(currentRates(), updatedAt));
  });

  app.get("/events", (c) => {
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        const send = (event: string, data: string) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${data}\n\n`));
        };
        const close = () => {
          try {
            controller.close();
          } catch {
            /* already closed */
          }
        };
        const client: Client = { send, close };
        clients.add(client);

        // initial snapshot
        send("snapshot", JSON.stringify(renderBody(currentRates(), updatedAt)));

        c.req.raw.signal.addEventListener("abort", () => {
          clients.delete(client);
          close();
        });
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  });

  return {
    setRate(rate: Rate) {
      rates.set(rate.source, rate);
      updatedAt = new Date();
      broadcastSnapshot();
    },
    start(port: number) {
      Bun.serve({ port, fetch: app.fetch });
      console.log(`Веб-сервер запущен на :${port}`);
    },
  };
}
