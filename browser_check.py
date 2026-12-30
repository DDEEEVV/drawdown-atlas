import sys,os
from playwright.sync_api import sync_playwright
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME_BIN'))
 p=b.new_page(viewport={'width':1340,'height':1140})
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:print(m.text[:200]) if m.type=='error' else None)
 p.goto(sys.argv[1])
 p.wait_for_selector('#event h3')
 print(p.inner_text('#stats'),p.inner_text('#rewards'))
 assert p.locator('#rows tr').count()==8
 p.click('#order button:last-child')
 p.locator('#episodes button').first.click()
 assert p.is_visible('#episodeDetail svg')
 with p.expect_download() as download:p.click('#episodeCSV')
 assert 'remaining_gain_fraction' in download.value.path().read_text()
 for i in range(4):
  p.locator('#rewards button[data-date]').nth(i).click()
  assert '365 daily intervals' in p.inner_text('#stats')
  assert p.inner_text('#title').startswith('BTC')
 p.click('#period button:last-child')
 for btn in p.locator('#assets button').all():
  btn.click()
  assert 'NaN' not in p.inner_text('#stats')
 assert p.locator('#rewards .record a').count()==8
 for event in p.locator('#rail button').all():
  event.click()
  assert p.locator('.evidence .record a').count()
  assert p.evaluate("""[...document.querySelectorAll('a[href^="https:"]')].every(a=>a.target==='_blank'&&a.relList.contains('noopener'))""")
  assert p.evaluate("""[...document.querySelectorAll('.record')].every(r=>r.querySelector('code').textContent===r.querySelector('button').dataset.copy)""")
 p.context.grant_permissions(['clipboard-read','clipboard-write'],origin=p.evaluate('location.origin'))
 p.locator('.evidence button').first.click()
 assert p.evaluate('navigator.clipboard.readText()')==p.locator('.evidence code').first.inner_text()
 p.context.route('https://mempool.space/**',lambda r:r.fulfill(body='Explorer'))
 pos=p.evaluate('scrollY')
 with p.expect_popup() as popup:
  p.locator('.evidence a').first.click()
 popup.value.wait_for_url('https://mempool.space/block/**')
 popup.value.close()
 assert p.inner_text('#event h3')=='Bitcoin genesis' and p.evaluate('scrollY')==pos
 p.click('#kind button:last-child')
 assert p.locator('#rail button').count()==2
 p.click('#rail button:last-child')
 p.click('#explore')
 assert 'ETH' in p.inner_text('#title')
 p.set_viewport_size({'width':390,'height':840})
 p.wait_for_timeout(150)
 p.click('#assets button:first-child')
 assert p.evaluate('document.body.scrollWidth<=innerWidth')
 assert not errors,errors
 print('Checks passed')
 b.close()
