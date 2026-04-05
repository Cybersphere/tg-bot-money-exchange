package scraper

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
	"time"
)

type Grither struct {
	client *http.Client
}

func NewGrither() *Grither {
	return &Grither{client: newHTTPClient()}
}

func (g *Grither) Name() string { return "Grither Exchange" }

func (g *Grither) FetchRate() (Rate, error) {
	resp, err := g.client.Get("https://www.grither.exchange/api/rates/")
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	var envelope struct {
		Data string `json:"data"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&envelope); err != nil {
		return Rate{}, fmt.Errorf("decode envelope: %w", err)
	}

	decoded, err := base64.StdEncoding.DecodeString(envelope.Data)
	if err != nil {
		return Rate{}, fmt.Errorf("decode base64: %w", err)
	}

	var ratesData struct {
		Items []struct {
			Code string  `json:"code"`
			Base float64 `json:"base"`
		} `json:"items"`
	}
	if err := json.Unmarshal(decoded, &ratesData); err != nil {
		return Rate{}, fmt.Errorf("decode json: %w", err)
	}

	for _, item := range ratesData.Items {
		if item.Code == "RUB" {
			if item.Base == 0 {
				return Rate{}, fmt.Errorf("курс равен 0")
			}
			return Rate{
				Source: g.Name(),
				URL:    "https://www.grither.exchange/",
				Rate:   item.Base,
				Time:   time.Now(),
			}, nil
		}
	}

	return Rate{}, fmt.Errorf("RUB не найден в данных")
}
