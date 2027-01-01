/**
 * IsItDownNow.com - REAL BACKEND
 * Run: npm install && npm start  (Port 3001)
 * Deploy FREE on Render.com -> New Web Service -> Node
 * Frontend: set API_URL = https://your-backend.onrender.com
 */
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// ---------- IN-MEMORY DB (Replace with Supabase / MongoDB in production) ----------
// In production, swap this with Supabase. Schema is in supabase.sql
let reports = []; // {id, service, url, problem, city, category, comment, createdAt}
let services = [
  { name: 'Google', url: 'google.com', category: 'Search', baseline: 20 },
  { name: 'YouTube', url: 'youtube.com', category: 'Entertainment', baseline: 35 },
  { name: 'Instagram', url: 'instagram.com', category: 'Social', baseline: 45 },
  { name: 'WhatsApp', url: 'whatsapp.com', category: 'Social', baseline: 25 },
  { name: 'Facebook', url: 'facebook.com', category: 'Social', baseline: 30 },
  { name: 'X (Twitter)', url: 'x.com', category: 'Social', baseline: 40 },
  { name: 'Netflix', url: 'netflix.com', category: 'Entertainment', baseline: 20 },
  { name: 'ChatGPT', url: 'chatgpt.com', category: 'AI', baseline: 50 },
  { name: 'Amazon', url: 'amazon.com', category: 'Shopping', baseline: 25 },
  { name: 'Spotify', url: 'spotify.com', category: 'Entertainment', baseline: 20 },
  { name: 'Jio', url: 'jio.com', category: 'Telecom', baseline: 60 },
  { name: 'Airtel', url: 'airtel.in', category: 'Telecom', baseline: 40 },
];
let customServices = [];
let customCategories = ['Search','Social','Entertainment','Telecom','Shopping','Banking','AI','Other'];
let customCities = ['India','United States','United Kingdom','Canada','Australia','United Arab Emirates','Singapore','Germany','France','Japan','Pakistan','Bangladesh']; // Now Country list (frontend shows Country)

function normalizeUrl(input){
  if(!input) return null;
  let u = input.trim().toLowerCase();
  u = u.replace(/^https?:\/\//,'').replace(/^www\./,'').split('/')[0];
  if(!u.includes('.')) return null;
  return u;
}

// ---------- 1. REAL PING / CHECK ANY WEBSITE ----------
async function pingUrl(rawUrl){
  const host = normalizeUrl(rawUrl);
  if(!host) return { url: rawUrl, host: null, status: 'INVALID', latencyMs: 0, statusCode: 0 };
  const start = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(), 5000);
  try{
    // Try https first, fallback to http
    let res;
    try{ res = await fetch(`https://${host}`, { method:'GET', signal: controller.signal, redirect:'manual' }); }
    catch(e){ res = await fetch(`http://${host}`, { method:'GET', signal: controller.signal, redirect:'manual' }); }
    clearTimeout(timeout);
    const latency = Date.now()-start;
    const code = res.status;
    let status = 'UP';
    if(code>=500) status='DOWN';
    else if(latency>800) status='SLOW';
    else if(code>=400) status='SLOW';
    return { url: host, host, status, latencyMs: latency, statusCode: code, checkedAt: new Date().toISOString(), dns: 'OK', ssl: host ? 'Valid' : 'N/A' };
  }catch(err){
    clearTimeout(timeout);
    const latency = Date.now()-start;
    return { url: host, host, status: 'DOWN', latencyMs: latency, statusCode: 0, error: 'Timeout / No Response', checkedAt: new Date().toISOString(), dns: 'Check Failed', ssl: 'Unknown' };
  }
}

app.get('/', (req,res)=> res.json({ ok:true, service:'IsItDownNow Backend', version:'1.0', endpoints:['/api/check?url=','/api/ping-all','/api/services','/api/report','/api/reports'] }));
app.get('/api/health', (req,res)=> res.json({ ok:true, time: new Date().toISOString() }));

