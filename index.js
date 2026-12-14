const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': 'https://otakudesu.show/'
};

app.get('/', (req,res)=>res.send('Anichan V9 - debug html'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

// Debug - tengok Otakudesu bagi apa sebenarnya
app.get('/api/debug/:slug', async (req,res)=>{
  const urls = [
    `https://otakudesu.show/anime/${req.params.slug}/`,
    `https://otakudesu.best/anime/${req.params.slug}/`,
    `https://otakudesu.cloud/anime/${req.params.slug}/`,
  ];
  const out = [];
  for(const url of urls){
    try{
      const { data, status } = await axios.get(url, { headers: HEADERS, timeout: 20000, maxRedirects: 5 });
      out.push({ url, status, len: data.length, snippet: data.slice(0,1000), has_episode: data.includes('/episode/'), has_cloudflare: data.includes('Cloudflare') || data.includes('cf-challenge') });
    }catch(e){ out.push({ url, error: e.message, status: e.response?.status }); }
  }
  res.json(out);
});

app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const url = `https://otakudesu.show/anime/${req.params.slug}/`;
    const { data } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
    const $ = cheerio.load(data);
    const episodes = [];
    $('a').each((i,el)=>{
      const href = $(el).attr('href') || '';
      if(href.includes('/episode/')) episodes.push({ text: $(el).text().trim().slice(0,100), slug: href.split('/episode/')[1]?.replace(/\//g,''), url: href });
    });
    res.json({ title: $('title').text().trim(), total: episodes.length, episodes });
  }catch(e){ res.json({error:e.message}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
