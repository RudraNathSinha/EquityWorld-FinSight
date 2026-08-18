# FinSight — Global Equity Intelligence

Full-stack investor platform for exploring global stock exchanges, sectors and live company data.

## Stack
- Frontend: HTML + Tailwind CSS + vanilla JS + Chart.js (responsive left sidebar)
- Backend: Python FastAPI + SQLite + yfinance
- Data: ~75k unique listings from original JSON universe (under data/raw/)

## Features
1. Dashboard — KPIs, country & sector visualizations, largest exchanges
2. Exchanges → click → Country overview (all exchanges of that country, selected highlighted with Click here) → Stocks list
3. Stock popup — live quote, market cap, 1Y change, dividend, description + price chart + In-depth Analysis
4. In-depth Analysis page — tabs: Overview, Price Chart, Income Statement, Balance Sheet, Cash Flow, Ratios & KPIs, Dividends, Other Listings

Live data via yfinance (exchange-specific suffixes). Missing data shown as —.

## Run
```bash
cd stock-insight
pip install -r requirements.txt
./run.sh
```
Open http://localhost:8000

In VS Code: open the stock-insight folder and run the same commands in the integrated terminal. Always use the browser URL (FastAPI serves the frontend).

## Layout
stock-insight/
  backend/main.py
  frontend/index.html + js/app.js
  data/stocks.db + raw/exchanges/ + raw/assigned/
  requirements.txt, run.sh, README.md
