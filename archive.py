"""Rebuild the fixed launch-era archive used before the rolling Coinbase feed."""
import csv
import json
import subprocess
from datetime import date, timedelta
from pathlib import Path
from update import fetch, day

END = date(2025, 12, 28)
ROOT = Path(__file__).resolve().parent


def download(url):
    return subprocess.check_output(['curl','-q','-fsSL','--retry','3','-A','Mozilla/5.0',url],text=True)


def prehistory(name):
    if name in ('BTC','ETH','XRP','UNI'):
        raw = download(f'https://raw.githubusercontent.com/coinmetrics/data/master/csv/{name.lower()}.csv')
        return {date.fromisoformat(r['time']):float(r['PriceUSD']) for r in csv.DictReader(raw.splitlines())
                if r['PriceUSD'] and float(r['PriceUSD'])>0 and r['time']<=str(END)}
    if name == 'SOL':
        raw = download('https://query1.finance.yahoo.com/v8/finance/chart/SOL-USD?period1=1577836800&period2=1625097600&interval=1d')
        series = json.loads(raw)['chart']['result'][0]
        return {day(t):v for t,v in zip(series['timestamp'],series['indicators']['quote'][0]['close']) if v}
    return {}


def archive(name):
    early = prehistory(name)
    if name=='SOL':
        early.update(fetch(name, date(2021,7,1), END))
    if not early:
        early = fetch(name,date.fromisoformat({'SUI':'2023-05-03','ARB':'2023-03-23','MON':'2025-11-24'}[name]),END)
    start=min(early)
    missing=[str(start+timedelta(days=i)) for i in range((END-start).days+1) if start+timedelta(days=i) not in early]
    if missing:
        raise ValueError((name,missing[:10]))
    return dict(start=str(start),levels=[round(100*v/early[start],8) for _,v in sorted(early.items())])


if __name__=='__main__':
    from update import SERIES
    result={}
    for name in SERIES:
        result[name]=archive(name)
        print(name,result[name]['start'],len(result[name]['levels']),flush=True)
    (ROOT/'archive.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
