package scraper

import (
	"fmt"
	"net/http"
	"time"
)

type Rate struct {
	Source string
	URL    string
	Rate   float64
	Time   time.Time
}

type Scraper interface {
	Name() string
	FetchRate() (Rate, error)
}

func newHTTPClient() *http.Client {
	return &http.Client{Timeout: 15 * time.Second}
}

func FetchAll(scrapers []Scraper) []Rate {
	var rates []Rate
	for _, s := range scrapers {
		rate, err := s.FetchRate()
		if err != nil {
			fmt.Printf("[%s] ошибка: %v\n", s.Name(), err)
			continue
		}
		rates = append(rates, rate)
	}
	return rates
}
