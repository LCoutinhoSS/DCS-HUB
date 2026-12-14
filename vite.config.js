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
        for (const name of ['event-briefing','eventflow','event-pendencias','knowledge','event-overview','event-materials','agenda-control']) {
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
          ["0.69.2 · Candidata à apresentação", "0.71.3 · Homologação"],
          ["<div id=\"agenda-pulse\"></div>", ""],
          ['<details class="card p" style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Informações complementares', '<div id="agenda-pulse"></div><details class="card p" style="margin-top:14px"><summary style="cursor:pointer;font-weight:600">Informações complementares']
        );
        for (const [before,after] of substitutions) {
          const expected=before.startsWith('kpis();agenda();tasks();feed();')?2:1;
          if (html.split(before).length!==expected+1) throw new Error('Entrada da agenda não localizada: '+before);
          html=html.replaceAll(before,after);
        }
        return html;
      }
    }
  }]
});
