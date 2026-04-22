import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "Bereza Exchange";
const URL = "https://www.bereza-exchange.com/";
const API =
  "https://exchangerates-production.up.railway.app/api/convert?amount=100000&from_currency=RUB%20(SBP)&to_currency=THB";

export const bereza: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(API);
    const data = (await resp.json()) as { rate?: number };
    if (!data.rate || data.rate === 0) {
      throw new Error("курс равен 0");
    }
    return { source: NAME, url: URL, rate: data.rate, time: new Date() };
  },
};
