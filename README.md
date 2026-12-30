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

The table describes the first release. The interactive view follows the latest validated snapshot.

## Reproduce the comparison

1. Select a market and a window from 30 days to the full available history. Each window resets the running high.
2. Move over the curve or focus the chart and use the arrow keys. The initial marker selects the deepest trough.
3. Compare return, worst decline, underwater days and distance below the current window high in the table.

## Explore market history

Choose **All** to start at each asset’s earliest available daily price. Launches and first price observations are separate events. A network can operate before reliable price data exists, so the risk table shows a start date per row. Use a common shorter period for like-for-like comparisons.

- **Bitcoin cycles** marks the four [subsidy halvings](https://bitcoin.org/en/halving) on the chart. Select one to see the following 365 days. Comparisons require prices for the full cycle. Four historical observations are too few for a forecast.
- **Growth** shows the value of one unit of initial capital on a logarithmic scale. **Drawdown** measures declines relative to the highest close in the selected period.
- **Launches & innovations** links each event to its sources. The first 90 days of BTC and [DeFiLlama global TVL](https://defillama.com/data-definitions) give context. TVL moves with asset prices as well as deposits, withdrawals and tracking changes. These event windows do not identify causal effects.

## Historical sources and attribution

The [archive](archive.json) ends on December 28, 2025. Its index starts at 100 for each asset. The recent file shares that boundary. The browser appends subsequent Coinbase daily percentage changes once, preserving continuity. Changing providers can introduce measurement differences.

| Series | Earliest price in the study | Historical source |
| --- | --- | --- |
| BTC | 2010-07-18 | Coin Metrics |
| XRP | 2014-08-15 | Coin Metrics |
| ETH | 2015-08-08 | Coin Metrics |
| SOL | 2020-04-10 | [Yahoo Finance](https://finance.yahoo.com/quote/SOL-USD/history/) through June 2021, then Coinbase |
| UNI | 2020-09-18 | Coin Metrics |
| ARB | 2023-03-23 | Coinbase |
| SUI | 2023-05-18 | Coinbase |
| MON | 2025-11-24 | Coinbase |

Coin Metrics, Inc. [Community data](https://github.com/coinmetrics/data), adapted from PriceUSD into indexed series, is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). This is a noncommercial educational project. Provider terms apply to the respective data. Use `python3 archive.py` only when rebuilding historical inputs.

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

GitHub Actions runs the tests on code changes and schedules a daily refresh at 07:42 UTC. The snapshot includes daily observations from the archive boundary through the most recent completed UTC day. The updater replaces the file only after validation. Failed refreshes leave the previous dashboard available with its displayed dates. The Pages workflow publishes only the static dashboard files and validated snapshot.

## Recovery explorer

Select a peak date to isolate the path to recovery. Each episode begins at the last equal high before a decline. Its first subsequent close at or above that level ends the episode. An open episode is measured through the selected window’s final day. The gain required to recover equals the peak divided by the final close minus one. A 50% loss requires a 100% rebound. The CSV includes every episode for the selected market and period.

### Reading on-chain evidence

The timeline separates event dates from creation records. Select a milestone to inspect its identifiers. Every external source opens in another tab. Copy uses the full identifier even where a halving card shortens its display.

- Bitcoin block identifiers and reward transactions come from the [mempool API](https://mempool.space/docs/api/rest) by height and transaction index zero.
- Ethereum, Base, Arbitrum One and Monad blocks can be checked with eth_getBlockByNumber on their respective mainnets. Compare the hash field at the displayed height. For UNI and the original Uniswap factory, compare the deployment receipt's contractAddress. ARB uses a proxy created through another contract. Its deployment appears in [Sourcify](https://sourcify.dev/server/v2/contract/42161/0x912ce59144191c1204e64559fe8253a0e49e6548?fields=deployment).
- Solana getGenesisHash identifies the cluster. getBlock at slot zero returns a distinct blockhash. Sui mainnet GraphQL exposes checkpoint zero and its transaction digest. XRPL ledger history begins at the earliest preserved ledger, 32,570.
- A public address does not prove real-world ownership. Some explorers omit genesis records. A network opening, token launch and contract creation can occur on different days.
