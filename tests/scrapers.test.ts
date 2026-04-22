import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArbiHtml } from "../src/scrapers/arbi";
import { parseEx24Html } from "../src/scrapers/ex24";

const FIXTURES = join(import.meta.dir, "fixtures");

function loadFixture(name: string): string {
  return readFileSync(join(FIXTURES, name), "utf-8");
}

describe("Ex24 parser", () => {
  test("извлекает курс RUB из RSC payload", () => {
    const html = loadFixture("ex24.html");
    const rate = parseEx24Html(html);
    // rubPerThb берётся первым match'ем; инверсия даёт THB/RUB
    expect(rate).toBeGreaterThan(0);
    expect(rate).toBeLessThan(1); // THB за 1 RUB должен быть < 1
  });

  test("бросает ошибку на пустом HTML", () => {
    expect(() => parseEx24Html("<html></html>")).toThrow(/не найден/);
  });

  test("бросает ошибку при курсе 0", () => {
    const fake = '\\"rate\\":0,\\"from\\":\\"RUB\\"';
    expect(() => parseEx24Html(fake)).toThrow();
  });
});

describe("Arbi parser", () => {
  test("извлекает курс пары RUBTHB", () => {
    const html = loadFixture("arbi.html");
    const rate = parseArbiHtml(html);
    expect(rate).toBeGreaterThan(0);
    expect(rate).toBeLessThan(1); // THB за 1 RUB должен быть < 1
  });

  test("бросает ошибку если пары RUBTHB нет", () => {
    expect(() => parseArbiHtml('"exchange_rate": 1.5, "pair": "USDTHB"')).toThrow(
      /не найден/,
    );
  });

  test("бросает ошибку при курсе 0", () => {
    expect(() =>
      parseArbiHtml('"exchange_rate": 0, "pair": "RUBTHB"'),
    ).toThrow();
  });
});
