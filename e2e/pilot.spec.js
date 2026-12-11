import {test,expect} from '@playwright/test';

async function login(page,role='Servidor DCS'){
 await page.goto('/');
 await page.waitForFunction(()=>!!window.DCS_DEMO_AUTH&&!!window.DCS_BRIDGE);
 await page.locator('#rl').selectOption({label:role});
 await page.locator('#auth-pass').fill('DCSdemo2026!');
 await page.locator('#lf button[type=submit]').click();
 await expect(page.locator('#app')).toBeVisible();
}
test('guia de piloto é acessível no menu e marca passo sem alterar evento',async({page})=>{
 await login(page);
 const before=await page.evaluate(()=>JSON.stringify(window.DCS_BRIDGE.E));
 await page.locator('#nav [data-go="piloto"]').click();
 await expect(page.getByRole('heading',{name:'Guia do Piloto'})).toBeVisible();
 await expect(page.locator('.pilot-summary')).toContainText('0 de 6');
 await page.locator('[data-pilot-done="agenda"]').click();
 await expect(page.locator('.pilot-summary')).toContainText('1 de 6');
 await page.locator('#pilot-note').fill('Não encontrei o filtro de data na primeira tentativa.');
 const report=await page.evaluate(()=>window.DCS_PILOT_GUIDE.buildReport());
 expect(report).toContain('1/6');
 expect(report).toContain('Não encontrei o filtro de data');
 const downloaded=page.waitForEvent('download');
 await page.locator('[data-pilot-export]').click();
 const file=await downloaded;
 expect(file.suggestedFilename()).toBe('DCS_HUB_Roteiro_Piloto.txt');
 const after=await page.evaluate(()=>JSON.stringify(window.DCS_BRIDGE.E));
 expect(after).toBe(before);
 await page.locator('[data-pilot-go="agenda"]').click();
 await expect(page.getByRole('heading',{name:'Agenda compartilhada'})).toBeVisible();
 await expect(page.locator('#pilot-trail')).toBeVisible();
 await expect(page.locator('#pilot-trail')).toContainText('Conferir a agenda');
 await page.locator('[data-pilot-return]').click();
 await expect(page.getByRole('heading',{name:'Guia do Piloto'})).toBeVisible();
 await expect(page.locator('.pilot-summary')).toContainText('1 de 6');
 // "Testado" exige ação deliberada do usuário e permite voltar num clique.
 await page.locator('[data-pilot-go="evento"]').click();
 await expect(page.getByRole('heading',{name:'O que fazer agora?'})).toBeVisible();
 await expect(page.locator('#pilot-trail')).toBeVisible();
 await page.locator('[data-pilot-complete]').click();
 await expect(page.getByRole('heading',{name:'Guia do Piloto'})).toBeVisible();
 await expect(page.locator('.pilot-summary')).toContainText('2 de 6');
});
test('guia de Gestor orienta aprovação e Leitor não recebe passo administrativo',async({page})=>{
 await login(page,'Gestor');
 await page.locator('#nav [data-go="piloto"]').click();
 await expect(page.locator('[data-pilot-id="aprovacao"]')).toBeVisible();
 await page.locator('[data-pilot-go="aprovacao"]').click();
 await expect.poll(()=>page.evaluate(()=>window.DCS_BRIDGE.S.tb)).toBe('detalhes');
 await expect(page.getByRole('heading',{name:'O que fazer agora?'})).toBeVisible();
 await page.locator('#lo').click();
 await page.locator('#rl').selectOption({label:'Leitor'});
 await page.locator('#auth-pass').fill('DCSdemo2026!');
 await page.locator('#lf button[type=submit]').click();
 await page.locator('#nav [data-go="piloto"]').click();
 await expect(page.locator('[data-pilot-id="restricao"]')).toBeVisible();
 await expect(page.locator('[data-pilot-id="aprovacao"]')).toHaveCount(0);
 await expect(page.locator('.pilot-summary')).toContainText('0 de 5');
});
