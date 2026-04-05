package scraper

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type MoneyShop struct {
	client *http.Client
}

func NewMoneyShop() *MoneyShop {
	return &MoneyShop{client: newHTTPClient()}
}

func (m *MoneyShop) Name() string { return "Money Shop Phuket" }

func (m *MoneyShop) FetchRate() (Rate, error) {
	url := fmt.Sprintf("https://moneyshopphuket.online/proxy.php?t=%d", time.Now().UnixMilli())
	resp, err := m.client.Get(url)
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	var data struct {
		Result map[string]struct {
			Rate float64 `json:"rate"`
		} `json:"result"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&data); err != nil {
		return Rate{}, fmt.Errorf("decode json: %w", err)
	}

	pair, ok := data.Result["RUB_THBc"]
	if !ok || pair.Rate == 0 {
		return Rate{}, fmt.Errorf("пара RUB_THBc не найдена")
	}

	return Rate{
		Source: m.Name(),
		URL:    "https://moneyshopphuket.com/",
		Rate:   pair.Rate,
		Time:   time.Now(),
	}, nil
}
