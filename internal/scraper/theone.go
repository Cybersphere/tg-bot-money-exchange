package scraper

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type TheOne struct {
	client *http.Client
}

func NewTheOne() *TheOne {
	return &TheOne{client: newHTTPClient()}
}

func (t *TheOne) Name() string { return "The One Exchange" }

func (t *TheOne) FetchRate() (Rate, error) {
	payload := []byte(`{"amount":100000,"currencyNumber":1,"slug":"rub-thb"}`)
	resp, err := t.client.Post(
		"https://api.the-one.exchange/api/exchanger/auto-calculator-rate-site",
		"application/json",
		bytes.NewReader(payload),
	)
	if err != nil {
		return Rate{}, fmt.Errorf("http post: %w", err)
	}
	defer resp.Body.Close()

	var data struct {
		Success bool `json:"success"`
		Data    struct {
			ResultRate float64 `json:"resultRate"`
		} `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return Rate{}, fmt.Errorf("decode json: %w", err)
	}

	if !data.Success || data.Data.ResultRate == 0 {
		return Rate{}, fmt.Errorf("API вернул ошибку или курс 0")
	}

	// resultRate = RUB за 1 THB → нам нужно THB за 1 RUB
	thbPerRub := 1.0 / data.Data.ResultRate

	return Rate{
		Source: t.Name(),
		URL:    "https://the-one.exchange/",
		Rate:   thbPerRub,
		Time:   time.Now(),
	}, nil
}
