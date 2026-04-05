# Проект: Telegram-агрегатор курсов RUB/THB в Таиланде

## Контекст
Бот собирает курсы обмена RUB→THB с сайтов обменников и постит сводку в Telegram-канал.

**Стек:** Go + goquery (парсинг) + Telegram Bot API (постинг) + robfig/cron (расписание) + Docker (деплой)

## Сделано
- [x] Установить Go
- [x] Создать Telegram-канал
- [x] Инициализация Go-проекта
- [x] Парсер: Bereza Exchange (API)
- [x] Парсер: EX24 (regex HTML)
- [x] Парсер: Arbi Exchange (regex HTML)
- [x] Парсер: The One Exchange (POST API)
- [x] Парсер: Grither Exchange (base64 API)
- [x] Парсер: Money Shop Phuket (API)
- [x] Парсер: Money Station (API)
- [x] Форматирование сводки (пример за 100 000 ₽)
- [x] Веб-страница с курсами (:8080)
- [x] Cron-расписание (каждые 3 часа)
- [x] CLAUDE.md

## Осталось
- [x] Создать бота через @BotFather, сохранить токен
- [x] Добавить бота админом в канал
- [x] Подключить постинг в Telegram
- [x] Docker для деплоя
- [ ] Деплой на сервер (VPS / Railway / etc.)
- [ ] Парсер: Senate Exchange (опционально)
