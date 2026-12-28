"""Opens storybook.html in both languages and checks: cards render, lesson diagrams render, nothing is saved, no page errors.
Usage: python3 tests/storybook_check.py   (with the local server running)"""
import asyncio, os
from playwright.async_api import async_playwright
BASE = os.environ.get('BASE', 'http://localhost:8765/')
async def main():
    ok = True
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for lang in ('ru', 'en'):
            pg = await b.new_page(viewport={'width': 1280, 'height': 900}); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(f'{BASE}storybook.html?lang={lang}'); await pg.wait_for_timeout(2000)
            cards = await pg.evaluate("document.querySelectorAll('.sbc').length")
            diag = await pg.evaluate("document.querySelectorAll('#diag .sbc').length")
            saved = await pg.evaluate("localStorage.getItem('om_save_v1')")
            print(lang, 'cards', cards, 'diagrams', diag, 'saved', saved, 'errors', errs)
            ok = ok and cards > 150 and diag > 30 and saved is None and not errs
            await pg.close()
        await b.close()
    raise SystemExit(0 if ok else 1)
asyncio.run(main())
