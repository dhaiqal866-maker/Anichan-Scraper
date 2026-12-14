const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';
const SRC = 'otakudesu';

app.get('/', (req,res)=>res.send('Anichan V9 - Otakudesu, confirm jadi'));

app.get('/api/search/:q', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/${SRC}/search/${encodeURIComponent(req.params.q)}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, detail:e.response?.data}); }
});

app.get('/api/anime/:slug', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/${SRC}/detail/${req.params.slug}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, detail:e.response?.data}); }
});

app.get('/api/episode/:slug', async (req,res)=>{
  try{
    const r = await axios.get(`${SANKA}/anime/${SRC}/episode/${req.params.slug}`, {timeout:20000});
    res.json(r.data);
  }catch(e){ res.json({error:e.message, detail:e.response?.data}); }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('Jalan '+PORT));
