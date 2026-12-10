import {test,expect} from '@playwright/test';
test('celular inicia agenda diária e tarefas em lista, sem impedir alternância',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.waitForFunction(()=>!!window.DCS_DEMO_AUTH&&!!window.DCS_BRIDGE);
 await page.locator('#rl').selectOption({label:'Servidor DCS'});await page.locator('#auth-pass').fill('DCSdemo2026!');await page.locator('#lf button[type=submit]').click();
 const dock=page.locator('#mobile-dock');await dock.locator('[data-go="agenda"]').click();
 await expect(page.locator('.ag-mobile-day')).toBeVisible();await expect(page.locator('.ag-desktop-day')).toBeHidden();
 await page.locator('[data-vw="semana"]').click();await expect(page.locator('.ag-grid-scroll')).toBeVisible();
 await dock.locator('[data-go="tarefas"]').click();await expect(page.locator('.task-list-mode')).toBeVisible();
 await page.locator('[data-task-layout="board"]').click();await expect(page.locator('.task-list-mode')).toHaveCount(0);
});
