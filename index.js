const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';
const JIKAN = 'https://api.jikan.moe/v4';

app.get('/', (req,res)=>res.send('Anichan V10 - Jikan final'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

// Detail - pakai Jikan, bukan Sanka / Otakudesu
app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const q = req.params.slug.replace(/-sub-indo/g,'').replace(/-/g,' ');
    const s = await axios.get(`${JIKAN}/anime`, { params:{ q, limit: 3 }, timeout: 20000 });
    const a = s.data.data[0];
    if(!a) return res.json({ error: 'Tak jumpa kat Jikan: '+q });
    const eps = await axios.get(`${JIKAN}/anime/${a.mal_id}/episodes`, { params:{ page: 1 }, timeout: 20000 });
    const base = req.params.slug.replace(/-sub-indo/g,'');
    const episodes = (eps.data.data || []).map(e => ({
      episode: `Episode ${e.episode}`,
      slug: `${base}-episode-${e.episode}-sub-indo`,
      otakudesu_url: `https://otakudesu.show/episode/${base}-episode-${e.episode}-sub-indo/`,
      title: e.title || ''
    }));
    res.json({
      title: a.title_english || a.title,
      image: a.images?.jpg?.large_image_url,
      synopsis: a.synopsis,
      score: a.score,
      status: a.status,
      total: episodes.length,
      episodes
    });
  }catch(e){ res.json({error:e.message}); }
});

// Episode - bagi link Otakudesu terus, tak scrape
app.get('/api/episode/:slug', async (req,res)=>{
  res.json({
    slug: req.params.slug,
    otakudesu_url: `https://otakudesu.show/episode/${req.params.slug}/`,
    note: 'Buka link ni kat browser untuk tengok video'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
