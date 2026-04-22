import { fetchWithTimeout } from "../http";
import type { Rate, Scraper } from "./types";

const NAME = "Grither Exchange";
const URL = "https://www.grither.exchange/";
const API = "https://www.grither.exchange/api/rates/";

type Envelope = { data: string };
type RatesData = { items?: Array<{ code?: string; base?: number }> };

export const grither: Scraper = {
  name: NAME,
  async fetchRate(): Promise<Rate> {
    const resp = await fetchWithTimeout(API);
    const envelope = (await resp.json()) as Envelope;
    const decoded = Buffer.from(envelope.data, "base64").toString("utf-8");
    const ratesData = JSON.parse(decoded) as RatesData;

    const rub = ratesData.items?.find((i) => i.code === "RUB");
    if (!rub || !rub.base) {
      throw new Error("RUB не найден в данных");
    }
    return { source: NAME, url: URL, rate: rub.base, time: new Date() };
  },
};
