package formatter

import (
	"fmt"
	"sort"
	"strings"
	"time"

	"github.com/evizukaev/vibe/internal/scraper"
)

func FormatRates(rates []scraper.Rate) string {
	if len(rates) == 0 {
		return "Не удалось получить курсы ни с одного обменника."
	}

	sort.Slice(rates, func(i, j int) bool {
		return rates[i].Rate > rates[j].Rate
	})

	var b strings.Builder
	now := time.Now().Format("02.01.2006 15:04")
	b.WriteString(fmt.Sprintf("<b>💱 Курсы RUB → THB</b>\n📅 %s\n\n", now))

	const exampleAmount = 100000.0

	medals := []string{"🥇", "🥈", "🥉"}

	for i, r := range rates {
		medal := "  "
		if i < len(medals) {
			medal = medals[i]
		}
		thb := r.Rate * exampleAmount
		b.WriteString(fmt.Sprintf("%s <a href=\"%s\">%s</a>\n", medal, r.URL, r.Source))
		b.WriteString(fmt.Sprintf("      <b>%.3f</b> THB/₽  ·  <b>%.0f ฿</b> за 100 000 ₽\n\n", r.Rate, thb))
	}

	b.WriteString("⚠️ <i>Курсы носят информационный характер. Актуальный курс уточняйте напрямую у обменника перед обменом.</i>")
	return b.String()
}
