import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "Money Shop Phuket";
const URL = "https://moneyshopphuket.com/";

type ApiResponse = {
  result?: Record<string, { rate?: number }>;
};

export const moneyshop: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const url = `https://moneyshopphuket.online/proxy.php?t=${Date.now()}`;
    const resp = await fetchWithTimeout(url);
    const data = (await resp.json()) as ApiResponse;
    const pair = data.result?.["RUB_THBc"];
    if (!pair || !pair.rate) {
      throw new Error("пара RUB_THBc не найдена");
    }
    return { source: NAME, url: URL, rate: pair.rate, time: new Date() };
  },
};
