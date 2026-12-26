/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { compileLatexWithPdflatex } from './server/compileLatex.js';

/**
 * Vite dev middleware plugin so `npm run dev` serves POST /api/compile
 * directly using the same local pdflatex helper as `server/index.js`.
 */
function localLatexCompilePlugin(): Plugin {
  return {
    name: 'local-latex-compile',
    configureServer(server) {
      server.middlewares.use('/api/health', (_req, res) => {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, compiler: 'pdflatex' }));
      });

      server.middlewares.use('/api/compile', (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', async () => {
          try {
            const raw = Buffer.concat(chunks).toString('utf8');
            const parsed = JSON.parse(raw || '{}') as { tex?: string };
            const result = await compileLatexWithPdflatex(parsed.tex ?? '');
            res.statusCode = result.ok ? 200 : 422;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: false,
                errors: [
                  {
                    line: null,
                    message:
                      err instanceof Error ? err.message : 'Invalid compile request.',
                  },
                ],
                log: '',
              }),
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localLatexCompilePlugin()],
  server: {
    proxy: {
      // Optional standalone Express backend (when VITE_API_BASE_URL is empty
      // and running via `vite preview` + `npm run server`).
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
