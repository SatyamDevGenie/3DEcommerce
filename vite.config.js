import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';

// Lists public/models/*.glb for the app, so it never requests a file that isn't there.
const ID = 'virtual:models', RID = '\0' + ID;
const modelList = () => ({
  name: 'model-list',
  resolveId: id => (id === ID ? RID : null),
  load: id => (id === RID ? `export default ${JSON.stringify(fs.existsSync('public/models') ? fs.readdirSync('public/models').filter(f => f.endsWith('.glb')).map(f => f.slice(0, -4)) : [])}` : null),
  configureServer(server) {
    const refresh = f => {
      if (!f.endsWith('.glb')) return;
      const m = server.moduleGraph.getModuleById(RID);
      if (m) server.moduleGraph.invalidateModule(m);
      server.ws.send({ type: 'full-reload' });
    };
    server.watcher.on('add', refresh).on('unlink', refresh);
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), modelList()],
  server: { host: true },
  preview: { host: true },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: id => (/node_modules[\\/]three[\\/]/.test(id) ? 'three' : undefined) } },
  },
});
