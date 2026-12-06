// Direktequiz for «Fra C:\> til AI».
// TV-en viser en QR-kode, gjestene blir med fra mobilen (samme Wi-Fi), svarer, og får poeng for riktig og raskt svar.
// Spørsmålene står i quiz.json og leses på nytt hver gang quizen nullstilles.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const qrcode = require('./vendor/qrcode.js');

const FILE = path.join(__dirname, 'quiz.json');
const AVATARS = [['🦊', '#ff8a3d'], ['🐻', '#c58b5a'], ['🐼', '#e9eef7'], ['🦁', '#ffc23d'], ['🐸', '#3fdc7c'], ['🐙', '#ff5fa2'],
  ['🦄', '#b48cff'], ['🐯', '#ff9f43'], ['🐧', '#3ee6ff'], ['🦉', '#d6a76b'], ['🐺', '#9fb3d1'], ['🐳', '#4aa8ff']];
const MAX_PLAYERS = 12;

let cfg = load();
let players = new Map();   // pid (hemmelig) → spiller
let nextId = 1;
let phase = 'lobby';       // lobby → question → reveal → board → … → podium
let qi = -1;
let qStart = 0, qEnd = 0, qTimer = null;
let prevRanks = {};
const clients = new Set(); // { res, pid }

function load() {
  const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  const sek = +raw.sekunder || 20;
  const qs = (raw.sporsmal || []).map((q, i) => {
    if (!q.tekst || !Array.isArray(q.svar) || q.svar.length < 2 || q.svar.length > 4) throw new Error(`quiz.json: spørsmål ${i + 1} trenger tekst og 2–4 svar`);
    if (!(q.riktig >= 0 && q.riktig < q.svar.length)) throw new Error(`quiz.json: spørsmål ${i + 1} har ugyldig «riktig»`);
    return { text: String(q.tekst), img: q.bilde ? String(q.bilde) : null, options: q.svar.map(String), correct: +q.riktig, time: (+q.sekunder || sek) * 1000, fact: q.fakta ? String(q.fakta) : '' };
  });
  if (!qs.length) throw new Error('quiz.json: ingen spørsmål');
  return { expected: +raw.deltakere || 6, questions: qs, title: raw.tittel || 'Garasjefest-quiz' };
}

// Bildene i quiz.json er de eneste filene mobilene får hente (i tillegg til selve quizsiden).
function allowedMedia(urlPath) {
  return cfg.questions.some(q => q.img && '/' + q.img.replace(/^\/+/, '') === urlPath);
}

function lanAddresses() {
  const out = [];
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family !== 'IPv4' && a.family !== 4) continue;
      if (a.internal || a.address.startsWith('169.254.')) continue;
      out.push({ name, address: a.address });
    }
  }
  const score = a => (/^(en0|wlan0|wlp|Wi-Fi)/i.test(a.name) ? 0 : 1) + (/^192\.168\./.test(a.address) ? 0 : /^10\./.test(a.address) ? 1 : 2);
  return out.sort((a, b) => score(a) - score(b));
}
function joinUrl(port) {
  if (process.env.QUIZ_URL) return process.env.QUIZ_URL;
  const ip = lanAddresses()[0];
  return ip ? `http://${ip.address}:${port}/quiz` : null;
}
function qrSvg(text) {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#05060b"/></svg>`;
}

/* ---------- Spillogikk ---------- */
function ranked() {
  return [...players.values()].sort((a, b) => b.score - a.score || a.id - b.id);
}
function rankMap() {
  const m = {}; let last = null, rank = 0;
  ranked().forEach((p, i) => { if (p.score !== last) { rank = i + 1; last = p.score; } m[p.id] = rank; });
  return m;
}
function q() { return cfg.questions[qi]; }

function startQuestion(i) {
  qi = i; phase = 'question';
  for (const p of players.values()) { p.choice = null; p.answeredAt = 0; p.gain = 0; p.correct = false; }
  qStart = Date.now(); qEnd = qStart + q().time;
  clearTimeout(qTimer);
  qTimer = setTimeout(reveal, q().time + 300);
}
function reveal() {
  if (phase !== 'question') return;
  clearTimeout(qTimer);
  prevRanks = rankMap();
  const Q = q();
  for (const p of players.values()) {
    p.correct = p.choice === Q.correct;
    if (p.correct) {
      const used = Math.min(1, Math.max(0, (p.answeredAt - qStart) / Q.time));
      p.gain = Math.round(1000 - 500 * used);   // 500–1000 poeng, mer jo raskere
      p.streak = (p.streak || 0) + 1;
      if (p.streak >= 3) p.gain += 100;          // tre riktige på rad: bonus
      p.score += p.gain;
    } else { p.gain = 0; p.streak = 0; }
  }
  phase = 'reveal';
  broadcast();
}
function control(action) {
  if (action === 'reset') {
    try { cfg = load(); } catch (e) { console.error(e.message); }
    clearTimeout(qTimer);
    phase = 'lobby'; qi = -1; prevRanks = {};
    for (const p of players.values()) { p.score = 0; p.streak = 0; p.choice = null; p.gain = 0; }
  } else if (action === 'clear') {
    control('reset'); players = new Map(); nextId = 1;
  } else if (action === 'next') {
    if (phase === 'lobby') startQuestion(0);
    else if (phase === 'question') reveal();
    else if (phase === 'reveal') phase = 'board';
    else if (phase === 'board') { if (qi + 1 < cfg.questions.length) startQuestion(qi + 1); else phase = 'podium'; }
    else return state();
  }
  broadcast();
  return state();
}
function join(name, pid) {
  if (pid && players.has(pid)) return players.get(pid);
  name = String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
  if (!name) throw new Error('Skriv navnet ditt');
  if (players.size >= MAX_PLAYERS) throw new Error('Quizen er full');
  const taken = new Set([...players.values()].map(p => p.name.toLowerCase()));
  let n = name, k = 2; while (taken.has(n.toLowerCase())) n = `${name} ${k++}`;
  const used = new Set([...players.values()].map(p => p.emoji));
  const [emoji, color] = AVATARS.find(([e]) => !used.has(e)) || AVATARS[(nextId - 1) % AVATARS.length];
  const p = { id: nextId++, pid: crypto.randomBytes(12).toString('hex'), name: n, emoji, color, score: 0, streak: 0, choice: null, answeredAt: 0, gain: 0, correct: false };
  players.set(p.pid, p);
  broadcast();
  return p;
}
function answer(pid, choice) {
  const p = players.get(pid);
  if (!p) throw new Error('Ukjent spiller');
  if (phase !== 'question') throw new Error('Ikke åpent for svar nå');
  if (p.choice !== null) return;
  choice = +choice;
  if (!(choice >= 0 && choice < q().options.length)) throw new Error('Ugyldig svar');
  p.choice = choice; p.answeredAt = Date.now();
  if ([...players.values()].every(x => x.choice !== null)) { clearTimeout(qTimer); qTimer = setTimeout(reveal, 700); }
  broadcast();
}

