import asyncio, sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':412,'height':915}, device_scale_factor=2)
        errs=[]
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html')
        await pg.fill('#nm', 'Federico')
        await pg.screenshot(path='/home/claude/zoonauti/test/s1_home.png')
        await pg.click('text=Gioca da solo')
        await pg.click('[data-id="vex"]')
        await pg.screenshot(path='/home/claude/zoonauti/test/s2_pick.png', full_page=True)
        await pg.click('text=Entra nell')
        await pg.screenshot(path='/home/claude/zoonauti/test/s3_choose.png', full_page=True)
        await pg.click('.modcard >> nth=0')
        await pg.wait_for_timeout(200)
        await pg.screenshot(path='/home/claude/zoonauti/test/s4_room.png', full_page=True)
        # play some turns automatically through UI
        for i in range(400):
            if await pg.locator('.end').count(): break
            if await pg.locator('.modcard').count():
                await pg.click('.modcard >> nth=0'); continue
            if await pg.locator('[data-act="ans-no"]').count():
                await pg.click('[data-act="ans-no"]'); continue
            if await pg.locator('[data-act="buy-none"]').count():
                await pg.click('[data-act="buy-none"]'); continue
            if await pg.locator('[data-act="exit"]').count():
                await pg.click('[data-act="exit"]'); continue
            if 'Azioni finite' in (await pg.inner_text('.hint')):
                await pg.click('[data-act="end"]'); continue
            await pg.click('[data-act="m-attack"]')
            t = pg.locator('.cell.hlr')
            if await t.count():
                await t.first.click(); continue
            await pg.click('[data-act="m-move"]')
            m = pg.locator('.cell.hl')
            if await m.count() and i%3!=2:
                await m.first.click(); continue
            await pg.click('[data-act="end"]')
        await pg.screenshot(path='/home/claude/zoonauti/test/s5_later.png', full_page=True)
        print('errors:', errs[:10]); print(await pg.inner_text('.topbar') if await pg.locator('.topbar').count() else await pg.inner_text('.end'))
        await b.close()
asyncio.run(main())
