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
        const original = 'src="./src/event-briefing.js"';
        if (html.split(original).length !== 2) throw new Error('Entrada do editor de eventos não localizada');
        return html.replace(original, 'src="./src/event-briefing-real.js"');
      }
    }
  }]
});
