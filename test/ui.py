import asyncio, sys
from playwright.async_api import async_playwright
OUT = '/home/claude/zoonauti/test/'
HERO = sys.argv[1] if len(sys.argv) > 1 else 'vex'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 412, 'height': 915}, device_scale_factor=2)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html')
        await pg.fill('#nm', 'Federico')
        await pg.click('text=Gioca da solo')
        await pg.click(f'[data-id="{HERO}"]')
        await pg.screenshot(path=OUT + 's2_pick.png', full_page=True)
        await pg.click('text=Entra nell')
        await pg.click('.modcard >> nth=0')
        await pg.wait_for_timeout(200)
        shots = {'energy': False, 'act': False, 'anim': False, 'reward': False}
        for i in range(900):
            if await pg.locator('.end').count(): break
            if await pg.locator('.enemyturn').count():
                if not shots['anim']:
                    await pg.screenshot(path=OUT + 's5_enemyturn.png', full_page=True); shots['anim'] = True
                await pg.wait_for_timeout(300); continue
            if await pg.locator('[data-act="reward"]').count():
                if not shots['reward']:
                    await pg.screenshot(path=OUT + 's6_reward.png'); shots['reward'] = True
                btns = pg.locator('[data-act="reward"]:not([disabled])')
                if await btns.count(): await btns.nth(i % await btns.count()).click()
                else: await pg.click('[data-act="reward-heal"]')
                continue
            if await pg.locator('.modcard').count():
                await pg.click('.modcard >> nth=0'); continue
            if await pg.locator('[data-act="ans-no"]').count():
                await pg.click('[data-act="ans-no"]'); continue
            if await pg.locator('[data-act="buy-none"]').count():
                await pg.click('[data-act="buy-none"]'); continue
            if await pg.locator('[data-act="assign"]').count():
                if not shots['energy']:
                    await pg.click('[data-act="slot"] >> nth=0'); await pg.click('[data-act="slot"] >> nth=2')
                    await pg.screenshot(path=OUT + 's3_energy.png', full_page=True); shots['energy'] = True
                await pg.click('[data-act="assign"]'); continue
            if await pg.locator('[data-act="exit"]').count():
                await pg.click('[data-act="exit"]'); continue
            red = pg.locator('.cell.hlr')
            if await red.count():
                if not shots['act']:
                    await pg.screenshot(path=OUT + 's4_act.png', full_page=True); shots['act'] = True
                await red.first.click(); continue
            mv = pg.locator('.cell.hl')
            if await mv.count() and i % 3 != 2:
                await mv.nth(await mv.count() // 2).click(); continue
            if await pg.locator('[data-act="end"]').count():
                await pg.click('[data-act="end"]'); continue
            await pg.wait_for_timeout(100)
        await pg.screenshot(path=OUT + 's7_later.png', full_page=True)
        print('errors:', errs[:10]); print('shots', shots)
        print(await pg.inner_text('.topbar') if await pg.locator('.topbar').count() else await pg.inner_text('.end'))
        await b.close()
asyncio.run(main())
