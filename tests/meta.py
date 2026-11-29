from playwright.sync_api import sync_playwright
import json
def ol(route, payload):
    route.fulfill(status=200, content_type="application/json", body=json.dumps(payload))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=b.new_page(viewport={'width':430,'height':930});errs=[];gcalls=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    # Google Books always 429, like production right now
    def goog(route):
        gcalls.append(route.request.url)
        route.fulfill(status=429, content_type="application/json", body='{"error":{"code":429}}')
    pg.route("**googleapis.com**", goog)
    # Open Library: good ratings for search, a description for the work
    def olr(route):
        u=route.request.url
        if '/search.json' in u:
            ol(route, {"docs":[{"key":"/works/OL1W","cover_i":123,"ratings_average":4.31,"ratings_count":467,"want_to_read_count":3623}]})
        else:
            ol(route, {"description":"A lonely man lives in a vast labyrinth of halls and statues."})
    pg.route("**openlibrary.org/**", olr)
    pg.route("**covers.openlibrary.org/**", lambda r: r.abort())
    pg.goto('file:///tmp/test_local.html');pg.wait_for_timeout(1400)
    bid=pg.evaluate("S.books[0].id")
    pg.evaluate(f"openBook('{bid}')");pg.wait_for_timeout(1200)
    print('book dialog rating:', pg.inner_text('#bmeta').replace('\n',' | '))
    print('find links:', pg.locator('.flinks a').count(), [pg.locator('.flinks a').nth(i).get_attribute('href')[:46] for i in range(3)])
    pg.screenshot(path='/tmp/meta1.png')
    print('google calls while OL healthy:', len(gcalls))
    # low rating count -> suppressed
    pg.route("**openlibrary.org/**", lambda r: ol(r,{"docs":[{"key":"/works/OL2W","ratings_average":4.56,"ratings_count":9,"want_to_read_count":12}]}) if '/search.json' in r.request.url else ol(r,{}))
    pg.evaluate("localStorage.removeItem('readers.meta');location.reload()");pg.wait_for_timeout(1500)
    bid2=pg.evaluate("S.books[1].id")
    pg.evaluate(f"openBook('{bid2}')");pg.wait_for_timeout(1200)
    print('low-count rating:', pg.inner_text('#bmeta').replace('\n',' | ') or '(empty)')
    print('errs',errs)
    b.close()