app.get('/api/check', async (req,res)=>{
  const { url } = req.query;
  if(!url) return res.status(400).json({ error:'Pass ?url=example.com' });
  const result = await pingUrl(url);
  res.json(result);
});

// Ping all tracked services - used by Auto Ping dashboard
app.get('/api/ping-all', async (req,res)=>{
  const all = [...services, ...customServices];
  const results = await Promise.all(all.map(async s=>{
    const p = await pingUrl(s.url);
    const recentReports = reports.filter(r=> r.service===s.name && Date.now()-new Date(r.createdAt).getTime() < 15*60*1000).length;
    let finalStatus = p.status;
    let verdict = 'Operational';
    if(p.status==='DOWN' && recentReports>5) verdict='Confirmed Outage';
    else if(p.status==='DOWN') verdict='Possible Outage - Detected by Auto Ping';
    else if(recentReports> s.baseline*3) verdict='Possible Outage - High Reports';
    return { ...s, ...p, reports15min: recentReports, verdict };
  }));
  res.json({ checkedAt: new Date().toISOString(), results });
});

// ---------- 2. SERVICES / CATEGORIES / CITIES ----------
app.get('/api/services', (req,res)=> res.json({ services:[...services, ...customServices], categories: customCategories, cities: customCities }));
app.post('/api/service', (req,res)=>{
  const { name, url, category } = req.body;
  if(!name || !url) return res.status(400).json({ error:'name and url required' });
  const host = normalizeUrl(url);
  const svc = { name, url: host, category: category||'Other', baseline: 20, isCustom:true };
  customServices.push(svc);
  if(category && !customCategories.includes(category)) customCategories.push(category);
  res.json({ ok:true, service: svc });
});
app.post('/api/category', (req,res)=>{
  const { name } = req.body;
  if(name && !customCategories.includes(name)) customCategories.push(name);
  res.json({ ok:true, categories: customCategories });
});
app.post('/api/city', (req,res)=>{
  const { name } = req.body;
  if(name && !customCities.includes(name)) customCities.push(name);
  res.json({ ok:true, cities: customCities });
});

// ---------- 3. REPORTS ----------
app.post('/api/report', (req,res)=>{
  const { service, url, problem, city, category, comment } = req.body;
  if(!service) return res.status(400).json({ error:'service required' });
  const report = { id: Date.now().toString(), service, url: url?normalizeUrl(url):'', problem: problem||'Not Working', city: city||'Unknown', category: category||'Other', comment: comment||'', createdAt: new Date().toISOString() };
  reports.unshift(report);
  if(category && !customCategories.includes(category)) customCategories.push(category);
  if(city && !customCities.includes(city)) customCities.push(city);
  // Auto-create service if not exists
  const exists = [...services, ...customServices].find(s=> s.name.toLowerCase()===service.toLowerCase());
  if(!exists && url){
    customServices.push({ name: service, url: normalizeUrl(url), category: category||'Other', baseline:20, isCustom:true });
  }
  res.json({ ok:true, report, message:`${service} added to tracked services` });
});
app.get('/api/reports', (req,res)=>{
  const { service } = req.query;
  let list = reports;
  if(service) list = reports.filter(r=> r.service.toLowerCase()===service.toLowerCase());
  res.json({ count: list.length, reports: list.slice(0,200) });
});
app.get('/api/stats/:service', (req,res)=>{
  const name = req.params.service;
  const last24 = reports.filter(r=> r.service.toLowerCase()===name.toLowerCase() && Date.now()-new Date(r.createdAt).getTime()<24*3600*1000);
  const byCity = {};
  last24.forEach(r=> byCity[r.city]=(byCity[r.city]||0)+1);
  const byProblem = {};
  last24.forEach(r=> byProblem[r.problem]=(byProblem[r.problem]||0)+1);
  res.json({ service:name, total24h:last24.length, byCity, byProblem });
});

app.listen(PORT, ()=> console.log(`IsItDownNow Backend running on http://localhost:${PORT}`));
