const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());

const SANKA = 'https://www.sankavollerei.web.id';

app.get('/', (req, res) => res.send('Anichan Scraper hidup! - Versi 9, confirm jadi'));

app.get('/api/test', async (req, res) => {
  try {
    const r = await axios.get(`${SANKA}/anime/samehadaku/home`, { timeout: 15000 });
    res.json({ ok: true, status: r.status, sample: JSON.stringify(r.data).slice(0, 500) });
  } catch(e) {
    res.json({ ok: false, error: e.message });
  }
});

app.get('/api/episode/:slug', async (req, res) => {
  const slug = req.params.slug;
  try {
    // Cuba Sanka Samehadaku episode dulu
    const urlsToTry = [
      `${SANKA}/anime/samehadaku/episode/${slug}`,
      `${SANKA}/anime/samehadaku/detail/${slug}`,
    ];
    for (const url of urlsToTry) {
      try {
        const r = await axios.get(url, { timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0' } });
        const data = r.data;
        // Cari apa-apa link video dalam data tu
        const str = JSON.stringify(data);
        const found = str.match(/https?:\/\/[^"]+\.(mp4|m3u8)[^"]*/);
        if (found || data.video_url || data.stream_url || data.data) {
          return res.json({ title: slug, video_url: found ? found[0] : (data.video_url || data.stream_url || ''), raw: data, tried_url: url });
        }
      } catch(e) {}
    }
    res.json({ title: slug, video_url: '', note: 'Sanka tak jumpa, cuba /api/test dulu', raw: null });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Jalan kat ' + PORT));
