import { Cron } from "croner";
import { loadConfig } from "./config";
import { formatRates } from "./formatter";
import { newPoster } from "./poster";
import { allScrapers, fetchAll } from "./scrapers";
import { newWebServer } from "./web/server";

async function main() {
  const cfg = loadConfig();
  const srv = newWebServer();

  const run = async () => {
    console.log("Собираю курсы...");
    const rates = await fetchAll(allScrapers, (r) => srv.setRate(r));

    const msg = formatRates(rates);
    console.log(msg);

    if (!cfg.TG_BOT_TOKEN || !cfg.TG_CHANNEL_ID) {
      return;
    }

    const poster = newPoster(cfg.TG_BOT_TOKEN, cfg.TG_CHANNEL_ID);
    try {
      await poster.send(msg);
    } catch (err) {
      console.error("Ошибка отправки:", err instanceof Error ? err.message : err);
    }
  };

  srv.start(cfg.PORT);

  await run();

  const cron = new Cron(cfg.SCHEDULE, run);
  console.log(`Cron запущен: ${cfg.SCHEDULE}`);

  const shutdown = () => {
    cron.stop();
    console.log("Остановлен");
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Фатальная ошибка:", err);
  process.exit(1);
});
