"""Optional browser integration smoke test; requires pip install playwright and Chromium."""
from playwright.sync_api import sync_playwright

BASE='http://127.0.0.1:8765/'
routes=['index.html','health.html','revenue.html','expense-entry.html','spending-review.html','break-even.html','cash-runway.html','scenarios.html','supplier-fx.html']
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1440,'height':900})
 errors=[]
 page.on('pageerror',lambda error: errors.append(str(error)))
 page.route('https://open.er-api.com/**', lambda r:r.fulfill(status=200,content_type='application/json',body='{"result":"success","base_code":"USD","time_last_update_utc":"Tue, 08 Dec 2026 00:02:00 +0000","rates":{"EGP":48.9}}') if r.request.url.endswith('/USD') else r.fulfill(status=200,content_type='application/json',body='{"result":"success","base_code":"EUR","time_last_update_utc":"Tue, 08 Dec 2026 00:02:00 +0000","rates":{"EGP":52.5}}'))
 for route in routes:
  response=page.goto(BASE+route);page.wait_for_load_state('networkidle')
  assert response.status==200,(route,response.status)
  assert page.locator('main h1').is_visible(),route
  assert page.locator('.side-link').count()==9,route
  print('ROUTE OK',route)
 page.goto(BASE+'index.html');page.screenshot(path='/mnt/data/ProfitPulse_PD3_desktop_preview.png',full_page=True)
 page.goto(BASE+'revenue.html');page.locator('#rev-amount').fill('777');page.locator('#rev-ref').fill('TEST-01');page.get_by_role('button',name='Save revenue').click()
 assert 'Revenue saved successfully' in page.locator('#revenue-error').inner_text()
 assert 'TEST-01' in page.locator('#revenue-rows').inner_text()
 page.goto(BASE+'health.html');assert 'EGP 145,777' in page.locator('#health-metrics').inner_text()
 print('SHARED DATA OK')
 page.goto(BASE+'expense-entry.html');page.locator('#ex-description').fill('Sample integration expense');page.locator('#ex-amount').fill('1234')
 page.get_by_role('button',name='Save expense').click();assert 'Sample integration expense' in page.locator('#expense-recent').inner_text() or 'Expense saved successfully' in page.locator('#expense-error').inner_text()
 page.goto(BASE+'spending-review.html');assert 'Sample integration expense' in page.locator('#spend-rows').inner_text()
 page.once('dialog',lambda dialog:dialog.accept())
 page.locator('#spend-rows').locator('tr',has_text='Sample integration expense').get_by_role('button',name='Delete').click()
 assert 'Sample integration expense' not in page.locator('#spend-rows').inner_text()
 print('EXPENSE CRUD OK')
 page.goto(BASE+'break-even.html');assert '500 units' in page.locator('#be-results').inner_text()
 page.locator('#be-price').fill('50');page.get_by_role('button',name='Apply assumptions').click();assert 'selling price' in page.locator('#be-error').inner_text().lower()
 print('BREAK-EVEN VALIDATION OK')
 page.goto(BASE+'cash-runway.html');assert 'EGP 48,000' in page.locator('#cash-message').inner_text()
 page.goto(BASE+'scenarios.html');assert 'EGP -39,600' in page.locator('#scenario-metrics').inner_text()
 page.get_by_role('button',name='Reset scenario').click();assert 'EGP 48,000' in page.locator('#scenario-metrics').inner_text()
 print('FORECAST AND SCENARIOS OK')
 page.goto(BASE+'supplier-fx.html');page.wait_for_timeout(400);assert 'EGP 50,400' in page.locator('#fx-results').inner_text()
 page.locator('#fx-from').select_option('EUR');assert page.locator('#fx-convert').is_disabled();page.locator('#fx-update').click();page.wait_for_timeout(200);assert 'EGP 54,000' in page.locator('#fx-results').inner_text()
 page.screenshot(path='/mnt/data/ProfitPulse_PD3_FX_preview.png',full_page=True)
 print('FX API (MOCKED RESPONSE) OK')
 mobile=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 mobile.goto(BASE+'index.html');mobile.screenshot(path='/mnt/data/ProfitPulse_PD3_mobile_preview.png',full_page=True)
 assert mobile.locator('.mobile-menu').is_visible()
 mobile.locator('.mobile-menu').click();assert 'open' in mobile.locator('#sidebar').get_attribute('class')
 mobile.get_by_role('link',name='Financial health').click();assert mobile.url.endswith('health.html')
 print('MOBILE NAV OK')
 assert not errors,errors
 print('ALL BROWSER SMOKE TESTS PASS')
 browser.close()
