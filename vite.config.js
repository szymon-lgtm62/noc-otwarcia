import { existsSync, readdirSync } from 'node:fs';

// The recordings that are in the folder: nobody has to write a list by hand (src/radio.js asks for it, docs/GLOSY.md)
const FOLDER = new URL('public/assets/voice/', import.meta.url), LIST = 'assets/voice/index.json';
const list = () => JSON.stringify(existsSync(FOLDER) ? readdirSync(FOLDER).filter((f) => /\.(mp3|m4a|wav)$/i.test(f)) : []);
const voices = {
  name: 'voices',
  generateBundle() { this.emitFile({ type: 'asset', fileName: LIST, source: list() }); },
  configureServer(s) { s.middlewares.use((q, r, next) => { if (!q.url.split('?')[0].endsWith(LIST)) return next(); r.setHeader('Content-Type', 'application/json'); r.end(list()); }); },
};

// three.js alone is ~530 kB (131 kB gzip), fine for this game
export default { base: '/noc-otwarcia/', plugins: [voices], build: { target: ['safari15', 'chrome100'], chunkSizeWarningLimit: 1000 } };
