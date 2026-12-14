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

async function tryMany(urls){
  for(const url of urls){
    try{
      const r = await axios.get(url, {timeout:20000, headers: HEADERS});
      return { success_url: url, data: r.data };
    }catch(e){}
  }
  return { error: 'Semua gagal', urls };
}

app.get('/', (req,res)=>res.send('Anichan V9 - SEARCH DAH JADI!'));

app.get('/api/search/:q', async (req,res)=>{
  const q = encodeURIComponent(req.params.q);
  res.json(await tryMany([`${SANKA}/anime/search/${q}`, `${SANKA}/anime/otakudesu/search/${q}`]));
});

app.get('/api/anime/:slug', async (req,res)=>{
  const s = req.params.slug;
  res.json(await tryMany([`${SANKA}/anime/detail/${s}`, `${SANKA}/anime/otakudesu/detail/${s}`, `${SANKA}/anime/otakudesu/detail/${s}-sub-indo`]));
});

app.get('/api/episode/:slug', async (req,res)=>{
  const s = req.params.slug;
  res.json(await tryMany([`${SANKA}/anime/episode/${s}`, `${SANKA}/anime/otakudesu/episode/${s}`]));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
