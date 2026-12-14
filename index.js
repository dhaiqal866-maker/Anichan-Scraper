const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();
app.use(cors());
const SANKA = 'https://www.sankavollerei.web.id';

app.get('/', (req,res)=>res.send('probe2'));

app.get('/api/probe2/:slug', async (req,res)=>{
  const base = req.params.slug.replace('-sub-indo','');
  const sources = ['otakudesu','otakudesu-best','otakudesu-show','otaku','otakudesu_best'];
  const slugs = [req.params.slug, base, base+'-sub-indo'];
  const out = [];
  for(const src of sources){
    for(const sl of slugs){
      const p = `/anime/${src}/detail/${sl}`;
      try{
        const r = await axios.get(SANKA + p, { timeout: 12000 });
        out.push({ path: p, status: r.status, len: JSON.stringify(r.data).length, preview: JSON.stringify(r.data).slice(0,300) });
      }catch(e){ out.push({ path: p, status: e.response?.status, error: JSON.stringify(e.response?.data).slice(0,200) }); }
    }
  }
  res.json(out);
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log('jalan'));
