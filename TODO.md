# Проект: Telegram-агрегатор курсов RUB/THB в Таиланде

## Контекст
Бот собирает курсы обмена RUB→THB с сайтов обменников, показывает сводку на веб-странице и постит в Telegram-канал `@rubThbRates`.

**Стек:** Bun + TypeScript + grammy (Telegram) + Hono (web) + croner + zod + Docker

## Сделано
- [x] 7 парсеров (Bereza, EX24, Arbi, TheOne, Grither, MoneyShop, MoneyStation)
- [x] Форматирование сводки (пример за 100 000 ₽)
- [x] Веб-страница с курсами (:8080)
- [x] Cron-расписание (каждые 3 часа)
- [x] Постинг в Telegram (grammy)
- [x] Dockerfile (Bun single-binary)
- [x] Тесты парсеров на фикстурах (Ex24, Arbi)
- [x] Миграция Go → TypeScript

## Осталось
- [ ] Деплой на сервер (VPS / Railway / etc.)
- [ ] Парсер: Senate Exchange (опционально)
