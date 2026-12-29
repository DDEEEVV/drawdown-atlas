"""Build a deterministic, validated snapshot from public daily observations."""
import argparse
from datetime import datetime, timedelta, timezone, date
import json
from math import isfinite
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parent


def get(url):
    return json.loads(subprocess.check_output([
        "curl", "-q", "-fsSL", "--retry", "3", "--max-time", "35", url
    ]))


def day(timestamp):
    return datetime.fromtimestamp(int(timestamp), timezone.utc).date()


BASE = date(2025,12,28)


def build(end):
    if end <= BASE:
        raise ValueError("End must follow the archive boundary")
    dates = [BASE + timedelta(days=i) for i in range((end-BASE).days+1)]
    output = {}
    for name in SERIES:
        observations = fetch(name, dates[0], end)
        values = []
        for d in dates:
            value = observations.get(d)
            if value is None or not isfinite(value) or value <= 0:
                raise ValueError(f"Missing or invalid {name} observation for {d}")
            values.append(value)
        output[name] = transform(values)
    tvl = {}
    for chain in ["Global","Ethereum","Solana","Base","Arbitrum","Sui","Monad"]:
        path = "" if chain == "Global" else "/" + chain
        records = get("https://api.llama.fi/v2/historicalChainTvl" + path)
        observations = {day(r["date"]):r["tvl"] for r in records if r["tvl"] and r["tvl"]>0}
        tvl[chain] = {str(d):round(v) for d,v in observations.items() if d<=end}
        if not tvl[chain]:
            raise ValueError("Missing TVL for " + chain)
    return {"dates": list(map(str, dates)), "series": output, "tvl": tvl}


def main():
    today = datetime.now(timezone.utc).date()
    parser = argparse.ArgumentParser()
    parser.add_argument("--end", type=date.fromisoformat, default=today - timedelta(days=1))
    end = parser.parse_args().end
    if end >= today:
        parser.error("Choose a completed UTC day")
    data = build(end)
    dest = ROOT / "snapshot.json"
    temp = dest.with_suffix(".tmp")
    temp.write_text(json.dumps(data, separators=(',',':'), allow_nan=False) + "\n")
    temp.replace(dest)
    print("Updated through", end)


SERIES = ["BTC", "ETH", "SOL", "XRP", "UNI", "ARB", "SUI", "MON"]


def fetch(name, start, end):
    result = {}
    while start <= end:
        stop = min(start + timedelta(days=199), end + timedelta(days=1))
        url = (f"https://api.exchange.coinbase.com/products/{name}-USD/candles"
               f"?granularity=86400&start={start}T00:00:00Z&end={stop}T00:00:00Z")
        for stamp, low, high, opening, close, volume in get(url):
            d = day(stamp)
            if start <= d < stop:
                if d in result or not 0 < low <= close <= high:
                    raise ValueError(f"Invalid candle for {name} on {d}")
                result[d] = close
        start = stop
    return result


def transform(values):
    # Publish indexed levels, with an extra baseline for the first return.
    return [round(100 * v / values[0], 6) for v in values]


if __name__ == "__main__":
    main()
