import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
test('mapa V3 integrado: códigos, Ctrl, grupos, PDF e versões anteriores',async({page})=>{
 await page.route('**/gallery-v3-test.html',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><main id="view"></main><script>
 window.DCS_BRIDGE={S:{in:true,route:'mapa-assentos',role:'Servidor Cerimonial'},E:[{id:'ev-a',t:'Sessão fictícia'}]};
 window.DCS_BACKEND={enabled:true,currentUserId:()=>window.testUser||'gallery-v3-test'};
 localStorage.setItem('dcs-gallery-versions-v1:gallery-v3-test',JSON.stringify([{name:'Versão anterior',event_id:'ev-a',event_label:'Sessão fictícia',plan:{groups:[{id:'g-antigo',name:'Grupo anterior',color:'#2475b6'}],assignments:{'G-C01-A01':'g-antigo'},statuses:{}}}]));
 </script><script type="module" src="/src/gallery-v3-hub.js"></script>`}));
 await page.goto('/gallery-v3-test.html');
 const frame=page.frameLocator('.gallery-v3-frame');
 await expect(frame.locator('#count')).toHaveText('0');
 await expect(frame.locator('#versions')).toContainText('Versão anterior');
 await frame.locator('#range').fill('A1 até C3');
 await frame.locator('#range-select').click();
 await expect(frame.locator('#count')).toHaveText('9');
 const canvas=frame.locator('#map');await canvas.scrollIntoViewIfNeeded();
 const b=await canvas.boundingBox();
 await page.keyboard.down('Control');
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
 await page.mouse.down();
 await page.mouse.move(b.x+b.width/2+60,b.y+b.height/2+35,{steps:8});
 await page.mouse.up();await page.keyboard.up('Control');
 await expect(frame.locator('#count')).toHaveText('9');
 await frame.locator('#group-name').fill('Convidados');
 await frame.locator('#create-group').click();
 await expect(frame.locator('#assigned')).toHaveText('9');
 await frame.locator('#event').fill('Sessão fictícia');
 await frame.locator('#name').fill('Divisão V3');
 await frame.locator('#save').click();
 await expect(frame.locator('#versions')).toContainText('Divisão V3');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dcs-gallery-versions-v1:gallery-v3-test')));
 expect(saved[0].event_id).toBe('ev-a');
 const dl=page.waitForEvent('download');
 await frame.locator('#pdf').click();
 const d=await dl,path=await d.path();
 expect(d.suggestedFilename()).toMatch(/\.pdf$/);
 expect((await fs.readFile(path)).subarray(0,5).toString()).toBe('%PDF-');
 // Simulated route replacement should restore draft in same session.
 await page.evaluate(()=>{document.querySelector('#view').innerHTML='';window.DCS_GALLERY_REAL.render();});
 await expect(frame.locator('#assigned')).toHaveText('9');
 // Changing user must not expose saved versions or in-memory draft.
 await page.evaluate(()=>{window.testUser='gallery-other-user';window.DCS_GALLERY_REAL.render();});
 await expect(frame.locator('#assigned')).toHaveText('0');
 await expect(frame.locator('#versions')).not.toContainText('Divisão V3');
 await page.evaluate(()=>{window.DCS_BRIDGE.S.role='Leitor';window.DCS_GALLERY_REAL.render();});
 await expect(frame.locator('#create-group')).toBeDisabled();
 await expect(frame.locator('#save')).toBeDisabled();
});
