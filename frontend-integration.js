// FRONTEND INTEGRATION - Paste in your IsItDownNow.com frontend
// Replace demo/simulated logic with these real calls
const API_URL = 'https://YOUR-BACKEND.onrender.com'; // <-- Change after Render deploy

// 1. Check Any Website (REAL PING)
async function checkWebsiteReal(url){
  const res = await fetch(`${API_URL}/api/check?url=${encodeURIComponent(url)}`);
  return await res.json(); // {status:'UP'|'DOWN'|'SLOW', latencyMs, statusCode, checkedAt}
}

// 2. Auto Ping - All services every 30 sec
async function pingAllReal(){
  const res = await fetch(`${API_URL}/api/ping-all`);
  return await res.json(); // {results:[{name,url,status,latencyMs,verdict,reports15min}]}
}

// 3. Report a Problem (with auto-add Service/Category/City)
async function sendReportReal({service,url,problem,city,category,comment}){
  const res = await fetch(`${API_URL}/api/report`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({service,url,problem,city,category,comment})
  });
  return await res.json();
}

// 4. Get Reports + Stats
async function getReportsReal(service){
  const res = await fetch(`${API_URL}/api/reports?service=${encodeURIComponent(service)}`);
  return await res.json();
}
