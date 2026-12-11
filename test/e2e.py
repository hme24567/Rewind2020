# End-to-end test of every major feature against the mock data.
# Usage: python3 test/e2e.py [base_url] [shots_dir]
import sys, os, re, json
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8080/'
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/tmp/shots'
os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH') or None
results = []

def check(name, fn):
    try:
        fn(); results.append((name, True, '')); print('PASS', name)
    except Exception as e:
        results.append((name, False, str(e)[:300])); print('FAIL', name, '-', str(e)[:300])

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1366, 'height': 900}, bypass_csp=True)
    page = ctx.new_page()
    errors = []
    page.on('console', lambda m: m.type == 'error' and errors.append(m.text + ' @ ' + str(m.location.get('url'))))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE)
    page.wait_for_selector('.game-card')

    def home():
        expect(page.locator('h1.page-title')).to_have_text('Home')
        expect(page.locator('.fan-banner')).to_contain_text('Unofficial fan project')
        assert page.locator('[data-row="classics"] .game-card').count() > 5
        page.screenshot(path=f'{SHOTS}/01-home-light.png')
    check('home renders with rows and fan notice', home)

    def thumbs_load():
        page.wait_for_function("document.querySelectorAll('.game-card-thumb img.loaded').length > 5")
    check('real thumbnails load', thumbs_load)

    def games_page():
        page.click('.nav-links a[data-nav=games]')
        page.wait_for_selector('[data-row=visits] .game-card')
        assert page.locator('[data-row=toprated]').count() == 1
        page.screenshot(path=f'{SHOTS}/02-games.png')
        page.click('[data-row=visits] .see-all'); page.wait_for_selector('.game-grid .game-card')
        assert 'Most Visited' in page.locator('h1').inner_text()
    check('games page sorts + see all', games_page)

    def time_machine():
        page.goto(BASE + '#/discover?sort=new'); page.wait_for_selector('#dgrid .game-card')
        page.select_option('#yearSelect', '2016'); page.wait_for_timeout(400)
        n16 = int(re.sub(r'\D', '', page.locator('#dcount').inner_text().split(' ')[0]))
        years = page.evaluate("[...document.querySelectorAll('#dgrid .game-card')].map(c => new Date((window.__g = c.dataset.u, 0)).getFullYear())")
        # verify via catalog: every shown game created <= 2016
        ok = page.evaluate("""async () => { const c = await (await fetch('api/catalog')).json(); const m = new Map(c.games.map(g=>[g.u,g]));
            return [...document.querySelectorAll('#dgrid .game-card')].every(el => new Date(m.get(+el.dataset.u).cr).getUTCFullYear() <= 2016) }""")
        assert ok, 'game newer than 2016 shown'
        assert page.evaluate("document.documentElement.classList.contains('era-blue')"), 'blue era header missing'
        page.screenshot(path=f'{SHOTS}/03-discover-2016.png')
        page.select_option('#yearSelect', '2022'); page.wait_for_timeout(400)
        n22 = int(re.sub(r'\D', '', page.locator('#dcount').inner_text().split(' ')[0]))
        assert n22 > n16, (n16, n22)
        page.select_option('#yearSelect', '2020'); page.wait_for_timeout(300)
    check('time machine filters by creation year + era look', time_machine)

    def search():
        page.fill('#searchInput', 'tower of hell')
        page.wait_for_selector('#searchDrop.open li')
        page.screenshot(path=f'{SHOTS}/04-search-dropdown.png')
        page.keyboard.press('ArrowDown'); page.keyboard.press('Enter')
        page.wait_for_selector('h1.game-title')
        assert 'Tower of Hell' in page.locator('h1.game-title').inner_text()
    check('header search dropdown + keyboard', search)

    def game_page():
        play = page.locator('.btn-play')
        href = play.get_attribute('href')
        assert re.match(r'^https://www\.roblox\.com/games/start\?placeId=\d+$', href), href
        assert page.locator('a:has-text("View on Roblox.com")').get_attribute('href').startswith('https://www.roblox.com/games/')
        expect(page.locator('.stats')).to_contain_text('Created')
        page.wait_for_function("document.querySelector('.carousel img.show').naturalWidth > 0")
        page.screenshot(path=f'{SHOTS}/05-game-page.png')
        page.click('.tabs button[data-t=similar]'); assert page.locator('[data-tab=similar]').is_visible()
    check('game page: official play link, stats, carousel', game_page)

    def favorites():
        page.click('[data-fav-big]'); page.wait_for_timeout(200)
        page.goto(BASE + '#/games'); page.wait_for_selector('[data-row=visits] .game-card')
        page.locator('[data-row=visits] .game-card').nth(1).hover()
        page.locator('[data-row=visits] .card-star').nth(1).click()
        page.reload(); page.wait_for_selector('.game-card')
        page.goto(BASE + '#/favorites'); page.wait_for_selector('.game-grid .game-card')
        assert page.locator('.game-grid .game-card').count() == 2, page.locator('.game-grid .game-card').count()
    check('favorites persist across reload', favorites)

    def filters():
        page.goto(BASE + '#/discover?q=robux'); page.wait_for_selector('#dcount')
        page.wait_for_timeout(300)
        on = page.locator('#dcount').inner_text()
        page.click('label.chip:has-text("Hide clickbait")'); page.wait_for_timeout(300)
        off = page.locator('#dcount').inner_text()
        assert on.startswith('0') and not off.startswith('0'), (on, off)
        page.click('label.chip:has-text("Hide clickbait")'); page.wait_for_timeout(200)
        page.goto(BASE + '#/discover?q=simulator'); page.wait_for_timeout(300)
        a = int(re.sub(r'\D', '', page.locator('#dcount').inner_text().split(' ')[0]))
        page.click('label.chip:has-text("Hide simulators")'); page.wait_for_timeout(300)
        bb = int(re.sub(r'\D', '', page.locator('#dcount').inner_text().split(' ')[0]))
        assert bb < a, (a, bb)
        page.click('label.chip:has-text("Hide simulators")')
    check('content filters (clickbait, simulators)', filters)

    def hide():
        page.goto(BASE + '#/discover'); page.wait_for_selector('#dgrid .game-card')
        first = page.locator('#dgrid .game-card').first.get_attribute('data-u')
        page.goto(BASE + f'#/game/{first}'); page.wait_for_selector('#gHide'); page.click('#gHide')
        page.goto(BASE + '#/discover'); page.wait_for_selector('#dgrid .game-card')
        assert page.locator(f'#dgrid .game-card[data-u="{first}"]').count() == 0
        page.goto(BASE + '#/hidden'); page.click(f'[data-unhide="{first}"]'); page.wait_for_timeout(200)
        assert page.locator('[data-unhide]').count() == 0
    check('manual hide / unhide', hide)

    shared_url = {}
    def playlists():
        page.goto(BASE + '#/favorites'); page.wait_for_selector('#favPl'); page.click('#favPl')
        page.fill('#npName', 'Cousins Night'); page.click('.modal footer .btn-primary')
        page.goto(BASE + '#/playlists'); page.click('a.name:has-text("Cousins Night")')
        page.wait_for_selector('.list-row')
        assert page.locator('.list-row').count() == 2
        page.locator('[data-mv$=":1"]').first.click(); page.wait_for_timeout(150)
        ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        page.click('#plShare'); page.wait_for_timeout(300)
        url = page.evaluate('navigator.clipboard.readText()')
        assert '#/shared?' in url, url
        shared_url['u'] = url
        page.screenshot(path=f'{SHOTS}/06-playlist.png')
    check('playlists: create, reorder, share link', playlists)

    def nostalgia():
        page.goto(BASE + '#/nostalgia'); page.wait_for_selector('#roll')
        page.click('#roll'); page.wait_for_selector('#rollOut .btn-cta', timeout=5000)
        assert page.locator('#rollOut .btn-cta').get_attribute('href').startswith('https://www.roblox.com/games/start')
        assert page.locator('[data-row=forgotten]').count() == 1
        page.screenshot(path=f'{SHOTS}/07-nostalgia.png')
        page.goto(BASE + '#/night'); page.wait_for_selector('#deck .choice')
        assert page.locator('#deck .choice').count() == 3
        page.click('[data-cat=survival]'); page.wait_for_timeout(300)
        page.click('#redeal'); page.wait_for_timeout(500)
        page.screenshot(path=f'{SHOTS}/08-night.png')
    check('nostalgia roller + Nostalgia Night deck', nostalgia)

    def dark():
        page.goto(BASE + '#/home'); page.click('#themeBtn')
        assert page.evaluate("document.documentElement.classList.contains('dark')")
        page.wait_for_timeout(300); page.screenshot(path=f'{SHOTS}/09-home-dark.png')
        page.reload(); page.wait_for_selector('.game-card')
        assert page.evaluate("document.documentElement.classList.contains('dark')")
        page.goto(BASE + '#/games'); page.wait_for_selector('.game-card'); page.screenshot(path=f'{SHOTS}/10-games-dark.png')
        page.click('#themeBtn')
    check('dark theme toggles and persists', dark)

    def rooms():
        page.goto(BASE + '#/settings'); page.fill('#nick', 'Sam'); page.press('#nick', 'Tab')
        page.goto(BASE + '#/rooms'); page.fill('#rName', 'Cousins Game Night'); page.click('#mkRoom')
        page.wait_for_selector('.room-code')
        code = page.locator('.room-code').inner_text().strip()
        # second cousin, separate browser profile (another house)
        ctx2 = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, bypass_csp=True)
        p2 = ctx2.new_page()
        p2.goto(BASE + f'#/room/{code}'); p2.wait_for_selector('#nk'); p2.fill('#nk', 'Alex'); p2.click('.modal .btn-primary')
        p2.wait_for_selector('.room-code')
        page.wait_for_function("document.querySelector('#members').textContent.includes('Alex')", timeout=8000)
        page.fill('#rSearch', 'test'); page.wait_for_selector('[data-addq]')
        page.locator('[data-addq]').nth(0).click(); page.wait_for_timeout(150); page.locator('[data-addq]').nth(1).click()
        p2.wait_for_function("document.querySelectorAll('[data-vote]').length === 2", timeout=8000)
        p2.locator('[data-vote]').nth(1).click(); page.wait_for_timeout(200)
        page.wait_for_function("[...document.querySelectorAll('[data-vote]')].some(b => b.textContent.trim() === '1')", timeout=8000)
        page.click('#rTop'); page.wait_for_selector('#pick .btn-play')
        p2.wait_for_selector('#pick .btn-play', timeout=8000)
        assert page.locator('#pick h3').inner_text() == p2.locator('#pick h3').inner_text()
        assert p2.locator('#pick .btn-play').get_attribute('href').startswith('https://www.roblox.com/games/start')
        page.click('#rClassic'); page.wait_for_timeout(400)
        page.screenshot(path=f'{SHOTS}/11-room-desktop.png')
        p2.wait_for_timeout(2800); p2.screenshot(path=f'{SHOTS}/12-room-phone.png', full_page=True)
        # shared playlist opens on the cousin's device
        p2.goto(shared_url['u']); p2.wait_for_selector('#shSave'); assert p2.locator('.game-card').count() == 2
        p2.click('#shRoom'); p2.wait_for_timeout(400)
        page.wait_for_function("document.querySelectorAll('[data-vote]').length >= 3", timeout=8000)
        ctx2.close()
    check('game-night room: two devices, add, vote, lock pick, random', rooms)

    def bad_room():
        page.goto(BASE + '#/room/ZZZZZ'); page.wait_for_selector('.empty')
        expect(page.locator('.empty')).to_contain_text('Room not found')
    check('unknown room code shows a clear error', bad_room)

    def pwa():
        m = page.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
        assert m['display'] == 'standalone' and len(m['icons']) >= 2
        reg = page.evaluate("navigator.serviceWorker.getRegistration().then(r => !!r)")
        assert reg, 'service worker not registered'
    check('PWA manifest + service worker', pwa)

    def mobile():
        m = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        mp = m.new_page(); mp.goto(BASE); mp.wait_for_selector('.game-card')
        assert mp.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), 'horizontal overflow on phone'
        mp.screenshot(path=f'{SHOTS}/13-phone-home.png')
        mp.click('#menuBtn'); mp.wait_for_timeout(300); mp.screenshot(path=f'{SHOTS}/14-phone-menu.png')
        mp.click('.left-nav a[data-nav=discover]'); mp.wait_for_selector('#dgrid .game-card')
        mp.locator('#dgrid .game-card').first.tap(); mp.wait_for_selector('.btn-play')
        mp.screenshot(path=f'{SHOTS}/15-phone-game.png', full_page=False)
        t = b.new_context(viewport={'width': 820, 'height': 1180}, has_touch=True)
        tp = t.new_page(); tp.goto(BASE + '#/games'); tp.wait_for_selector('.game-card')
        assert tp.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1")
        tp.screenshot(path=f'{SHOTS}/16-ipad-games.png')
        m.close(); t.close()
    check('phone + tablet layouts', mobile)

    def no_errors():
        real = [e for e in errors if 'ZZZZZ' not in e]  # the bad-room test 404s on purpose
        assert not real, real[:5]
    check('no console errors', no_errors)
    b.close()

ok = sum(1 for r in results if r[1])
print(f'\n{ok}/{len(results)} passed')
json.dump(results, open(f'{SHOTS}/results.json', 'w'), indent=1)
sys.exit(0 if ok == len(results) else 1)
