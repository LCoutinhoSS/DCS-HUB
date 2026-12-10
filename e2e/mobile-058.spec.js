import {test,expect} from '@playwright/test';

test('celular: atalhos, navegação e formulário sem transbordamento horizontal',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.waitForFunction(()=>!!window.DCS_DEMO_AUTH&&!!window.DCS_BRIDGE);
 await page.locator('#rl').selectOption({label:'Servidor DCS'});
 await page.locator('#auth-pass').fill('DCSdemo2026!');
 await page.locator('#lf button[type=submit]').click();
 const dock=page.locator('#mobile-dock');await expect(dock).toBeVisible();
 await dock.locator('[data-go="agenda"]').click();await expect(page.getByRole('heading',{name:'Agenda compartilhada'})).toBeVisible();
 await expect(dock.locator('[data-go="agenda"]')).toHaveAttribute('aria-current','page');
 await dock.locator('[data-go="tarefas"]').click();await expect(page.getByRole('heading',{name:'Tarefas',exact:true})).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await dock.locator('[data-new]').click();await expect(page.locator('#flow-sheet')).toBeVisible();
 const box=await page.locator('#flow-sheet').boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(391);
});
