import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "The One Exchange";
const URL = "https://the-one.exchange/";
const API =
  "https://api.the-one.exchange/api/exchanger/auto-calculator-rate-site";

type ApiResponse = {
  success?: boolean;
  data?: { resultRate?: number };
};

export const theone: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 100000,
        currencyNumber: 1,
        slug: "rub-thb",
      }),
    });
    const data = (await resp.json()) as ApiResponse;
    const rubPerThb = data.data?.resultRate;
    if (!data.success || !rubPerThb) {
      throw new Error("API вернул ошибку или курс 0");
    }
    // resultRate = RUB за 1 THB → нам нужно THB за 1 RUB
    return {
      source: NAME,
      url: URL,
      rate: 1 / rubPerThb,
      time: new Date(),
    };
  },
};
