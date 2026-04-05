package scraper

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type MoneyStation struct {
	client *http.Client
}

func NewMoneyStation() *MoneyStation {
	return &MoneyStation{client: newHTTPClient()}
}

func (m *MoneyStation) Name() string { return "Money Station" }

func (m *MoneyStation) FetchRate() (Rate, error) {
	resp, err := m.client.Get("https://money-station.online/api/miniapp/rates")
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	var data struct {
		Rates []struct {
			PairCode  string  `json:"pairCode"`
			FinalRate float64 `json:"finalRate"`
		} `json:"rates"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return Rate{}, fmt.Errorf("decode json: %w", err)
	}

	for _, r := range data.Rates {
		if r.PairCode == "RUB-THB" {
			if r.FinalRate == 0 {
				return Rate{}, fmt.Errorf("курс равен 0")
			}
			return Rate{
				Source: m.Name(),
				URL:    "https://money-station.online/",
				Rate:   r.FinalRate,
				Time:   time.Now(),
			}, nil
		}
	}

	return Rate{}, fmt.Errorf("пара RUB-THB не найдена")
}
