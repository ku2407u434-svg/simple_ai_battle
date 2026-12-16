import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import aiRoutes from './routes/ai.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'asha-voice-server',
    groqConfigured: Boolean(process.env.GROQ_API_KEY),
  });
});

app.use('/api', aiRoutes);

// Serve built React app in production
const distDir = path.join(rootDir, 'dist');
app.use(express.static(distDir));
app.get('/{*splat}', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) res.status(404).send('Run `npm run build` first or use Vite dev server.');
  });
});

app.listen(PORT, () => {
  console.log(`ASHA Voice server listening on http://localhost:${PORT}`);
});
