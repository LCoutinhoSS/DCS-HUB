import { defineConfig } from 'vite';

// Assets relativos ao site de projeto GitHub Pages.
// A homologação usa o editor próprio; a demo e o HTML portátil permanecem congelados.
export default defineConfig({
  base: './',
  build: { outDir: 'dist' },
  plugins: [{
    name: 'dcs-editor-homologacao',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        if (process.env.VITE_DCS_MODE !== 'homologacao') return html;
        for (const name of ['event-briefing','eventflow','event-pendencias','knowledge','event-overview','event-materials','agenda-control','task-collaboration','autoridades-integration','view-stability','meetings']) {
          const original = 'src="./src/'+name+'.js"';
          if (html.split(original).length !== 2) throw new Error('Entrada do módulo não localizada: '+name);
          html = html.replace(original, name==='event-materials'?'src="./src/event-files-only.js"':'src="./src/'+name+'-real.js"');
        }
        html=html.replace("'meeting','materiais','cal','his'","'meeting','cal','his'");
        const substitutions = [
          ["r==='agenda'&&!S.agLayoutChosen&&matchMedia('(max-width:600px)').matches", "r==='agenda'&&!S.agLayoutChosen"],
          ["body=S.vw==='dia'?\`<div class=\"ag-desktop-day\">", "body=S.vw==='dia'&&window.DCS_AGENDA_REAL?window.DCS_AGENDA_REAL.dailyAgenda(f,anchor):S.vw==='dia'?\`<div class=\"ag-desktop-day\">"],
          ['<details class="ag-filter-panel"', '${window.DCS_AGENDA_REAL?.agendaQuick(S)||""}<details class="ag-filter-panel"']
        ];
        substitutions.push(
          ["live(e)&&dailyIncludes(e,key)&&(S.cat==='all'||e.c===S.cat)", "live(e)&&dailyIncludes(e,key)&&(S.cat==='all'||e.c===S.cat)&&(!S.dashTeam||S.dashTeam==='all'||e.team===S.dashTeam)"],
          ["live(e)&&dailyIncludes(e,dk)).slice(0,3)", "live(e)&&dailyIncludes(e,dk)&&(!S.dashTeam||S.dashTeam==='all'||e.team===S.dashTeam)).slice(0,3)"],
          ['<div class="ch premium-agenda-head">', '${window.DCS_AGENDA_REAL?.dashboardTeam(S)||""}<div class="ch premium-agenda-head">'],
          ["<div id=\"ag\"></div>", '<div id="ag"></div><div id="dashboard-next"></div>'],
          ["kpis();agenda();tasks();feed();window.DCS_AGENDA_CONTROL?.renderPulse('#agenda-pulse')", "kpis();agenda();tasks();feed();const next=document.querySelector('#dashboard-next');if(next)next.innerHTML=window.DCS_AGENDA_REAL?.dashboardNext(E,S)||'';window.DCS_AGENDA_CONTROL?.renderPulse('#agenda-pulse')"],
          ["0.69.2 · Candidata à apresentação", "0.74.1 · Homologação"],
          ["<div id=\"agenda-pulse\"></div>", ""],
          ['<details class="card p" style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Informações complementares', '<div id="agenda-pulse"></div><details class="card p" style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Informações complementares']
        );
        substitutions.push(
          ["if(r==='tarefas'&&!S.taskLayout&&matchMedia('(max-width:600px)').matches)S.taskLayout='list';","if(r==='tarefas'){if(!S.taskLayout)S.taskLayout='list';if(S.tw==null){S.tw='my';S.onlyOpen=true;}}"],
          ['<div class="kb ops-board', '${window.DCS_TASKS?.taskQuick?.(T,S)||""}<div class="kb ops-board'],
          ["&&(!S.onlyOverdue||window.DCS_TASKS?.isOverdue(t)));return", "&&(!S.onlyOverdue||window.DCS_TASKS?.isOverdue(t))&&(window.DCS_TASKS?.taskExtraMatch?.(t,S)??true));return"],
          ["${l.map(t=>\`<div class=\"kt", "${(window.DCS_TASKS?.sortTasks?.(l)||l).map(t=>\`<div class=\"kt"],
          ["S.tw='all';S.tg='all';S.onlyOverdue=false;S.onlyOpen=false;S.focusTask=x.dataset.notifTask", "S.tw='all';S.tg='all';S.onlyOverdue=false;S.onlyOpen=false;S.taskSoon=false;S.taskPriority='all';S.focusTask=x.dataset.notifTask"],
          ["onlyOpen:key==='open',onlyOverdue:key==='overdue'", "onlyOpen:key==='open',onlyOverdue:key==='overdue',taskSoon:false,taskPriority:'all'"],
          ["S.onlyOpen=!S.onlyOpen;S.onlyOverdue=false;", "S.onlyOpen=!S.onlyOpen;S.onlyOverdue=false;S.taskSoon=false;"],
          ["S.onlyOverdue=!S.onlyOverdue;S.onlyOpen=false;", "S.onlyOverdue=!S.onlyOverdue;S.onlyOpen=false;S.taskSoon=false;"]
        );
        substitutions.push(
          ['function openNotif(){','function openNotif(){\n if(window.DCS_NOTICE_REAL){ov(window.DCS_NOTICE_REAL.render({notices:N,alerts:notificationAlerts(),filter:noticeFilter,team:noticeTeam,tasks:T}));return;}'],
          ["else if(g('data-open-notices')){noticeFilter='all';noticeTeam='all';openNotif()}","else if(g('data-open-notices')){noticeFilter=g('data-open-notices').dataset.tone==='alerts'?'alerts':'all';noticeTeam='all';openNotif()}"],
          ["DCS_BACKEND.markNotificationsRead().then(()=>openNotif())","DCS_BACKEND.markNotificationsRead().then(()=>{if(document.querySelector('.notice-real'))openNotif()})"],
          ['src="./src/task-collaboration-real.js"></script>','src="./src/task-collaboration-real.js"></script><script type="module" src="./src/notices-real.js"></script>']
        );
        substitutions.push(
          ["let pi=0,pr=[],palCategory='all';","let pi=0,pr=[],palCategory='all',palTotal=0;"],
          ["pr=globalSearchRank(rows,q,category,30);pi=0;palp()","const found=window.DCS_SEARCH_REAL?.search(rows,q,category,30);pr=found?.rows||globalSearchRank(rows,q,category,30);palTotal=found?.total??pr.length;pi=0;palp()"],
          ["list.innerHTML=pr.length?pr.map","list.innerHTML=pr.length&&window.DCS_SEARCH_REAL?window.DCS_SEARCH_REAL.renderRows(pr,pi,ic):pr.length?pr.map"],
          ["pr.length+(pr.length===30?' resultados exibidos (limite 30)':' resultado(s)')","pr.length+(palTotal>pr.length?' de '+palTotal+' resultados':' resultado(s)')+' nos registros consultados'"],
          ["onlyOpen:false,onlyOverdue:false,focusTask:x.task","onlyOpen:false,onlyOverdue:false,taskSoon:false,taskPriority:'all',focusTask:x.task"],
          ["placeholder=\"Buscar no HUB…\"","placeholder=\"Nome, evento, cargo, local ou documento…\""],
          ["palr('');\n}","palr('');const load=document.querySelector('[data-pal-load]');if(load&&window.DCS_KNOWLEDGE){const input=document.querySelector('#pq');window.DCS_KNOWLEDGE.ensureData().then(()=>{if(input?.isConnected)palr(input.value)}).catch(()=>{if(load.isConnected)load.textContent='Consulta parcial · consultar fontes'});}\n}"],
          ['src="./src/notices-real.js"></script>','src="./src/notices-real.js"></script><script type="module" src="./src/search-real.js"></script>']
        );
        substitutions.push(
          ["S.route=r;if(r==='agenda'", "if(!['agenda','eventos','reunioes','tarefas'].includes(r))window.DCS_VIEW_STABILITY?.leave?.(document.querySelector('#view'));S.route=r;if(r==='agenda'"],
          ["else if(x=g('data-go')){closeSb();location.hash=x.dataset.go;}","else if(x=g('data-go')){closeSb();if(document.querySelector('#ov')?.innerHTML)closeOv();if(x.dataset.go==='eventos'&&S.route==='eventos'){S.ev=null;S.jkFocus=null;rr();}else location.hash=x.dataset.go;}"]
        );
        substitutions.push(
          ["else if(tb==='tar')b='<div class=\"hd\" style=\"margin:13px 0\"><h3>Trabalho atribuído</h3><button class=\"btn pri\" data-nt=\"'+esc(e.id)+'\">+ Tarefa para uma pessoa</button></div>'+(tl.length?tl.map(t=>it(esc(t.t),esc(t.w||'Equipe')+' · '+ts(t))).join(''):'<p class=\"mu\">As tarefas do checklist são geradas após confirmação do gestor. Você também pode criar uma tarefa manual para uma pessoa agora.</p>');","else if(tb==='tar')b=window.DCS_EVENT_CENTER_REAL?.taskPanel(e,tl,S.role)||'<p class=\"mu\">Tarefas indisponíveis.</p>';"],
          ["${tb==='geral'?`<div class=\"hub-actions\" aria-label=\"Atalhos de preparação\" style=\"margin-bottom:8px;flex-wrap:wrap\"><button class=\"btn\" type=\"button\" data-sum-tab=\"detalhes\">${ic('book')}Resumo detalhado</button><button class=\"btn\" type=\"button\" data-sum-tab=\"pendencias\">${ic('clock')}Ver pendências</button></div><div class=\"event-file-shortcuts\" aria-label=\"Arquivos opcionais\">${['Script','Roteiro resumido','Nominatas','Prismas'].map(label=>`<button data-tb=\"docs\">${ic('folder')}<span>${label}</span></button>`).join('')}</div>`:''}","${tb==='geral'?(window.DCS_EVENT_CENTER_REAL?.summaryActions(e,tl,ic)||''):''}"],
          ["else if(x=g('data-tb')){S.tb=x.dataset.tb;rr()}","else if(x=g('data-tb')){S.tb=x.dataset.tb;S.jkFocus=null;rr();document.querySelector('.event-compact-nav [data-tb=\"'+S.tb+'\"]')?.focus({preventScroll:true});}"],
          ["src=\"./src/search-real.js\"></script>","src=\"./src/search-real.js\"></script><script type=\"module\" src=\"./src/event-center-real.js\"></script>"]
        );
        substitutions.push(
          ["const mainKeys=['geral','participantes','docs','chk','tar'],extraKeys=['pendencias','detalhes','gabinete','preps','meeting','cal','his'];","const mainKeys=['geral','participantes','docs','chk','tar','preps'],extraKeys=['pendencias','detalhes','gabinete','meeting','cal','his'];"],
          ["docs:'Arquivos',chk:'Execução',tar:'Tarefas'","docs:'Arquivos',chk:'Execução',tar:'Tarefas',preps:'Reuniões'"]
        );
        substitutions.push(
          ["const navGroups=[['Visão geral',['dashboard','dia','primeiros-passos','piloto']],['Operações',['agenda','controle-agenda','eventos','reunioes','tarefas','produtividade','relatorios','documentos']],['Conhecimento e contatos',['conhecimento','autoridades']],['Organização',['equipes','espacos','solicitantes','admin']]];\n$('#nav').innerHTML=navGroups.map(([label,keys])=>'<div class=\"nav-group-label tx\">'+label+'</div>'+keys.map(key=>{const [k,l,i]=NAV.find(n=>n[0]===key);return '<button class=\"nv\" data-go=\"'+k+'\" title=\"'+l+'\">'+ic(i)+'<span class=\"tx\">'+l+'</span></button>';}).join('')).join('');","const navGroups=[['Rotina de trabalho',['dashboard','agenda','eventos','tarefas','reunioes','documentos','autoridades','dia']],['Gestão e acompanhamento',['controle-agenda','produtividade','relatorios'],'check'],['Conhecimento e ajuda',['conhecimento','primeiros-passos','piloto'],'book'],['Organização',['equipes','espacos','solicitantes','admin'],'shield']];\nconst navShort={dashboard:'Início',agenda:'Agenda',eventos:'Eventos',documentos:'Arquivos',autoridades:'Autoridades SP',dia:'Operações do dia',conhecimento:'Wiki DCS'};\nfunction renderNavMenu(){\n const item=key=>{const [k,l,i]=NAV.find(n=>n[0]===key);return '<button class=\"nv\" type=\"button\" data-go=\"'+k+'\" title=\"'+esc(l)+'\">'+ic(i)+'<span class=\"tx\">'+esc(navShort[k]||l)+'</span></button>';};\n return navGroups.map(([label,keys,icon])=>icon?'<details class=\"nav-real-group\"><summary title=\"'+esc(label)+'\">'+ic(icon)+'<span class=\"tx\">'+esc(label)+'</span><span class=\"nav-real-chevron tx\" aria-hidden=\"true\">›</span></summary><div class=\"nav-real-items\">'+keys.map(item).join('')+'</div></details>':'<div class=\"nav-group-label tx\">'+esc(label)+'</div>'+keys.map(item).join('')).join('');\n}\n$('#nav').innerHTML=renderNavMenu();"],
          ["$('#bc').innerHTML='DCS HUB / <b>'+NAV.find(n=>n[0]===r)[1]+'</b>';closeSb();","const navAdmin=$('#nav [data-go=\"admin\"]');if(navAdmin)navAdmin.hidden=S.role!=='Administrador';const selectedNav=$('#nav .nv.on');const group=selectedNav?.closest('details.nav-real-group');if(group)group.open=true;$('#bc').innerHTML='DCS HUB / <b>'+NAV.find(n=>n[0]===r)[1]+'</b>';closeSb();"]
        );
        substitutions.push(
          ["['autoridades','Diretório de autoridades','users'],['admin'","['autoridades','Diretório de autoridades','users'],['colares','Controle de Colares','medal'],['admin'"],
          ["'reunioes','documentos','autoridades','dia']","'reunioes','documentos','autoridades','colares','dia']"],
          ["if(r==='autoridades'&&window.DCS_AUTORIDADES){window.DCS_AUTORIDADES.render();return}","if(r==='colares'){if(window.DCS_COLARES)window.DCS_COLARES.render();else v.innerHTML='<section class=\"card p\">Controle de Colares indisponível.</section>';return}if(r==='autoridades'&&window.DCS_AUTORIDADES){window.DCS_AUTORIDADES.render();return}"],
          ["src=\"./src/event-center-real.js\"></script>","src=\"./src/event-center-real.js\"></script><script type=\"module\" src=\"./src/colares-real.js\"></script>"]
        );
        substitutions.push(["const P={","const P={medal:'<circle cx=\"12\" cy=\"16\" r=\"5\"/><path d=\"m8 12-4-9h5l3 7 3-7h5l-4 9\"/>',"]);
        substitutions.push(
          ["['colares','Controle de Colares','medal'],['admin'","['colares','Controle de Colares','medal'],['mapa-assentos','Organizar Plenário JK','seats'],['admin'"],
          ["'autoridades','colares','dia']","'autoridades','colares','mapa-assentos','dia']"],
          ["if(r==='colares'){","if(r==='mapa-assentos'){if(window.DCS_GALLERY_REAL)window.DCS_GALLERY_REAL.render();else v.innerHTML='<section class=\"card p\">Mapa de assentos indisponível.</section>';return}if(r==='colares'){"],
          ["src=\"./src/colares-real.js\"></script>","src=\"./src/colares-real.js\"></script><script type=\"module\" src=\"./src/gallery-real.js\"></script>"],
          ["const P={medal:","const P={seats:'<rect x=\"3\" y=\"4\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"14\" y=\"4\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"2\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"2\"/>',medal:"]
        );
        substitutions.push(["src=\"./src/gallery-real.js\"></script>","src=\"./src/gallery-v3-hub.js\"></script>"]);
        for (const [before,after] of substitutions) {
          const expected=before.startsWith('kpis();agenda();tasks();feed();')||before==="onlyOpen:key==='open',onlyOverdue:key==='overdue'"?2:1;
          if (html.split(before).length!==expected+1) throw new Error('Entrada da agenda não localizada: '+before);
          html=html.replaceAll(before,after);
        }
        return html;
      }
    }
  }]
});
