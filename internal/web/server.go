package web

import (
	"fmt"
	"html/template"
	"net/http"
	"sync"
	"time"

	"github.com/evizukaev/vibe/internal/scraper"
)

type Server struct {
	mu        sync.RWMutex
	rates     []scraper.Rate
	updatedAt time.Time
	tmpl      *template.Template
}

func New() *Server {
	s := &Server{}
	funcs := template.FuncMap{
		"mul": func(a float64, b float64) float64 { return a * b },
	}
	s.tmpl = template.Must(template.New("index").Funcs(funcs).Parse(indexHTML))
	return s
}

func (s *Server) UpdateRates(rates []scraper.Rate) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.rates = rates
	s.updatedAt = time.Now()
}

func (s *Server) Start(addr string) error {
	http.HandleFunc("/", s.handleIndex)
	fmt.Printf("Веб-сервер запущен на %s\n", addr)
	return http.ListenAndServe(addr, nil)
}

func (s *Server) handleIndex(w http.ResponseWriter, r *http.Request) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	data := pageData{
		Rates:     s.rates,
		UpdatedAt: s.updatedAt.Format("02.01.2006 15:04"),
		HasRates:  len(s.rates) > 0,
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	s.tmpl.Execute(w, data)
}

type pageData struct {
	Rates     []scraper.Rate
	UpdatedAt string
	HasRates  bool
}

const indexHTML = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Курсы RUB → THB</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #0f1923;
            color: #e0e0e0;
            min-height: 100vh;
            display: flex;
            justify-content: center;
            padding: 40px 16px;
        }
        .container { max-width: 480px; width: 100%; }
        h1 {
            font-size: 1.5rem;
            margin-bottom: 8px;
        }
        .updated {
            color: #888;
            font-size: 0.85rem;
            margin-bottom: 24px;
        }
        .card {
            background: #1a2732;
            border-radius: 12px;
            padding: 16px 20px;
            margin-bottom: 12px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .card.best {
            border: 1px solid #4caf50;
        }
        .name {
            font-size: 1rem;
            font-weight: 500;
        }
        .badge {
            font-size: 0.7rem;
            color: #4caf50;
            margin-left: 8px;
        }
        .rate {
            font-size: 1.3rem;
            font-weight: 700;
            font-variant-numeric: tabular-nums;
        }
        .unit {
            font-size: 0.8rem;
            color: #888;
            margin-left: 4px;
        }
        .example {
            font-size: 0.85rem;
            color: #aaa;
            margin-top: 2px;
        }
        .empty {
            text-align: center;
            color: #666;
            margin-top: 60px;
        }
        a { color: #888; text-decoration: none; font-size: 0.8rem; }
        a:hover { color: #aaa; }
    </style>
</head>
<body>
    <div class="container">
        <h1>💱 Курсы RUB → THB</h1>
        {{if .HasRates}}
        <div class="updated">Обновлено: {{.UpdatedAt}}</div>
        {{range $i, $r := .Rates}}
        <div class="card{{if eq $i 0}} best{{end}}">
            <div>
                <span class="name">{{$r.Source}}</span>
                {{if eq $i 0}}<span class="badge">лучший</span>{{end}}
                <br><a href="{{$r.URL}}" target="_blank">{{$r.URL}}</a>
            </div>
            <div style="text-align: right">
                <span class="rate">{{printf "%.3f" $r.Rate}}</span>
                <span class="unit">THB/₽</span>
                <div class="example">100 000 ₽ → {{printf "%.0f" (mul $r.Rate 100000)}} ฿</div>
            </div>
        </div>
        {{end}}
        {{else}}
        <div class="empty">Загрузка курсов...</div>
        {{end}}
    </div>
</body>
</html>`
