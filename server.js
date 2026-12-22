require('dotenv').config();
const express=require('express'),path=require('path'),cors=require('cors');
const app=express(); app.use(cors()); app.use(express.json({limit:'2mb'}));
app.use(express.static(path.join(__dirname,'public')));
let pool=null;
if(process.env.DATABASE_URL){ const {Pool}=require('pg'); pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL.includes('localhost')?false:{rejectUnauthorized:false}}); }
app.get('/api/health',async(req,res)=>{ let db=false; if(pool){try{await pool.query('SELECT 1');db=true}catch(e){}} res.json({ok:true,db,offline:!db}) });
app.get('/api/prospects',async(req,res)=>{ if(!pool) return res.json([]); try{const r=await pool.query('SELECT * FROM prospects ORDER BY updated_at DESC');res.json(r.rows)}catch(e){res.status(500).json({error:e.message})} });
app.post('/api/sync',async(req,res)=>{ if(!pool) return res.json({ok:false,offline:true});
 const list=req.body.prospects||[]; const c=await pool.connect();
 try{ await c.query('BEGIN');
  for(const p of list){ await c.query(`INSERT INTO prospects(id,business,owner,phone,whatsapp,email,category,area,address,website,has_website,status,priority,notes,follow_up,last_contact,deal_value,updated_at)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,now())
   ON CONFLICT(id) DO UPDATE SET business=EXCLUDED.business,owner=EXCLUDED.owner,phone=EXCLUDED.phone,whatsapp=EXCLUDED.whatsapp,email=EXCLUDED.email,category=EXCLUDED.category,area=EXCLUDED.area,address=EXCLUDED.address,website=EXCLUDED.website,has_website=EXCLUDED.has_website,status=EXCLUDED.status,priority=EXCLUDED.priority,notes=EXCLUDED.notes,follow_up=EXCLUDED.follow_up,last_contact=EXCLUDED.last_contact,deal_value=EXCLUDED.deal_value,updated_at=now()`,
   [p.id,p.business,p.owner||'',p.phone||'',p.whatsapp||p.phone||'',p.email||'',p.category||'',p.area||'',p.address||'',p.website||'',!!p.has_website,p.status||'New',p.priority||'Medium',p.notes||'',p.follow_up||null,p.last_contact||null,p.deal_value||0]); }
  await c.query('COMMIT'); res.json({ok:true,synced:list.length});
 }catch(e){await c.query('ROLLBACK');res.status(500).json({error:e.message})}finally{c.release()} });
app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'public/index.html')));
const PORT=process.env.PORT||3000; app.listen(PORT,()=>console.log('PategSales http://127.0.0.1:'+PORT+(pool?' + PostgreSQL':' (offline localStorage mode)')));
