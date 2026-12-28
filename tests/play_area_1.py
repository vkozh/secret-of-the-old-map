"""Playthrough from the start: the name and avatar, the camp, area 1 lessons and gate, a campfire night and the area reward.
Usage (a local server must be running, see tests/run.sh):
    python3 tests/play_area_1.py ru|en WIDTH HEIGHT OUT_PREFIX
Prints the final game state and any page errors; screenshots go to OUT_PREFIX_*.png."""
import sys,asyncio
from playwright.async_api import async_playwright
import os
LANG=sys.argv[1];W=int(sys.argv[2]);H=int(sys.argv[3]);OUT=sys.argv[4]
BASE=os.environ.get('BASE','http://localhost:8765/')
async def evt(pg):
  await pg.wait_for_timeout(250)
  if await pg.locator('.evo .opt').count():
    await pg.click('.evo .opt[data-i="0"]');await pg.wait_for_timeout(120);await pg.click('#evfb #mok');await pg.wait_for_timeout(150)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':W,'height':H})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(f'{BASE}?lang={LANG}');await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'{OUT}_0.png')
    async def lesson(shots=False,tag=''):
      n=0
      while await pg.locator('#next').count():
        if shots: await pg.screenshot(path=f'{OUT}_{tag}{n}.png');n+=1
        await pg.click('#next');await pg.wait_for_timeout(150)
      first=True
      while await pg.locator('.opt').count() or await pg.locator('.widget').count():
        if shots and first: await pg.screenshot(path=f'{OUT}_{tag}q.png');first=False
        (await pg.evaluate('__om.solve()')) if await pg.locator('.widget').count() else await pg.click('.opt[data-i="0"]');await pg.wait_for_timeout(100);await pg.click('#qnext');await pg.wait_for_timeout(100)
      await pg.wait_for_timeout(300)
      if shots: await pg.screenshot(path=f'{OUT}_{tag}rw.png')
      if await pg.locator('#mok').count(): await pg.click('#mok')
    await pg.fill('#nm','Аня' if LANG=='ru' else 'Ann')
    await lesson(True,'intro')
    async def mv(seq):
      for k in seq.split():
        await pg.click(f'#ring .rg[data-k="{k}"]');await pg.wait_for_timeout(330);await evt(pg)
    await mv('E E E');await pg.wait_for_timeout(300)
    await lesson(True,'sign')
    await mv('N N E N N');await pg.wait_for_timeout(300)
    await pg.click('#night');await pg.wait_for_timeout(2000)
    await pg.screenshot(path=f'{OUT}_fire1.png')
    await pg.click('#f_quiz');await pg.wait_for_timeout(200)
    for _ in range(3):
      await pg.click('#fq .opt[data-i="0"]');await pg.wait_for_timeout(150);await pg.click('#fnext');await pg.wait_for_timeout(150)
    await pg.screenshot(path=f'{OUT}_fire2.png');await pg.click('#fback');await pg.evaluate('__om.fireSkip()');await pg.click('#fsleep');await pg.wait_for_timeout(300)
    await mv('N');await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{OUT}_tower_arrive.png')
    await lesson(True,'tower')
    await pg.click('#nb');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}_notebook.png');await pg.click('.mx')
    await pg.click('#bp');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}_backpack.png');await pg.click('.mx')
    print('DBG',await pg.evaluate('JSON.stringify(__om.cam())'),await pg.evaluate("[scrollY,document.scrollingElement.scrollTop,[...document.querySelectorAll('.modal,.mback,#modal')].map(m=>m.id+':'+m.hidden+':'+getComputedStyle(m).display)]"),flush=True);await pg.screenshot(path=f'{OUT}_dbg.png')
    await mv('SE SE E');await pg.wait_for_timeout(300)
    await lesson(True,'gate')
    await pg.screenshot(path=f'{OUT}_beforewin.png')
    await mv('E');await pg.wait_for_timeout(500)
    await pg.screenshot(path=f'{OUT}_win.png')
    if await pg.locator('#mok').count(): await pg.click('#mok')
    await pg.click('#night');await pg.wait_for_timeout(2000);await pg.screenshot(path=f'{OUT}_nightafter.png')
    ok=await pg.evaluate('!document.querySelector("#firebox").hidden');print('night after win shows campfire:',ok)
    st=await pg.evaluate('JSON.stringify({x:__om.S.x,y:__om.S.y,day:__om.S.day,mp:__om.S.mp,res:__om.S.res,won:__om.S.won})')
    ov=await pg.evaluate('document.documentElement.scrollWidth-innerWidth')
    print('state',st,'overflow',ov,'errors',errs)
    await b.close()
asyncio.run(main())
