import type { Rate } from "../scrapers/types";
import { formatDateTime } from "../formatter";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const STYLES = `
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #0f1923;
            color: #e0e0e0;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            padding: 40px 16px;
        }
        .container { max-width: 480px; width: 100%; }
        h1 {
            font-size: 1.5rem;
            margin-bottom: 8px;
        }
        .updated {
            color: #888;
            font-size: 0.85rem;
            margin-bottom: 24px;
        }
        .card {
            background: #1a2732;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .card.best {
            border: 1px solid #4caf50;
        }
        .name {
            font-size: 1rem;
            font-weight: 500;
        }
        .badge {
            font-size: 0.7rem;
            color: #4caf50;
            margin-left: 8px;
        }
        .rate {
            font-size: 1.3rem;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
        }
        .unit {
            font-size: 0.8rem;
            color: #888;
            margin-left: 4px;
        }
        .example {
            font-size: 0.85rem;
            color: #aaa;
            margin-top: 2px;
        }
        .empty {
            text-align: center;
            color: #666;
            margin-top: 60px;
        }
        a { color: #888; text-decoration: none; font-size: 0.8rem; }
        a:hover { color: #aaa; }
`;

export function renderBody(rates: Rate[], updatedAt: Date | null): string {
  const sorted = [...rates].sort((a, b) => b.rate - a.rate);
  if (sorted.length === 0) {
    return `<div class="empty">Загрузка курсов...</div>`;
  }

  const cards = sorted
    .map((r, i) => {
      const isBest = i === 0;
      const example = (r.rate * 100_000).toFixed(0);
      return `
        <div class="card${isBest ? " best" : ""}">
            <div>
                <span class="name">${escapeHtml(r.source)}</span>
                ${isBest ? '<span class="badge">лучший</span>' : ""}
                <br><a href="${escapeHtml(r.url)}" target="_blank">${escapeHtml(r.url)}</a>
            </div>
            <div style="text-align: right">
                <span class="rate">${r.rate.toFixed(3)}</span>
                <span class="unit">THB/₽</span>
                <div class="example">100 000 ₽ → ${example} ฿</div>
            </div>
        </div>`;
    })
    .join("");

  return `<div class="updated">Обновлено: ${updatedAt ? formatDateTime(updatedAt) : ""}</div>${cards}`;
}

const CLIENT_SCRIPT = `
const root = document.getElementById('root');
const es = new EventSource('/events');
es.addEventListener('snapshot', (e) => { root.innerHTML = JSON.parse(e.data); });
`;

export function renderIndex(rates: Rate[], updatedAt: Date | null): string {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Курсы RUB → THB</title>
    <style>${STYLES}</style>
</head>
<body>
    <div class="container">
        <h1>💱 Курсы RUB → THB</h1>
        <div id="root">${renderBody(rates, updatedAt)}</div>
    </div>
    <script>${CLIENT_SCRIPT}</script>
</body>
</html>`;
}
