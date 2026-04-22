import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "EX24";
const URL = "https://ex24.pro/";

// JSON в RSC payload: "rate":2.803,"from":"RUB","to":"THB"
// В HTML кавычки могут быть экранированы: \"rate\":2.803,\"from\":\"RUB\"
const RATE_RE =
  /\\?"rate\\?":\s*([\d.]+),\s*\\?"from\\?":\s*\\?"RUB\\?"/;

export function parseEx24Html(html: string): number {
  const match = html.match(RATE_RE);
  if (!match || !match[1]) {
    throw new Error("курс RUB не найден в HTML");
  }
  const rubPerThb = parseFloat(match[1]);
  if (!rubPerThb) {
    throw new Error("курс равен 0");
  }
  // rate = RUB за 1 THB → нам нужно THB за 1 RUB
  return 1 / rubPerThb;
}

export const ex24: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(URL);
    const html = await resp.text();
    return {
      source: NAME,
      url: URL,
      rate: parseEx24Html(html),
      time: new Date(),
    };
  },
};
