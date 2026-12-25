"""End-to-end check of the built game. Run npm start before this script."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

shots = os.getenv('SHOTS')
def capture(name):
    if shots:
        page.screenshot(path=str(Path(shots)/(name+'.png')), full_page=True)

with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                            args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
    ctx = br.new_context(viewport={'width': 448,'height':998}, is_mobile=True,has_touch=True,
                         device_scale_factor=1,locale='fr-FR',reduced_motion='reduce')
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    tap=lambda selector:page.locator(selector).tap()
    action=lambda a:tap(f'[data-action="{a}"]')
    state=lambda:page.evaluate("JSON.parse(localStorage.getItem('kyber-forge.v1'))")
    page.goto('http://127.0.0.1:3000/',wait_until='networkidle')
    assert not page.locator('.fallback').count()
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    print('3D ready, offline cache installed',flush=True)
    capture('pixel')
    action('sound')
    action('power')
    assert page.locator('[data-action="power"]').get_attribute('aria-pressed')=='false'
    action('power')
    action('zoom')
    capture('zoom')
    action('zoom')
    for c,i in enumerate([2,1,2,3,2]):
        tap(f'[data-category="{c}"]')
        tap(f'[data-item="{i}"]')
    assert state()['build']==[2,1,2,3,2]
    action('save')
    page.fill('#name','Soleil de Jedha')
    tap('button[type="submit"]')
    assert state()['collection'][0]['name']=='Soleil de Jedha'
    capture('custom')
    tap('[data-category="0"]')
    tap('[data-item="1"]')
    action('collection')
    tap('[data-load="0"]')
    assert state()['build']==[2,1,2,3,2]
    print('Power, zoom, choices and collection passed',flush=True)
    action('archives')
    capture('list')
    tap('dialog [data-story="4"]')
    capture('quest')
    tap('dialog [data-quiz="4"]')
    tap('[data-answer="1"]')
    assert page.locator('[data-answer="1"]').is_disabled()
    tap('[data-answer="2"]')
    page.evaluate("""() => {
      window.seen = [];
      const runes = document.querySelectorAll('[data-rune]');
      new MutationObserver(() => {
        let active = document.querySelector('[data-rune].lit');
        if (active) window.seen.push(active.dataset.rune);
      }).observe(document.querySelector('.runes'),{attributes:true,subtree:true});
    }""")
    page.wait_for_selector('.lit')
    capture('resonate')
    page.wait_for_selector('[data-rune]:enabled')
    steps=page.evaluate('window.seen')
    assert len(steps)==5,steps
    for i in steps:tap(f'[data-rune="{i}"]')
    tap('[data-equip="4"]')
    assert state()['build'][0]==4
    capture('unlocked')
    print('Question, memory sequence, reward and equip passed',flush=True)
    ctx.set_offline(True)
    page.reload(wait_until='networkidle')
    assert page.locator('[data-item="4"]').get_attribute('aria-pressed')=='true'
    action('collection')
    tap('[data-delete="0"]')
    tap('[data-remove="0"]')
    assert not state()['collection']
    action('close')
    assert not errors,errors
    print('Offline, progress and deletion passed')
    br.close()
