const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/html, */*',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': 'https://www.sankavollerei.web.id/anime',
  'Origin': 'https://www.sankavollerei.web.id'
};

app.get('/', (req,res)=>res.send('Anichan V9 - anti bot fix'));

app.get('/api/search/:q', async (req,res)=>{
  const q = req.params.q;
  const tries = [
    `${SANKA}/anime/otakudesu/search/${encodeURIComponent(q)}`,
    `${SANKA}/anime/otakudesu/search?q=${encodeURIComponent(q)}`,
    `${SANKA}/anime/otakudesu/search?query=${encodeURIComponent(q)}`,
    `${SANKA}/anime/search/${encodeURIComponent(q)}`,
  ];
  const results = [];
  for (const url of tries) {
    try {
      const r = await axios.get(url, { timeout: 20000, headers: HEADERS });
      return res.json({ success_url: url, data: r.data });
    } catch(e) {
      results.push({ url, status: e.response?.status, msg: e.response?.data?.message || e.message });
    }
  }
  res.json({ error: 'Semua cara kena block', tries: results });
});

app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/otakudesu/detail/${req.params.slug}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, detail:e.response?.data}); }
});

app.get('/api/episode/:slug', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/otakudesu/episode/${req.params.slug}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, detail:e.response?.data}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
