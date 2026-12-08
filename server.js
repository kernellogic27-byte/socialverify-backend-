const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;

app.use(cors(FRONTEND_ORIGIN ? { origin: FRONTEND_ORIGIN } : {}));
app.use(express.json({ limit: '20kb' }));
app.use('/assets', express.static(path.join(__dirname, 'public')));

// Demo storage only: records reset whenever this server restarts.
const campaigns = new Map();
const events = new Map();
const allowedPlatforms = new Set(['WhatsApp', 'Facebook', 'TikTok', 'Instagram', 'X', 'Snapchat', 'Telegram', 'Google']);

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'SocialVerify API' }));

app.post('/api/campaigns', (req, res) => {
  const platform = String(req.body?.platform || '');
  if (!allowedPlatforms.has(platform)) return res.status(400).json({ error: 'Choose a supported platform.' });
  const id = crypto.randomBytes(6).toString('hex');
  const campaign = { id, platform, createdAt: new Date().toISOString() };
  campaigns.set(id, campaign);
  events.set(id, { click: 0, demo: 0 });
  res.status(201).json({ ...campaign, url: `${BASE_URL}/s/${id}` });
});

app.get('/api/campaigns', (_req, res) => {
  res.json([...campaigns.values()].map(c => ({ ...c, ...(events.get(c.id) || { click: 0, demo: 0 }) })));
});

app.get('/api/campaigns/:id', (req, res) => {
  const campaign = campaigns.get(req.params.id);
  if (!campaign) return res.status(404).json({ error: 'Campaign not found.' });
  res.json({ ...campaign, ...(events.get(campaign.id) || { click: 0, demo: 0 }) });
});

app.post('/api/events/:id', (req, res) => {
  const record = events.get(req.params.id);
  if (!record) return res.status(404).json({ error: 'Campaign not found.' });
  const type = req.body?.type;
  if (!['click', 'demo'].includes(type)) return res.status(400).json({ error: 'Event type must be click or demo.' });
  record[type] += 1;
  res.json({ ok: true, counts: record });
});

app.get('/s/:id', (req, res) => {
  if (!campaigns.has(req.params.id)) return res.status(404).send('Campaign not found.');
  res.sendFile(path.join(__dirname, 'public', 'simulation.html'));
});

app.listen(PORT, () => console.log(`SocialVerify API running on port ${PORT}`));
