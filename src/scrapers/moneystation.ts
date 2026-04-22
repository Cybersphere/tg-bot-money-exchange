import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "Money Station";
const URL = "https://money-station.online/";
const API = "https://money-station.online/api/miniapp/rates";

type ApiResponse = {
  rates?: Array<{ pairCode?: string; finalRate?: number }>;
};

export const moneystation: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(API);
    const data = (await resp.json()) as ApiResponse;
    const pair = data.rates?.find((r) => r.pairCode === "RUB-THB");
    if (!pair || !pair.finalRate) {
      throw new Error("пара RUB-THB не найдена");
    }
    return { source: NAME, url: URL, rate: pair.finalRate, time: new Date() };
  },
};
