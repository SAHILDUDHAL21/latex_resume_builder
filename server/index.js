import express from 'express';
import { compileLatexWithPdflatex } from './compileLatex.js';

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(express.json({ limit: '512kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, compiler: 'pdflatex' });
});

app.post('/api/compile', async (req, res) => {
  const { tex } = req.body ?? {};
  const result = await compileLatexWithPdflatex(tex);
  res.status(result.ok ? 200 : 422).json(result);
});

app.listen(PORT, () => {
  console.log(`LaTeX compiler server listening on http://localhost:${PORT}`);
});
