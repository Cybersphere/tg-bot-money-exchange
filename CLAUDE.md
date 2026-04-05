# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Aggregator of RUB→THB exchange rates in Thailand. Scrapes rates from 7 exchangers and displays a summary on a web page + (planned) posts to a Telegram channel.

## Commands

```bash
go build ./cmd/bot/     # build
go run ./cmd/bot/       # run (web on :8080, cron on schedule)
go test ./...           # tests
```

There is a `/run` skill for quick launch.

## Stack

Go 1.26 + goquery (HTML parsing) + robfig/cron (scheduling). No frameworks — standard net/http for web server and Telegram Bot API.

## Architecture

```
cmd/bot/main.go                  — entrypoint: assembles scrapers, starts cron + web server
internal/
  config/config.go               — loads config.yaml
  scraper/
    scraper.go                   — Scraper interface, Rate struct, FetchAll()
    bereza.go                    — JSON API: exchangerates-production.up.railway.app
    ex24.go                      — regex on RSC payload in HTML ("rate":X,"from":"RUB")
    arbi.go                      — regex on JSON in HTML ("exchange_rate":X ... "pair":"RUBTHB")
    theone.go                    — POST API: api.the-one.exchange/api/exchanger/auto-calculator-rate-site
    grither.go                   — API returns base64-encoded JSON, find code=RUB in items
    moneyshop.go                 — JSON API: moneyshopphuket.online/proxy.php?t={timestamp}
    moneystation.go              — JSON API: money-station.online/api/miniapp/rates
  formatter/formatter.go         — sorts by rate, builds text summary for Telegram
  poster/poster.go               — sends to Telegram via Bot API (POST sendMessage)
  web/server.go                  — HTTP server with HTML rates page
```

## Adding a new exchanger

1. Create `internal/scraper/<name>.go`
2. Implement `Scraper` interface (`Name()` and `FetchRate()`)
3. Register in scrapers list in `cmd/bot/main.go`

## Scraping notes

- **Bereza, TheOne**: request amount is 100,000 RUB — rate depends on amount (higher amount → better rate)
- **EX24, Arbi**: data is embedded in HTML (SSR/RSC payload), parsed with regex
- **Grither**: API returns base64-encoded JSON
- **MoneyShop**: `t` parameter is current timestamp in milliseconds
- **MoneyStation**: clean REST API

## Config (config.yaml)

```yaml
bot:
  token: ""       # BotFather token (not created yet)
  channel_id: ""  # @username or numeric channel ID
schedule: "0 */3 * * *"  # cron schedule
```

## TODO

- [ ] Create Telegram bot and connect channel posting
- [ ] Docker for deployment
- [ ] Add remaining exchangers from sources.txt (senateexchange.org)
