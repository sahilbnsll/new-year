import { defineConfig } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
/* the loading picture goes straight into the page, so it is there before anything else has to arrive */
const first = { name: 'first-picture', transformIndexHtml: { order: 'pre', handler: h => h.replace('<!-- first -->', () => `<style>${readFileSync('src/first/first.css', 'utf8')}</style>`).replace('<!-- paper -->', () => `<script>${readFileSync('src/first/first.js', 'utf8')}</script>`) }, handleHotUpdate({ file, server }) { if (/src.first/.test(file)) server.ws.send({ type: 'full-reload' }); } };
/* while developing: when a model has changed, the page works out its soft shade again and hands it over to be kept */
const shade = { name: 'keep-shade', apply: 'serve', configureServer(s) { s.middlewares.use('/__shade', (q, r) => { const b = []; q.on('data', c => b.push(c)); q.on('end', () => { const t = Buffer.concat(b).toString(); if (q.method === 'POST' && t.startsWith('{"head"')) writeFileSync('public/shade.json', t); r.end(); }); }); } };
export default defineConfig({ base: './', plugins: [first, shade], build: { target: 'es2022', chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 } });
