package scraper

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Bereza struct {
	client *http.Client
}

func NewBereza() *Bereza {
	return &Bereza{client: newHTTPClient()}
}

func (b *Bereza) Name() string { return "Bereza Exchange" }

func (b *Bereza) FetchRate() (Rate, error) {
	resp, err := b.client.Get("https://exchangerates-production.up.railway.app/api/convert?amount=100000&from_currency=RUB%20(SBP)&to_currency=THB")
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	var data struct {
		Rate float64 `json:"rate"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return Rate{}, fmt.Errorf("decode json: %w", err)
	}

	if data.Rate == 0 {
		return Rate{}, fmt.Errorf("курс равен 0")
	}

	return Rate{
		Source: b.Name(),
		URL:    "https://www.bereza-exchange.com/",
		Rate:   data.Rate,
		Time:   time.Now(),
	}, nil
}
