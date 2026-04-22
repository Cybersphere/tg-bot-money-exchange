import type { Rate } from "./scrapers/types";

const EXAMPLE_AMOUNT = 100_000;
const MEDALS = ["🥇", "🥈", "🥉"];

export function formatDateTime(d: Date): string {
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatRates(rates: Rate[]): string {
  if (rates.length === 0) {
    return "Не удалось получить курсы ни с одного обменника.";
  }

  const sorted = [...rates].sort((a, b) => b.rate - a.rate);

  const now = formatDateTime(new Date());
  const lines: string[] = [`<b>💱 Курсы RUB → THB</b>\n📅 ${now}\n`];

  sorted.forEach((r, i) => {
    const medal = i < MEDALS.length ? MEDALS[i] : "  ";
    const thb = r.rate * EXAMPLE_AMOUNT;
    lines.push(
      `${medal} <a href="${r.url}">${r.source}</a>\n` +
        `      <b>${r.rate.toFixed(3)}</b> THB/₽  ·  <b>${thb.toFixed(0)} ฿</b> за 100 000 ₽\n`,
    );
  });

  lines.push(
    "⚠️ <i>Курсы носят информационный характер. Актуальный курс уточняйте напрямую у обменника перед обменом.</i>",
  );

  return lines.join("\n");
}
