import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "Arbi Exchange";
const URL = "https://arbi.exchange/";

// "exchange_rate": 2.6929..., ... "pair": "RUBTHB"
const RATE_RE = /"exchange_rate":\s*([\d.]+)[^}]*"pair":\s*"RUBTHB"/;

export function parseArbiHtml(html: string): number {
  const match = html.match(RATE_RE);
  if (!match || !match[1]) {
    throw new Error("курс RUBTHB не найден в HTML");
  }
  const rubPerThb = parseFloat(match[1]);
  if (!rubPerThb) {
    throw new Error("курс равен 0");
  }
  // exchange_rate = RUB за 1 THB → нам нужно THB за 1 RUB
  return 1 / rubPerThb;
}

export const arbi: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(URL);
    const html = await resp.text();
    return {
      source: NAME,
      url: URL,
      rate: parseArbiHtml(html),
      time: new Date(),
    };
  },
};
