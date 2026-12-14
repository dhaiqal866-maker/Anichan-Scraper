const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';

app.get('/', (req,res)=>res.send('Anichan V9 - dah betul'));

app.get('/api/test', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/samehadaku/home`, {timeout:15000});
    res.json({ok:true, status:r.status, sample: JSON.stringify(r.data).slice(0,500)});
  }catch(e){ res.json({ok:false, error:e.message}); }
});

// Step 1: Cari anime, dapatkan list episod sebenar
app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/samehadaku/detail/${req.params.slug}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, status:e.response?.status, data:e.response?.data}); }
});

// Step 2: Episod - auto cari anime slug dulu
app.get('/api/episode/:slug', async (req,res)=>{
  const fullSlug = req.params.slug;
  // Buang bahagian -episode-... untuk dapat anime slug
  // cth: kusuriya-no-hitorigoto-s3-episode-1-sub-indo -> kusuriya-no-hitorigoto-s3
  let animeSlug = fullSlug.split('-episode-')[0];
  try{
    // 1. Ambik detail anime
    const detailRes = await axios.get(`${SANKA}/anime/samehadaku/detail/${animeSlug}`, {timeout:20000});
    const detail = detailRes.data;
    const detailStr = JSON.stringify(detail);
    // 2. Cari episod yang match dalam detail tu
    // Cuba cari slug episod sebenar dalam detail
    const epMatches = [...detailStr.matchAll(/"slug"\s*:\s*"([^"]*episode[^"]*)"/g)].map(m=>m[1]);
    const epUrls = [...detailStr.matchAll(/"url"\s*:\s*"([^"]*episode[^"]*)"/g)].map(m=>m[1]);
    let targetEpSlug = epMatches.find(s=>s.includes(fullSlug)) || epMatches[0] || '';
    // Kalau tak jumpa, cuba terus dengan fullSlug
    if(!targetEpSlug) targetEpSlug = fullSlug;

    // 3. Ambik episod sebenar
    const epRes = await axios.get(`${SANKA}/anime/samehadaku/episode/${targetEpSlug}`, {timeout:20000});
    return res.json({ animeSlug, found_episodes: epMatches.slice(0,10), used_slug: targetEpSlug, data: epRes.data });
  }catch(e){
    return res.json({ error: e.message, animeSlug, tried: `${SANKA}/anime/samehadaku/detail/${animeSlug}`, detail_error: e.response?.data });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
