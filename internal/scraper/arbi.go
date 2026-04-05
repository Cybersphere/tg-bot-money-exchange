package scraper

import (
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strconv"
	"time"
)

type Arbi struct {
	client *http.Client
}

func NewArbi() *Arbi {
	return &Arbi{client: newHTTPClient()}
}

func (a *Arbi) Name() string { return "Arbi Exchange" }

func (a *Arbi) FetchRate() (Rate, error) {
	resp, err := a.client.Get("https://arbi.exchange/")
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return Rate{}, fmt.Errorf("read body: %w", err)
	}

	// "exchange_rate": 2.6929..., "first_currency": "RUB", ... "pair": "RUBTHB"
	re := regexp.MustCompile(`"exchange_rate":\s*([\d.]+)[^}]*"pair":\s*"RUBTHB"`)
	match := re.FindSubmatch(body)
	if len(match) < 2 {
		return Rate{}, fmt.Errorf("курс RUBTHB не найден в HTML")
	}

	rubPerThb, err := strconv.ParseFloat(string(match[1]), 64)
	if err != nil {
		return Rate{}, fmt.Errorf("parse float: %w", err)
	}

	if rubPerThb == 0 {
		return Rate{}, fmt.Errorf("курс равен 0")
	}

	// exchange_rate = RUB за 1 THB → нам нужно THB за 1 RUB
	thbPerRub := 1.0 / rubPerThb

	return Rate{
		Source: a.Name(),
		URL:    "https://arbi.exchange/",
		Rate:   thbPerRub,
		Time:   time.Now(),
	}, nil
}
