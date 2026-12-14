const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
const app = express();
app.use(cors());

app.get('/', (req, res) => res.send('Anichan Scraper hidup!'));

app.get('/api/episode/:slug', async (req, res) => {
  try {
    const url = `https://samehadaku.care/${req.params.slug}/`;
    const { data } = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const $ = cheerio.load(data);
    // Ni contoh je, nanti kita betulkan selector ikut site sebenar
    const title = $('h1').text().trim();
    res.json({ title, source: url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Jalan kat ' + PORT));
