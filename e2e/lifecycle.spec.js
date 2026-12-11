import {test,expect} from '@playwright/test';

async function entrar(page,perfil='Administrador'){
  await page.goto('/');
  await page.waitForFunction(()=>!!window.DCS_DEMO_AUTH&&!!window.DCS_BRIDGE);
  await page.locator('#rl').selectOption({label:perfil});
  await page.locator('#auth-pass').fill('DCSdemo2026!');
  await page.locator('#lf button[type=submit]').click();
  await expect(page.locator('#app')).toBeVisible();
  await expect(page.locator('#login')).toBeHidden();
}
async function abrirAbaExtra(page,tab){
  const menu=page.locator('details.event-more');
  if(!await menu.evaluate(el=>el.open))await menu.locator(':scope > summary').click();
  const button=menu.locator('button[data-tb="'+tab+'"]');
  await expect(button).toBeVisible();
  await button.click();
}
async function abrirPrimeiroEvento(page){
  await page.locator('#nav [data-go="eventos"]').click();
  await expect(page.locator('#view h1').first()).toContainText('Gestão de eventos');
  // Uma atividade concluída é de consulta; os testes de edição usam
  // explicitamente uma Sessão Solene ativa e confirmada do conjunto fictício.
  const id=await page.evaluate(()=>window.DCS_BRIDGE.E.find(ev=>ev.st==='Confirmado'&&ev.c==='cer')?.id);
  expect(id).toBeTruthy();
  await page.locator('#view button[data-wk="'+id+'"]').click();
  await expect(page.locator('#view button[data-tb="geral"]')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Checklist de preparação'})).toBeVisible();
}
test('login e navegação não perdem o contexto do evento ou a aba',async({page})=>{
  await entrar(page);
  await abrirPrimeiroEvento(page);
  await abrirAbaExtra(page,'pendencias');
  await expect(page.locator('h2').filter({hasText:'Pendências do evento'})).toBeVisible();
  await abrirAbaExtra(page,'gabinete');
  await expect(page.locator('h2').filter({hasText:'Ficha do Gabinete'})).toBeVisible();
  await page.locator('button[data-tb="participantes"]').click();
  await expect(page.locator('h2').filter({hasText:'Participantes e composição da mesa'})).toBeVisible();
  await abrirAbaExtra(page,'gabinete');
  await expect(page.locator('form.gab-answer-form').first()).toBeAttached();
});
test('rascunho é preservado durante atualização; salvar mantém resposta no evento',async({page})=>{
  await entrar(page);
  await abrirPrimeiroEvento(page);
  await abrirAbaExtra(page,'gabinete');
  const question=page.locator('form.gab-answer-form').first();
  await expect(question).toBeAttached();
  const key=await question.locator('input[name="question_key"]').inputValue();
  const draft='Resposta demonstrativa: conferência de segurança do Cerimonial';
  await question.locator('textarea[name="answer"]').fill(draft);
  await page.evaluate(()=>window.DCS_BRIDGE.rr());
  const fresh=page.locator('form.gab-answer-form').filter({has:page.locator('input[name="question_key"][value="'+key+'"]')});
  await expect(fresh.locator('textarea[name="answer"]')).toHaveValue(draft);
  await fresh.locator('button[type=submit]').click();
  await expect(page.locator('#ts')).toContainText('Resposta salva');
  await expect(fresh.locator('textarea[name="answer"]')).toHaveValue(draft);
  const data=await page.evaluate(key=>{
    const b=window.DCS_BRIDGE;
    const x=window.DCS_GABINETE.getData(b.S.ev);
    return x?.answers?.find(r=>r.question_key===key)?.answer;
  },key);
  expect(data).toBe(draft);
});
test('evento fictício percorre criação, confirmação, checklist e conclusão',async({page})=>{
  await entrar(page);
  await page.locator('#view button[data-new]').first().click();
  await expect(page.locator('#flow-sheet')).toBeVisible();
  const title='Fluxo E2E de demonstração (dados fictícios)';
  await page.locator('#event-wizard-form input[name=t]').fill(title);
  await page.locator('#requester-select').selectOption('dep-001');
  await page.locator('#flow-sheet [data-flow-next]').click();
  await expect(page.locator('#flow-sheet [data-pane="1"]')).toBeVisible();
  await page.locator('#venue-select').selectOption('espaco-0');
  await page.locator('#flow-sheet [data-flow-next]').click();
  await expect(page.locator('#flow-sheet [data-pane="2"]')).toBeVisible();
  await page.locator('#flow-sheet [data-flow-skip]').click();
  await expect(page.locator('#flow-sheet [data-pane="3"]')).toBeVisible();
  await page.locator('#event-wizard-form input[name=ack]').check();
  await page.locator('#flow-sheet [data-flow-save]').click();
  await expect(page.locator('#flow-sheet')).toHaveCount(0);
  const id=await page.evaluate(title=>window.DCS_BRIDGE.E.find(e=>e.t===title)?.id,title);
  expect(id).toBeTruthy();
  await expect.poll(()=>page.evaluate(id=>window.DCS_BRIDGE.E.find(e=>e.id===id)?.st,id)).toBe('Pendente');
  await page.locator('button[data-ok="'+id+'"]').first().click();
  await expect.poll(()=>page.evaluate(id=>window.DCS_BRIDGE.E.find(e=>e.id===id)?.st,id)).toBe('Confirmado');
  await page.locator('button[data-tb="chk"]').click();
  const step=page.locator('button[data-ck="'+id+':0"]');
  await expect(step).toBeVisible();
  await step.click();
  await expect.poll(()=>page.evaluate(id=>window.DCS_BRIDGE.E.find(e=>e.id===id)?.chk?.[0]?.d,id)).toBe(true);
  await page.evaluate(id=>window.DCS_BRIDGE.openEv(id),id);
  await page.locator('.dr button[data-st="'+id+':Concluído"]').click();
  await expect.poll(()=>page.evaluate(id=>window.DCS_BRIDGE.E.find(e=>e.id===id)?.st,id)).toBe('Concluído');
});
test('perfil Leitor consulta a ficha sem poder modificar respostas ou criar evento',async({page})=>{
  await entrar(page,'Leitor');
  await abrirPrimeiroEvento(page);
  await abrirAbaExtra(page,'gabinete');
  await expect(page.locator('form.gab-answer-form')).toHaveCount(0);
  await page.locator('#nav [data-go="dashboard"]').click();
  await page.locator('#view button[data-new]').first().click();
  await expect(page.locator('#flow-sheet')).toHaveCount(0);
});

test('v0.23 — orientação operacional guia servidor até a área correta',async({page})=>{
 await entrar(page);
 await abrirPrimeiroEvento(page);
 await abrirAbaExtra(page,'detalhes');
 const guide=page.locator('.sum-next');
 await expect(guide).toBeVisible();
 await expect(guide).toContainText('O que fazer agora?');
 await expect(guide).toContainText('Aguardando confirmação');
 await expect(guide).toContainText('Ação da equipe');
 await expect(guide).toContainText('Decisão da gestão');
 await guide.locator('[data-pilot-group="externas"] button').click();
 await expect(page.locator('h2').filter({hasText:'Ficha do Gabinete'})).toBeVisible();
 await abrirAbaExtra(page,'detalhes');
 await guide.locator('[data-pilot-group="internas"] button').click();
 await expect.poll(()=>page.evaluate(()=>window.DCS_BRIDGE.S.tb)).toMatch(/^(tar|chk)$/);
 await abrirAbaExtra(page,'detalhes');
 await guide.locator('[data-pilot-group="gestao"] button').click();
 await expect(page.locator('#ov .dr')).toBeVisible();
});
