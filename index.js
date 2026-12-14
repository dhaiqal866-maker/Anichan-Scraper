const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';
const KITSU = 'https://kitsu.io/api/edge';

app.get('/', (req,res)=>res.send('Anichan V11 - Kitsu final'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const q = req.params.slug.replace(/-sub-indo/g,'').replace(/-/g,' ');
    const s = await axios.get(`${KITSU}/anime`, { params:{ 'filter[text]': q, 'page[limit]': 3 }, timeout: 20000, headers:{ 'Accept': 'application/vnd.api+json' } });
    const a = s.data.data[0];
    if(!a) return res.json({ error: 'Tak jumpa: '+q });
    const attr = a.attributes;
    const base = req.params.slug.replace(/-sub-indo/g,'');
    const totalEp = attr.episodeCount || 12;
    const episodes = [];
    for(let i=1;i<=totalEp;i++){
      episodes.push({
        episode: `Episode ${i}`,
        slug: `${base}-episode-${i}-sub-indo`,
        otakudesu_url: `https://otakudesu.show/episode/${base}-episode-${i}-sub-indo/`
      });
    }
    res.json({
      title: attr.canonicalTitle || attr.titles?.en_jp,
      image: attr.posterImage?.large,
      synopsis: attr.synopsis,
      score: attr.averageRating,
      status: attr.status,
      total: episodes.length,
      episodes
    });
  }catch(e){ res.json({error:e.message}); }
});

app.get('/api/episode/:slug', async (req,res)=>{
  res.json({ slug: req.params.slug, otakudesu_url: `https://otakudesu.show/episode/${req.params.slug}/` });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
