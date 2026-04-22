# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Aggregator of RUB→THB exchange rates in Thailand. Scrapes rates from 7 exchangers, displays a summary on a web page and posts to Telegram channel `@rubThbRates`.

## Commands

```bash
bun install              # install deps
bun run src/index.ts     # run (web + cron)
bun test                 # tests
bun run build            # compile single binary ./bot via `bun build --compile`
```

There is a `/run` skill for quick launch.

## Stack

Bun + TypeScript (strict) + grammy (Telegram) + Hono (web) + croner (schedule) + zod (config). Built-in `fetch` for HTTP, regex for HTML parsing — no cheerio.

## Architecture

```
src/
  index.ts                     — entrypoint: loads config, starts web, runs immediately, then cron + SIGINT handler
  config.ts                    — zod schema over process.env (TG_BOT_TOKEN, TG_CHANNEL_ID, SCHEDULE, PORT)
  http.ts                      — fetchWithTimeout (AbortController, 15s default)
  scrapers/
    types.ts                   — Rate, Scraper types
    index.ts                   — allScrapers list + fetchAll via Promise.allSettled (parallel)
    bereza.ts                  — JSON API: exchangerates-production.up.railway.app
    ex24.ts                    — regex on RSC payload in HTML ("rate":X,"from":"RUB"), invert 1/x
    arbi.ts                    — regex on JSON in HTML ("exchange_rate":X ... "pair":"RUBTHB"), invert 1/x
    theone.ts                  — POST API: api.the-one.exchange/api/exchanger/auto-calculator-rate-site, invert 1/x
    grither.ts                 — API returns base64-encoded JSON; find code=RUB in items
    moneyshop.ts               — JSON API: moneyshopphuket.online/proxy.php?t={timestamp}
    moneystation.ts            — JSON API: money-station.online/api/miniapp/rates
  formatter.ts                 — sorts by rate, builds HTML summary for Telegram
  poster.ts                    — grammy Bot().api.sendMessage, parse_mode HTML
  web/
    server.ts                  — Hono GET /
    template.ts                — HTML template literal
tests/
  fixtures/                    — saved HTML for regex parsers (ex24.html, arbi.html)
  scrapers.test.ts             — unit tests for parseEx24Html, parseArbiHtml
```

## Adding a new exchanger

1. Create `src/scrapers/<name>.ts`
2. Export a `Scraper` object (`name` + `fetchRate()`)
3. Register in `allScrapers` in `src/scrapers/index.ts`
4. If parser is regex-based — add a fixture under `tests/fixtures/` and a test in `tests/scrapers.test.ts`

## Scraping notes

- **Bereza, TheOne**: request amount is 100,000 RUB — rate depends on amount (higher amount → better rate)
- **EX24, Arbi, TheOne**: return RUB-per-THB; we invert to `1/x` to get THB-per-RUB
- **EX24, Arbi**: data is embedded in HTML (SSR/RSC payload), parsed with regex (pure functions `parseEx24Html` / `parseArbiHtml` exported for tests)
- **Grither**: API returns base64-encoded JSON envelope — `JSON.parse(atob(envelope.data))`, then find `item.code === 'RUB'`
- **MoneyShop**: `t` query parameter is current timestamp in milliseconds
- **MoneyStation**: clean REST API

## Config (.env)

```
TG_BOT_TOKEN=<BotFather token, empty to skip posting>
TG_CHANNEL_ID=<@username or numeric>
SCHEDULE=0 */3 * * *
PORT=8080
```

Empty `TG_BOT_TOKEN` or `TG_CHANNEL_ID` → posting is skipped (rates still scraped + shown on web).
