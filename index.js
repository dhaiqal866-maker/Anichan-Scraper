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

app.get('/', (req,res)=>res.send('Anichan V9 - dah jumpa animeId'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

app.get('/api/anime/:slug', async (req,res)=>{
  const s = req.params.slug;
  const tries = [
    `${SANKA}/anime/anime/${s}`,
    `${SANKA}/anime/otakudesu/anime/${s}`,
    `${SANKA}/anime/detail/${s}`,
    `${SANKA}/anime/otakudesu/detail/${s}`,
    `${SANKA}/anime/anime/detail/${s}`,
  ];
  for(const url of tries){
    try{
      const r = await axios.get(url, {timeout:20000, headers: HEADERS});
      if(JSON.stringify(r.data).includes('Miana')) continue;
      if(JSON.stringify(r.data).includes('salah endpoint')) continue;
      return res.json({ success_url: url, data: r.data });
    }catch(e){}
  }
  res.json({ error: 'detail masih gagal', tried: tries });
});

app.get('/api/episode/:slug', async (req,res)=>{
  const s = req.params.slug;
  const tries = [
    `${SANKA}/anime/episode/${s}`,
    `${SANKA}/anime/otakudesu/episode/${s}`,
    `${SANKA}/anime/anime/episode/${s}`,
  ];
  for(const url of tries){
    try{
      const r = await axios.get(url, {timeout:20000, headers: HEADERS});
      if(JSON.stringify(r.data).includes('Miana')) continue;
      return res.json({ success_url: url, data: r.data });
    }catch(e){}
  }
  res.json({ error: 'episode gagal', tried: tries });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
