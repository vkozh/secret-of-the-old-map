"""Playthrough of areas 4–5 from a saved state after area 3: the fog and the boardwalk, the survey, the hills, the finale puzzle, the treasure map walk and digging.
Usage (a local server must be running, see tests/run.sh):
    python3 tests/play_areas_4_5.py ru|en WIDTH HEIGHT OUT_PREFIX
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
    errs=[];pg.on("pageerror",lambda e:(errs.append(str(e)),print("PAGEERR",e)))
    await pg.goto(f'{BASE}?lang={LANG}');await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{const s={x:37,y:3,day:7,mp:18,dist:9000,seen:[],res:{rope:3,needle:0,lantern:1,piece:3},tools:{ruler:true,compass:true,bino:false},done:{camp:1,sign:1,tower:1,gate:1,hut:1,mill:1,gate2:1,sun:1,stars:1,ant:1,gate3:1},picked:['k1','k3','k4','k5','k6'],stamps:['s0','s1','s2','s3','s4','s5','s6','s7','s8','s9','s10'],name:'Аня',av:0,face:'E',diag:true,areas:{a1:{days:2},a2:{days:2},a3:{days:2}},areaStart:7,gm:{gate:0,gate2:1,gate3:0},sky:['dipper','little'],camps:['c1','c2','c3']};for(let y=0;y<10;y++)for(let x=0;x<39;x++)s.seen.push(x+','+y);localStorage.setItem('om_save_v1',JSON.stringify(s))}")
    await pg.reload();await pg.wait_for_timeout(700)
    async def step(k):
      cost=await pg.evaluate(f"(()=>{{const O=__om,d=O.DIRS.find(v=>v[0]==='{k}');const c=O.stepCost(O.S.x,O.S.y,O.S.x+d[1],O.S.y+d[2]);return c?c.c:99}})()")
      mp=await pg.evaluate("__om.S.mp")
      if cost>mp:
        await pg.click('#night');await pg.wait_for_timeout(1900)
        if await pg.locator('#fsleep').count():
          await pg.screenshot(path=f'{OUT}_fire.png');await pg.evaluate('__om.fireSkip()');await pg.click('#fsleep');await pg.wait_for_timeout(700)
      await pg.keyboard.press({'N':'ArrowUp','S':'ArrowDown','E':'ArrowRight','W':'ArrowLeft','NE':'KeyE','NW':'KeyQ','SE':'KeyC','SW':'KeyZ'}[k]);await pg.wait_for_timeout(330);await evt(pg)
    async def lesson(tag):
      n=0
      while await pg.locator('#next').count():
        await pg.screenshot(path=f'{OUT}_{tag}{n}.png');n+=1
        await pg.click('#next');await pg.wait_for_timeout(120)
      first=True
      while await pg.locator('.opt').count() or await pg.locator('.widget').count():
        if first: await pg.screenshot(path=f'{OUT}_{tag}q.png');first=False
        (await pg.evaluate('__om.solve()')) if await pg.locator('.widget').count() else await pg.click('.opt[data-i="0"]');await pg.wait_for_timeout(80);await pg.click('#qnext');await pg.wait_for_timeout(80)
      await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}_{tag}rw.png')
      if await pg.locator('#mok').count(): await pg.click('#mok')

    async def night_if(cost):
      mp=await pg.evaluate("__om.S.mp")
      if cost>mp:
        await pg.click('#night');await pg.wait_for_timeout(1900)
        if await pg.locator('#fsleep').count():
          await pg.screenshot(path=f'{OUT}_fire.png');await pg.evaluate('__om.fireSkip()');await pg.click('#fsleep');await pg.wait_for_timeout(900)
    async def fog(az,n=1):
      for i in range(n):
        k={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'}[az]
        cost=await pg.evaluate(f"(()=>{{const O=__om,d=O.DIRS.find(v=>v[0]==='{k}');const c=O.stepCost(O.S.x,O.S.y,O.S.x+d[1],O.S.y+d[2]);return c?c.c:99}})()")
        await night_if(cost)
        for t in range(8):
          cur=await pg.evaluate("__om.S.caz??90")
          if cur==az: break
          await pg.click('#fcr');await pg.wait_for_timeout(60)
        if await pg.evaluate("__om.S.cst||1")!=1: await pg.click('.fcst button[data-n="1"]')
        await pg.click('#fcgo');await pg.wait_for_timeout(480);await evt(pg)
    async def done_modal():
      await pg.wait_for_timeout(350)
      while await pg.locator('#modal:not([hidden]) #mok').count():
        await pg.screenshot(path=f'{OUT}_m{await pg.evaluate("__om.S.x")}.png');await pg.click('#modal #mok');await pg.wait_for_timeout(400)
    # area 4
    await step('E');await step('E');await pg.wait_for_timeout(300);await lesson('post')
    print('reeds block:',not await pg.evaluate("(()=>{__om.S.x=46;__om.S.y=7;return __om.tryMove('E')})()"));await pg.evaluate("(()=>{__om.S.x=39;__om.S.y=3})()")
    print('step into fog by keys blocked:',not await pg.evaluate("__om.tryMove('E')"));await fog(90);await pg.wait_for_timeout(300)
    print('in fog:',await pg.evaluate("__om.inFog(__om.S.x,__om.S.y)"),'keys blocked:',not await pg.evaluate("__om.tryMove('E')"))
    await pg.screenshot(path=f'{OUT}_fog.png')
    await fog(90);await fog(45);await fog(90);await pg.wait_for_timeout(300);print('surveyor note:',await pg.evaluate('__om.S.snote'));await done_modal()
    await fog(180,3);await pg.wait_for_timeout(300);await lesson('survey');await fog(0,3);await fog(90);await fog(0);await done_modal()
    print('cache n4:',await pg.evaluate("(__om.S.found||[]).includes('n4')"))
    await fog(180);await fog(135,2);await fog(90,2);await fog(45);await fog(90)
    print('after boardwalk',await pg.evaluate("[__om.S.x,__om.S.y,__om.S.day,__om.S.mp]"))
    await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}_gate4closed.png')
    await pg.wait_for_timeout(300);await lesson('gate4')
    await step('E');await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}_a4done.png');await done_modal()
    # area 5
    for k in ['E','E','E','E','E','S','S','SW','W']: await step(k)
    await pg.wait_for_timeout(300);await lesson('burrow')
    await step('S');await step('S');await done_modal()
    print('cache n5:',await pg.evaluate("(__om.S.found||[]).includes('n5')"))
    for k in ['N','NE','NE','NE','NE','N']: await step(k)
    await pg.wait_for_timeout(300);await lesson('cairn')
    for k in ['SE','SE','SE']: await step(k)
    await pg.wait_for_timeout(300);await lesson('spring')
    for k in ['S','SW','E','E','E','E']: await step(k)
    await pg.wait_for_timeout(300);await lesson('light');await pg.wait_for_timeout(600)
    await pg.screenshot(path=f'{OUT}_win5.png');await pg.click('#modal #mok');await pg.wait_for_timeout(800)
    await pg.screenshot(path=f'{OUT}_puzzle.png')
    for pos in range(5):
      if pos==0:
        await pg.click('#pztray .pzc[data-n="3"]',force=True);await pg.click('#pzbox .pzslot[data-k="2"]',force=True);await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/pz_wrong.png')
      await pg.click(f'#pztray .pzc[data-n="{pos}"]',force=True);await pg.click(f'#pzbox .pzslot[data-k="{pos}"]',force=True);await pg.wait_for_timeout(250)
      if pos==1: await pg.screenshot(path='/tmp/pz_mid.png')
    await pg.wait_for_timeout(600);await pg.click('#pznext');await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}_finale.png')
    await pg.screenshot(path=f'{OUT}_exam.png')
    async def tap(lo,la):
      r=await pg.evaluate(f"(()=>{{const s=document.querySelector('#exmap'),b=s.getBoundingClientRect(),k=b.width/600;return [b.left+(56+({lo}-140)*64)*k,b.top+(52+(36-{la})*52)*k]}})()")
      await pg.mouse.click(r[0],r[1]);await pg.wait_for_timeout(300)
    async def go(az,n):
      while int((await pg.inner_text('#exaz')).strip('°'))!=az: await pg.click('#exr');await pg.wait_for_timeout(60)
      await pg.click(f'#excomp .fcst button[data-n="{n}"]');await pg.wait_for_timeout(80);await pg.click('#exgo');await pg.wait_for_timeout(n*300+250)
    await go(0,2);await go(270,1);await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}_exam1.png')
    await go(45,2);await go(90,1);await go(0,1);await go(90,2);await go(180,3);await go(225,1)
    await pg.click('#exdig');await pg.wait_for_timeout(700)
    await pg.screenshot(path=f'{OUT}_treasure.png')
    await pg.click('#modal #mok');await pg.wait_for_timeout(700);await pg.screenshot(path=f'{OUT}_cert.png')
    st=await pg.evaluate('JSON.stringify({x:__om.S.x,y:__om.S.y,day:__om.S.day,areas:__om.S.areas,res:__om.S.res,stamps:__om.S.stamps.length,treasure:__om.S.treasure,found:__om.S.found,ev:__om.S.ev})')
    print('state',st,'overflow',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'errors',errs)
    await b.close()
asyncio.run(main())
