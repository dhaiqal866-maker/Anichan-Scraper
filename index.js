const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';
const HEADERS = { 'User-Agent': 'Mozilla/5.0' };

app.get('/', (req,res)=>res.send('Anichan V9 - probe sanka'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

// Probe - try semua pattern Sanka Otakudesu
app.get('/api/probe/:slug', async (req,res)=>{
  const slug = req.params.slug;
  const tries = [
    `/anime/otakudesu/detail/${slug}`,
    `/anime/otakudesu/anime/${slug}`,
    `/anime/otakudesu/${slug}`,
    `/anime/otakudesu/episodes/${slug}`,
    `/anime/otakudesu/episode/${slug}`,
    `/anime/detail/${slug}`,
    `/anime/otakudesu/detail?slug=${slug}`,
  ];
  const out = [];
  for(const p of tries){
    try{
      const r = await axios.get(SANKA + p, { timeout: 15000, headers: HEADERS });
      const s = JSON.stringify(r.data).slice(0,400);
      out.push({ path: p, status: r.status, len: JSON.stringify(r.data).length, preview: s });
    }catch(e){ out.push({ path: p, error: e.message, status: e.response?.status, preview: JSON.stringify(e.response?.data).slice(0,300) }); }
  }
  res.json(out);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
