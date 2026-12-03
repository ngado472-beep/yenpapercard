import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { seedIfEmpty } from './seed.js';
import { attachAuth } from './auth.js';
import authRoutes from './routes/auth.js';
import publicRoutes from './routes/public.js';
import eventRoutes from './routes/events.js';
import adminRoutes from './routes/admin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);

seedIfEmpty();

app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(attachAuth);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'YÊN Paper & Card API' });
});

app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);

const distDir = path.resolve(__dirname, '../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`YÊN Paper & Card server running at http://localhost:${PORT}`);
});
