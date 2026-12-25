let data=JSON.parse(localStorage.getItem('pategsales')||'[]');
const save=()=>localStorage.setItem('pategsales',JSON.stringify(data));
const $=id=>document.getElementById(id);
function net(){$('net').textContent=navigator.onLine?'🟢 Online':'🔴 Offline - saving on phone'} addEventListener('online',net);addEventListener('offline',net);net();
if('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs=>rs.forEach(r=>r.unregister()));
let deferred; addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
$('installBtn').onclick=async()=>{ if(deferred){deferred.prompt()} else alert('Chrome menu ⋮ > Install app / Add to Home screen') };
$('form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const p=Object.fromEntries(f);p.id=Date.now().toString();p.has_website=!!p.website;p.deal_value=+p.deal_value||0;data.unshift(p);save();e.target.reset();render();alert('Saved offline ✅')};
function waNum(p){let n=(p.phone||'').replace(/\D/g,'');if(n.startsWith('234'))return n;if(n.startsWith('0'))return '234'+n.slice(1);return '234'+n}
function pitch(p){return encodeURIComponent(`Hello ${p.owner||p.business}, I am Patrick from Pateg. I help businesses in ${p.area||'Port Harcourt'} get more customers with a professional website + WhatsApp ordering. I noticed ${p.business} ${p.website?'could improve its online presence':'does not have a website yet'}. Can I show you a free sample design for ${p.business}? No obligation.`)}
function render(){const q=$('q').value.toLowerCase(),st=$('filter').value;
 const due=data.filter(p=>p.follow_up&&p.follow_up<=new Date().toISOString().slice(0,10)&&p.status!=='Won').length;
 $('stats').innerHTML=[['Prospects',data.length],['Interested',data.filter(p=>p.status=='Interested').length],['Won',data.filter(p=>p.status=='Won').length],['Follow-up Due',due],['Pipeline ₦',data.reduce((a,p)=>a+(+p.deal_value||0),0).toLocaleString()]].map(x=>`<div class="card"><div class="num">${x[1]}</div>${x[0]}</div>`).join('');
 $('list').innerHTML=data.filter(p=>(!st||p.status==st)&&JSON.stringify(p).toLowerCase().includes(q)).map(p=>`<div class="prospect">
 <b>${p.business}</b> <span class="badge">${p.status}</span> <span class="badge">${p.priority}</span><br>
 <small>${p.category||''} • ${p.area||''} • ${p.phone||''} ${p.follow_up?'• Follow-up: '+p.follow_up:''}</small><p>${p.notes||''}</p>
 <div class="row"><a href="https://wa.me/${waNum(p)}?text=${pitch(p)}" target="_blank"><button>WhatsApp Pitch</button></a>
 <a href="tel:${p.phone}"><button class="btn2">Call</button></a>
 <button class="btn2" onclick="cycle('${p.id}')">Next Status →</button><button class="btn2" onclick="editPhone('${p.id}')">✏️ Add Phone</button>
 <button class="btn2" onclick="del('${p.id}')">Delete</button></div></div>`).join('')||'<p>No prospects yet. Add your first above.</p>'}
function cycle(id){const s=['New','Contacted','Interested','Proposal Sent','Negotiating','Won'];let p=data.find(x=>x.id==id);p.status=s[(s.indexOf(p.status)+1)%s.length];p.last_contact=new Date().toISOString().slice(0,10);save();render()}
function del(id){if(confirm('Delete?')){data=data.filter(x=>x.id!=id);save();render()}}
async function syncNow(){try{let r=await fetch('https://pategsales.onrender.com/api/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prospects:data})});let j=await r.json();alert(j.ok?`Synced ${j.synced} to PostgreSQL ✅`:'Server offline mode: data safe on phone')}catch(e){alert('Offline: data safe on phone, sync later')}}
function exportCSV(){let csv='Business,Owner,Phone,Category,Area,Status,Priority,FollowUp,Value,Notes\n'+data.map(p=>[p.business,p.owner,p.phone,p.category,p.area,p.status,p.priority,p.follow_up,p.deal_value,p.notes].map(x=>`"${(x||'').toString().replaceAll('"','""')}"`).join(',')).join('\n');
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='pategsales-prospects.csv';a.click()}
render();

function editPhone(id){const p=data.find(x=>x.id==id);if(!p)return;const ph=prompt('Phone / WhatsApp for '+p.business,p.phone||'');if(ph===null)return;p.phone=ph.trim();const ow=prompt('Owner / contact person (optional)',p.owner||'');if(ow!==null)p.owner=ow.trim();save();render();alert('Saved: '+p.business+' '+p.phone)}
async function pullFromServer(){try{let r=await fetch('https://pategsales.onrender.com/api/prospects');let rows=await r.json();if(!Array.isArray(rows)||!rows.length)return;let added=0;for(const p of rows){p.id=String(p.id);if(p.follow_up)p.follow_up=String(p.follow_up).slice(0,10);if(p.last_contact)p.last_contact=String(p.last_contact).slice(0,10);if(!data.find(x=>String(x.id)==p.id)){data.push(p);added++}}if(added){save();render()}}catch(e){}}
pullFromServer();
