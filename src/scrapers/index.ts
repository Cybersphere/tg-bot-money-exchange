import { arbi } from "./arbi";
import { bereza } from "./bereza";
import { ex24 } from "./ex24";
import { grither } from "./grither";
import { moneyshop } from "./moneyshop";
import { moneystation } from "./moneystation";
import { theone } from "./theone";
import type { Rate, Scraper } from "./types";

export const allScrapers: Scraper[] = [
  bereza,
  ex24,
  arbi,
  theone,
  grither,
  moneyshop,
  moneystation,
];

export async function fetchAll(
  scrapers: Scraper[],
  onRate?: (rate: Rate) => void,
): Promise<Rate[]> {
  const settled = await Promise.allSettled(
    scrapers.map(async (s) => {
      try {
        const rate = await s.fetchRate();
        onRate?.(rate);
        return rate;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        throw new Error(`[${s.name}] ${msg}`);
      }
    }),
  );

  const rates: Rate[] = [];
  for (const result of settled) {
    if (result.status === "fulfilled") {
      rates.push(result.value);
    } else {
      console.error(result.reason instanceof Error ? result.reason.message : result.reason);
    }
  }
  return rates;
}

export type { Rate, Scraper };
