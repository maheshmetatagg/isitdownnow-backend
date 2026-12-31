# IsItDownNow.com - Real Backend

## 1. Run Locally
```
npm install
npm start
# http://localhost:3001/api/check?url=google.com
```

## 2. Deploy FREE on Render.com
1. GitHub par aa folder push karo
2. Render.com -> New Web Service -> Connect Repo
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Deploy -> URL malse: `https://isitdownnow-backend.onrender.com`

## 3. Connect Frontend
`frontend-integration.js` ma `API_URL` badlo:
```js
const API_URL = 'https://isitdownnow-backend.onrender.com';
```

## 4. Endpoints
- GET /api/check?url=google.com  -> Real Ping
- GET /api/ping-all -> Auto Ping all services
- GET /api/services -> Services + Categories + Cities
- POST /api/service {name,url,category}
- POST /api/report {service,url,problem,city,category,comment}
- GET /api/reports?service=Instagram
- GET /api/stats/:service

## 5. Persistent DB (Optional but Recommended)
In-memory data restart par clear thai jashe. Real live mate:
- Supabase.com -> New Project -> SQL Editor -> `supabase.sql` paste karo
- Pachi server.js ma Supabase client thi reports/services save karo
- OR MongoDB Atlas use karo

## 6. Domain Connect
- Domain: isitdownnow.com (Namecheap/GoDaddy)
- Frontend: Vercel/Netlify par deploy, Custom Domain ma isitdownnow.com add karo
- Backend: api.isitdownnow.com subdomain Render par point karo

## 7. Google AdSense
- Site live + 15-20 original articles (Blog: "Is Instagram Down?" etc) pachi AdSense apply karo
- Placeholder banners ma AdSense code paste karo
