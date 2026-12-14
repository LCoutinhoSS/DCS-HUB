import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('src/notices-real.js'),ctx=vm.createContext({window:{}});
vm.runInContext(source,ctx);
const api=ctx.window.DCS_NOTICE_REAL;
test('alertas são classificados sem duplicação e respeitam equipe',()=>{
 const alerts=[{task:'1',priority:0,team:'DCS'},{task:'2',priority:1,team:'Cerimonial'},{task:'3',priority:2,team:'DCS'},{event:'4',priority:2,team:'Cerimonial'}];
 const grouped=api.noticeGroups(alerts);
 assert.deepEqual(Array.from(grouped,g=>g.items.length),[1,1,1,1]);
 assert.deepEqual(Array.from(api.noticeGroups(alerts,'DCS'),g=>g.items.length),[1,0,1,0]);
});
test('caixa de entrada não oferece acesso a tarefa indisponível',()=>{
 const notices=[{id:'a',task_id:'1',t:'Nova <tarefa>',u:true},{id:'b',task_id:'2',t:'Antiga',u:false}];
 const inbox=api.noticeInbox(notices,'unread',[{id:'1'}]);
 assert.equal(inbox.length,1);
 assert.equal(inbox[0].taskAvailable,true);
 assert.equal(api.noticeInbox(notices,'all',[])[1].taskAvailable,false);
 const html=api.render({notices,alerts:[],filter:'all',team:'all',tasks:[]});
 assert.match(html,/Nova &lt;tarefa&gt;/);
 assert.doesNotMatch(html,/data-notif-task=/);
 assert.match(html,/Tarefa indisponível/);
});
test('mensagens e alertas usam abas separadas',()=>{
 const opts={notices:[{t:'Mensagem exclusiva',u:true}],alerts:[{task:'1',title:'Prazo exclusivo',priority:0}],team:'all',tasks:[{id:'1'}]};
 assert.doesNotMatch(api.render({...opts,filter:'all'}),/Prazo exclusivo/);
 assert.doesNotMatch(api.render({...opts,filter:'alerts'}),/Mensagem exclusiva/);
 assert.match(api.render({...opts,filter:'alerts'}),/data-notif-task="1"/);
 assert.doesNotMatch(read('index.html'),/DCS_NOTICE_REAL/);
 assert.match(read('vite.config.js'),/notices-real\.js/);
});
