// Liten lokal server for «Fra C:\> til AI».
// Serverer presentasjonen og gir Nova to endepunkter:
//   POST /session      → midlertidig Realtime-nøkkel (client_secret) for WebRTC
//   POST /api/mission  → agentoppdrag med ekte nettsøk (OpenAI Responses API + web_search)
//   POST /api/image    → live AI-bilde fra en idé i salen (OpenAI Images)
// Start:  node server.js      (Node 18+, ingen avhengigheter)
// Åpne:   http://localhost:8080
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = +process.env.PORT || 8080;
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = __dirname;
const RT_MODEL = process.env.REALTIME_MODEL || 'gpt-realtime';
const MISSION_MODEL = process.env.MISSION_MODEL || 'gpt-4.1';
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'gpt-image-1';
const OPENAI = 'https://api.openai.com/v1';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e6) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
const keyOf = (body) => body.apiKey || process.env.OPENAI_API_KEY || '';

async function openai(pathname, key, body) {
  const r = await fetch(OPENAI + pathname, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = { raw: text }; }
  return { ok: r.ok, status: r.status, json };
}

async function handleSession(req, res) {
  const body = await readBody(req);
  const key = keyOf(body);
  if (!key) return send(res, 400, { error: 'Mangler API-nøkkel' });
  const voice = body.voice || 'shimmer';

  // Ny Realtime-API (GA)
  const ga = await openai('/realtime/client_secrets', key, {
    session: { type: 'realtime', model: RT_MODEL, audio: { output: { voice } } },
  });
  if (ga.ok && (ga.json.value || ga.json.client_secret)) {
    const value = ga.json.value || ga.json.client_secret.value;
    return send(res, 200, { client_secret: { value }, model: RT_MODEL, api: 'ga' });
  }
  // Eldre beta-API som reserve
  const beta = await openai('/realtime/sessions', key, { model: RT_MODEL, voice });
  if (beta.ok && beta.json.client_secret) {
    return send(res, 200, { client_secret: beta.json.client_secret, model: RT_MODEL, api: 'beta' });
  }
  console.error('Realtime-feil', ga.status, ga.json, beta.status, beta.json);
  return send(res, 502, { error: 'Kunne ikke opprette Realtime-sesjon', detail: ga.json.error || beta.json.error });
}

function parseResponse(json) {
  let output = '';
  const sources = [];
  const steps = [];
  for (const item of json.output || []) {
    if (item.type === 'web_search_call') {
      const q = item.action && (item.action.query || (item.action.queries || []).join(' · '));
      steps.push(q ? `søkte: «${q}»` : 'søkte på nettet');
    }
    if (item.type === 'message') {
      for (const c of item.content || []) {
        if (c.type === 'output_text') {
          output += c.text;
          for (const a of c.annotations || []) {
            if (a.type === 'url_citation' && !sources.some(s => s.url === a.url)) sources.push({ title: a.title, url: a.url });
          }
        }
      }
    }
  }
  return { output: output || json.output_text || '', sources, steps };
}

async function handleMission(req, res) {
  const body = await readBody(req);
  const key = keyOf(body);
  const prompt = String(body.prompt || '').slice(0, 2000);
  if (!key) return send(res, 400, { error: 'Mangler API-nøkkel' });
  if (!prompt) return send(res, 400, { error: 'Tomt oppdrag' });

  const instructions = 'Du er Nova, en AI-agent som løser oppdrag live på storskjerm for en vennegjeng i Tromsø. ' +
    'Søk på nettet etter ferske opplysninger. Svar på norsk, kort og konkret: maks 6 linjer, gjerne nummerert liste. ' +
    `Dagens dato er ${new Date().toLocaleDateString('nb-NO')}. Ikke finn på fakta.`;
  const req1 = { model: MISSION_MODEL, instructions, input: prompt, tools: [{ type: 'web_search' }] };
  let r = await openai('/responses', key, req1);
  if (!r.ok) r = await openai('/responses', key, { ...req1, tools: [{ type: 'web_search_preview' }] });
  if (!r.ok) {
    console.error('Oppdragsfeil', r.status, r.json);
    return send(res, 502, { error: (r.json.error && r.json.error.message) || 'Oppdraget feilet' });
  }
  return send(res, 200, parseResponse(r.json));
}

// Live bilde fra salen: en idé inn, ett ferdig AI-bilde ut (base64)
async function handleImage(req, res) {
  const body = await readBody(req);
  const key = keyOf(body);
  const idea = String(body.prompt || '').slice(0, 600);
  if (!key) return send(res, 400, { error: 'Mangler API-nøkkel' });
  if (!idea) return send(res, 400, { error: 'Tom idé' });
  const prompt = `${idea}. Cinematic, photorealistic, wide 16:9 shot, dramatic light, rich detail, playful mood. ` +
    'If no place is given, set it in Northern Norway in winter. No text, no logos.';
  let r = await openai('/images/generations', key, { model: IMAGE_MODEL, prompt, size: '1536x1024', quality: 'medium', n: 1 });
  if (!r.ok) r = await openai('/images/generations', key, { model: 'dall-e-3', prompt, size: '1792x1024', response_format: 'b64_json', n: 1 });
  const d = r.ok && r.json.data && r.json.data[0];
  if (!d || !(d.b64_json || d.url)) {
    console.error('Bildefeil', r.status, r.json);
    return send(res, 502, { error: (r.json.error && r.json.error.message) || 'Bildet feilet' });
  }
  return send(res, 200, { image: d.b64_json ? `data:image/png;base64,${d.b64_json}` : d.url });
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.normalize(path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath));
  if (!file.startsWith(ROOT) || path.basename(file) === 'server.js') { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Ikke funnet'); }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m && m[1] ? +m[1] : 0;
      const end = m && m[2] ? +m[2] : st.size - 1;
      if (start >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes' });
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes' });
    fs.createReadStream(file).pipe(res);
  });
}

http.createServer(async (req, res) => {
  try {
    if (req.method === 'POST' && req.url === '/session') return await handleSession(req, res);
    if (req.method === 'POST' && req.url === '/api/mission') return await handleMission(req, res);
    if (req.method === 'POST' && req.url === '/api/image') return await handleImage(req, res);
    if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res);
    res.writeHead(405); res.end();
  } catch (e) {
    console.error(e);
    send(res, 500, { error: String(e.message || e) });
  }
}).listen(PORT, HOST, () => {
  console.log(`Fra C:\\> til AI kjører på http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
});
