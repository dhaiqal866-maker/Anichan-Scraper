const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');
const app = express();
app.use(cors());

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
  'Referer': 'https://otakudesu.show/'
};
const SANKA = 'https://www.sankavollerei.web.id';

app.get('/', (req,res)=>res.send('Anichan V9 - fix selector'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/search/${encodeURIComponent(req.params.q)}`, {timeout:20000, headers: HEADERS});
    res.json(r.data);
  }catch(e){ res.json({error:e.message}); }
});

app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const url = `https://otakudesu.show/anime/${req.params.slug}/`;
    const { data } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
    const $ = cheerio.load(data);
    const title = $('h1').first().text().trim() || $('title').text().trim();
    const episodes = [];
    const seen = new Set();
    // Cari SEMUA link yang ada /episode/ - tak kira class apa
    $('a').each((i,el)=>{
      const href = $(el).attr('href') || '';
      if(href.includes('/episode/') && !seen.has(href)){
        seen.add(href);
        const text = $(el).text().trim().replace(/\s+/g,' ').slice(0,100);
        const epSlug = href.split('/episode/')[1]?.replace(/\//g,'') || href;
        episodes.push({ text, slug: epSlug, url: href });
      }
    });
    res.json({ title, source: url, total: episodes.length, episodes });
  }catch(e){ res.json({error:e.message, status:e.response?.status}); }
});

app.get('/api/episode/:slug', async (req,res)=>{
  try{
    const url = `https://otakudesu.show/episode/${req.params.slug}/`;
    const { data } = await axios.get(url, { headers: HEADERS, timeout: 20000 });
    const $ = cheerio.load(data);
    let video_url = $('iframe').first().attr('src') || '';
    // Cari semua iframe jugak
    const iframes = [];
    $('iframe').each((i,el)=>{ if($(el).attr('src')) iframes.push($(el).attr('src')); });
    res.json({ title: $('title').text().trim(), video_url, iframes, source: url });
  }catch(e){ res.json({error:e.message, status:e.response?.status}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
