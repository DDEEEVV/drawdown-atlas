# Drawdown Atlas

[Explore the dashboard](https://ddeeevv.github.io/drawdown-atlas/) · [Download indexed closes](snapshot.json) · [Calculation tests](metrics.test.js)

A year-end return tells you where you landed. What was the steepest loss along the way, and did the asset ever get back to that high?

![Drawdown Atlas showing Bitcoin's daily drawdown from its running high](preview.png)

## A finding from the first snapshot

Across the 365 daily intervals ending December 28, 2026 UTC, BTC fell **44.3%** from the baseline close. Its deepest peak-to-trough decline was **55.6%**, from January 14 to December 5. The gap matters because a return measured between two dates misses the path between them.

| Coinbase USD market | Period return | Maximum drawdown | Daily closes below peak |
| --- | ---: | ---: | ---: |
| BTC | −44.3% | −55.6% | 357 |
| ETH | −46.7% | −60.4% | 356 |
| SOL | −52.0% | −63.1% | 357 |
| XRP | −58.6% | −68.8% | 359 |

The screenshot and figures describe the first release. The interactive view follows the latest validated snapshot.

## Reproduce the comparison

1. Select a market and a 30, 90, 180 or 365 day window. Each window resets the running high.
2. Move over the curve or focus the chart and use the arrow keys. The initial marker selects the deepest trough.
3. Compare return, worst decline, underwater days and distance below the current window high in the table.

## Definitions and data quality

[Coinbase Exchange candles](https://docs.cdp.coinbase.com/api-reference/exchange-api/rest-api/products/get-product-candles) → Python validation → indexed JSON → browser calculations.

The collector requests daily USD candles in chunks of at most 199 days. It trims out-of-window buckets, rejects duplicates, validates closes against candle ranges and checks every UTC date. Each series is rebased to 100 on the baseline date. Six decimal places preserve relative movements while keeping the snapshot small.

For close *C* and running maximum *H*, drawdown is *C / H − 1*. A single scan keeps the most recent high and the first deepest trough. Recovery counts calendar days from that trough to the first close at or above its previous high. An open recovery has no observed end. The window excludes earlier peaks, intraday moves, trading costs and execution assumptions.

## Run locally

Python 3.10+, curl and a browser. Node 20+ runs the JavaScript tests. No API keys or package installation required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000). The included snapshot works offline. To rebuild and verify it, run the following from the repository root.

```sh
python3 update.py --end 2026-12-28
python3 -m unittest
node --test metrics.test.js
```

Omit `--end` for the latest completed UTC day. Historical API revisions may change a rebuild. The first Git commit preserves the original observations.

## Operations

GitHub Actions runs the tests on code changes and schedules a daily refresh at 07:42 UTC. Each snapshot covers 365 intervals and one baseline observation. The updater replaces the file only after validation. Failed refreshes leave the previous dashboard available with its displayed dates. The Pages workflow publishes only the static dashboard files and validated snapshot.
