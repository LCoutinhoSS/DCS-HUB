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
        for (const [before,after] of substitutions) {
          if (html.split(before).length!==2) throw new Error('Entrada da agenda não localizada: '+before);
          html=html.replace(before,after);
        }
        return html;
      }
    }
  }]
});
