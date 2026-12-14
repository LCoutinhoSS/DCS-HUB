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
        for (const name of ['event-briefing','eventflow','event-pendencias','event-materials']) {
          const original = 'src="./src/'+name+'.js"';
          if (html.split(original).length !== 2) throw new Error('Entrada do módulo não localizada: '+name);
          html = html.replace(original, 'src="./src/'+name+'-real.js"');
        }
        return html;
      }
    }
  }]
});
