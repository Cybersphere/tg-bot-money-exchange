package poster

import (
	"fmt"
	"net/http"
	"net/url"
	"time"
)

type Poster struct {
	token     string
	channelID string
	client    *http.Client
}

func New(token, channelID string) *Poster {
	return &Poster{
		token:     token,
		channelID: channelID,
		client:    &http.Client{Timeout: 10 * time.Second},
	}
}

func (p *Poster) Send(text string) error {
	endpoint := fmt.Sprintf("https://api.telegram.org/bot%s/sendMessage", p.token)

	resp, err := p.client.PostForm(endpoint, url.Values{
		"chat_id":                  {p.channelID},
		"text":                     {text},
		"parse_mode":               {"HTML"},
		"disable_web_page_preview": {"true"},
	})
	if err != nil {
		return fmt.Errorf("send message: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("telegram API вернул %d", resp.StatusCode)
	}
	return nil
}