/* ---------- Tilstand ut ---------- */
let port = 8080;
function state(pid) {
  const ranks = rankMap();
  const Q = qi >= 0 ? q() : null;
  const showAnswers = phase === 'reveal' || phase === 'board';
  const s = {
    phase, qi, total: cfg.questions.length, expected: cfg.expected, title: cfg.title,
    joinUrl: joinUrl(port),
    remaining: phase === 'question' ? Math.max(0, qEnd - Date.now()) : 0,
    q: Q && phase !== 'lobby' && phase !== 'podium' ? { text: Q.text, img: Q.img, options: Q.options, time: Q.time,
      correct: showAnswers ? Q.correct : undefined, fact: showAnswers ? Q.fact : undefined,
      counts: showAnswers ? Q.options.map((_, i) => [...players.values()].filter(p => p.choice === i).length) : undefined } : null,
    players: [...players.values()].sort((a, b) => a.id - b.id).map(p => ({
      id: p.id, name: p.name, emoji: p.emoji, color: p.color, score: p.score, rank: ranks[p.id], prevRank: prevRanks[p.id] || ranks[p.id],
      answered: p.choice !== null, streak: p.streak,
      choice: showAnswers ? p.choice : undefined, gain: showAnswers ? p.gain : undefined, correct: showAnswers ? p.correct : undefined,
    })),
  };
  const me = pid && players.get(pid);
  if (me) s.me = { id: me.id, choice: me.choice };
  return s;
}
function write(c) {
  try { c.res.write(`data: ${JSON.stringify(state(c.pid))}\n\n`); } catch { clients.delete(c); }
}
function broadcast() { for (const c of clients) write(c); }
setInterval(() => { for (const c of clients) { try { c.res.write(': ping\n\n'); } catch { clients.delete(c); } } }, 15000).unref();

/* ---------- HTTP ---------- */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 1e4) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

// Svarer true hvis forespørselen var en quiz-forespørsel og er besvart.
async function handle(req, res, { local, port: p }) {
  port = p;
  const url = new URL(req.url, 'http://x');
  // TV-en snakker med quizen via 127.0.0.1 mens presentasjonen ligger på localhost (eller omvendt).
  const origin = req.headers.origin || '';
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) && url.pathname.startsWith('/api/quiz/')) res.setHeader('Access-Control-Allow-Origin', origin);
  const route = url.pathname;
  if (req.method === 'GET' && (route === '/quiz' || route === '/quiz/')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    fs.createReadStream(path.join(__dirname, 'quiz.html')).pipe(res);
    return true;
  }
  if (req.method === 'GET' && route === '/api/quiz/stream') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 1500\n\n');
    const c = { res, pid: url.searchParams.get('pid') || '' };
    clients.add(c); write(c);
    req.on('close', () => clients.delete(c));
    return true;
  }
  if (req.method === 'POST' && route === '/api/quiz/join') {
    const b = await readBody(req);
    try { const pl = join(b.name, b.pid); json(res, 200, { pid: pl.pid, id: pl.id }); }
    catch (e) { json(res, 400, { error: e.message }); }
    return true;
  }
  if (req.method === 'POST' && route === '/api/quiz/answer') {
    const b = await readBody(req);
    try { answer(b.pid, b.choice); json(res, 200, { ok: true }); }
    catch (e) { json(res, 400, { error: e.message }); }
    return true;
  }
  if (req.method === 'POST' && route === '/api/quiz/control') {
    if (!local) { json(res, 403, { error: 'Bare presentasjonsmaskinen styrer quizen' }); return true; }
    const b = await readBody(req);
    json(res, 200, control(String(b.action || 'next')));
    return true;
  }
  if (req.method === 'GET' && route === '/api/quiz/qr.svg') {
    const u = joinUrl(port);
    if (!u) { res.writeHead(404); res.end(); return true; }
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' });
    res.end(qrSvg(u));
    return true;
  }
  return false;
}

module.exports = { handle, allowedMedia, lanAddresses, joinUrl };
