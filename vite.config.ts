import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function spa404FallbackPlugin(basePath: string): Plugin {
  return {
    name: 'inc-spa-404-fallback',
    closeBundle() {
      const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
      const outDir = path.resolve(process.cwd(), 'dist');
      if (!fs.existsSync(outDir)) return;
      const html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>Incrementales — Redirigiendo...</title>
    <script>
      (function () {
        var target = window.location.pathname + window.location.search + window.location.hash;
        try {
          window.sessionStorage.setItem('inc_spa_redirect', target);
        } catch (e) {}
        window.location.replace(${JSON.stringify(normalizedBase)});
      })();
    </script>
  </head>
  <body></body>
</html>
`;
      fs.writeFileSync(path.join(outDir, '404.html'), html, 'utf8');
    },
  };
}

export default defineConfig(() => {
  const base = process.env.VITE_BASE_PATH ?? '/';
  return {
    base,
    plugins: [react(), tailwindcss(), spa404FallbackPlugin(base)],
    build: {
      target: 'es2022',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('break_eternity.js')) {
                return 'bignum-vendor';
              }
              if (id.includes('@radix-ui')) {
                return 'radix-vendor';
              }
              if (
                id.includes('/react/') ||
                id.includes('/react-dom/') ||
                id.includes('/react-router/')
              ) {
                return 'react-vendor';
              }
            }
            return undefined;
          },
        },
      },
    },
  };
});
