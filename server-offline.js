// server-offline.js - PategSales OFFLINE version
// No PostgreSQL needed. Saves to prospects.json
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'prospects.json');

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Load / Save helpers
function loadProspects() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) { console.log('Load error:', e.message); }
  return [];
}
function saveProspects(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, mode: 'offline', count: loadProspects().length });
});

// Get all prospects
app.get('/api/prospects', (req, res) => {
  res.json(loadProspects());
});

// Add one prospect
app.post('/api/prospects', (req, res) => {
  const list = loadProspects();
  const p = { id: Date.now().toString(), ...req.body, updated_at: new Date().toISOString() };
  list.push(p);
  saveProspects(list);
  res.json(p);
});

// Sync - upsert from phone (offline -> server)
app.post('/api/sync', (req, res) => {
  const incoming = Array.isArray(req.body) ? req.body : req.body.prospects || [];
  let list = loadProspects();
  let added = 0, updated = 0;

  for (const p of incoming) {
    const idx = list.findIndex(x => x.id === p.id || (x.phone && x.phone === p.phone && x.business === p.business));
    if (idx === -1) { list.push(p); added++; }
    else { list[idx] = { ...list[idx], ...p }; updated++; }
  }
  saveProspects(list);
  res.json({ ok: true, mode: 'offline', added, updated, total: list.length });
});












// FIND PROSPECTS v3
app.get('/api/find-prospects', async (req,res)=>{
  const q=(req.query.q||'restaurant').toLowerCase(), city=req.query.city||'Port Harcourt';
  const map={restaurant:'amenity=restaurant',hotel:'tourism=hotel',school:'amenity=school',salon:'shop=hairdresser',pharmacy:'amenity=pharmacy',clinic:'amenity=clinic'};
  const tag=map[q]||'amenity='+q;
  try{
    const g=await (await fetch('https://nominatim.openstreetmap.org/search?format=json&q='+encodeURIComponent(city)+'&limit=1',{headers:{'User-Agent':'PategSales/1.0'}})).json();
    if(!g[0]) return res.json([]);
    const query='[out:json][timeout:20];(node['+tag+']["name"](around:15000,'+g[0].lat+','+g[0].lon+');way['+tag+']["name"](around:15000,'+g[0].lat+','+g[0].lon+'););out center 40;';
    const d=await (await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:query})).json();
    res.json((d.elements||[]).map(el=>({business:el.tags.name,phone:(el.tags.phone||el.tags['contact:phone']||'').replace(/[\s+\-()]/g,'').replace(/^0/,'234'),address:city,category:q,status:'New'})));
  }catch(e){res.status(500).json({error:e.message})}
});
app.get('*',(req,res)=>{res.sendFile(require('path').join(__dirname,'public','index.html'))});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`PategSales OFFLINE http://127.0.0.1:${PORT}`);
  console.log(`Mode: offline, no PostgreSQL needed`);
});
