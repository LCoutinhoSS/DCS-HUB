import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const html=readFileSync(new URL('../offline/index.html',import.meta.url),'utf8');
test('index portátil incorpora todos os CSS e scripts do modo demonstração',()=>{
 // Only styles actually embedded in the document head; the JK print template contains its own CSS string.
 const head=html.slice(0,html.indexOf('</head>'));
 const styles=[...head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
 const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
 const embeddedStyles=[...html.matchAll(/<style\s+data-inline-source=/gi)];
 assert.equal(styles.length,embeddedStyles.length+3,'CSS do projeto e as três regras base/offline/identidade precisam estar embutidos');
 for(const p of ['src/pilot-guide.css','src/event-overview.css'])assert.match(html,new RegExp('data-inline-source="'+p.replace(/\./g,'\\.')+'"'));
 assert.match(html,/Identidade visual do HTML de referência/);
 const embeddedScripts=[...html.matchAll(/<script\s+data-inline-source=/gi)];
 assert.equal(scripts.length,embeddedScripts.length+1,'script principal e todos os módulos embutidos');
 assert.doesNotMatch(html,/<script\b[^>]*\bsrc=/i);
 assert.doesNotMatch(html,/<link\b[^>]*\bhref=/i);
 assert.doesNotMatch(html,/(?:src|href)=["']\.\/src\//i);
 assert.match(html,/data-inline-source="src\/event-pendencias\.js"/);
 assert.match(html,/data-inline-source="src\/agenda-control\.js"/);
 assert.match(html,/data-inline-source="src\/event-briefing\.js"/);
 assert.match(html,/data-inline-source="src\/demo-auth\.js"/);
 assert.match(html,/data-inline-source="src\/avatar-profile\.js"/);
});
test('todos os scripts clássicos do index portátil compilam isoladamente',()=>{
 for(const [index,match] of [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].entries())
  assert.doesNotThrow(()=>new Script(match[1],{filename:'offline-script-'+index+'.js'}),'O script '+index+' deve ser válido');
});
test('modo offline tem login fictício, salvamento local e restauração compatível',()=>{
 assert.match(html,/admin@demo\.dcs-hub\.invalid/);
 assert.match(html,/DCSdemo2026!/);
 assert.match(html,/DEMONSTRAÇÃO OFFLINE · SEM BANCO DE DADOS/);
 assert.match(html,/dcs-hub-portatil-v1/);
 assert.match(html,/DCS_OFFLINE_STORAGE/);
 assert.match(html,/localStorage\.removeItem\('dcs-hub-preview-data-v1'\);\s*window\.DCS_OFFLINE_STORAGE\?\.clear\(\);/);
 assert.doesNotMatch(html,/type="module"|src="\.\/src\/backend\.js"|src="\.\/src\/boot\.js"/);
});
test('o pacote offline evita buscar CSS, JS ou fontes por rede',()=>{
 assert.doesNotMatch(html,/<link rel="preconnect"/);
 assert.doesNotMatch(html,/<link[^>]+fonts\.googleapis\.com/);
 assert.doesNotMatch(html,/\bfetch\s*\(/);
});
