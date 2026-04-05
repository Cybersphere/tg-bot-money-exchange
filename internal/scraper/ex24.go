package scraper

import (
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strconv"
	"time"
)

type Ex24 struct {
	client *http.Client
}

func NewEx24() *Ex24 {
	return &Ex24{client: newHTTPClient()}
}

func (e *Ex24) Name() string { return "EX24" }

func (e *Ex24) FetchRate() (Rate, error) {
	resp, err := e.client.Get("https://ex24.pro/")
	if err != nil {
		return Rate{}, fmt.Errorf("http get: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return Rate{}, fmt.Errorf("read body: %w", err)
	}

	// JSON в RSC payload: "rate":2.803,"from":"RUB","to":"THB","fromType":"по СБП"
	// Обратные слеши в HTML: \"rate\":2.803,\"from\":\"RUB\",\"to\":\"THB\"
	re := regexp.MustCompile(`\\?"rate\\?":\s*([\d.]+),\s*\\?"from\\?":\s*\\?"RUB\\?"`)
	match := re.FindSubmatch(body)
	if len(match) < 2 {
		return Rate{}, fmt.Errorf("курс RUB не найден в HTML")
	}

	rubPerThb, err := strconv.ParseFloat(string(match[1]), 64)
	if err != nil {
		return Rate{}, fmt.Errorf("parse float: %w", err)
	}

	if rubPerThb == 0 {
		return Rate{}, fmt.Errorf("курс равен 0")
	}

	// rate = RUB за 1 THB, нам нужно THB за 1 RUB
	thbPerRub := 1.0 / rubPerThb

	return Rate{
		Source: e.Name(),
		URL:    "https://ex24.pro/",
		Rate:   thbPerRub,
		Time:   time.Now(),
	}, nil
}
