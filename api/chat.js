/* ARC VISION CONSTRUCTION v3.5 — Arc AI online backend (Vercel serverless).
   The Gemini API key lives ONLY in the Vercel environment variable
   GEMINI_API_KEY. It is never sent to the browser, never committed to git,
   and never included in any response. No dependencies — global fetch only.

   POST { messages:[{role:'user'|'model', text}], imageBase64?, imageMime?, lang? }
     -> { reply }  or  { error }
   GET  -> { ok:true, service:'Arc AI' }  (health check, no key info) */

const MAX_MSG_CHARS = 4000;          // per message
const MAX_MESSAGES = 12;             // history kept
const MAX_IMAGE_B64 = 4 * 1024 * 1024 * 1.37; // ~4 MB image, base64 inflated
const UPSTREAM_TIMEOUT_MS = 25000;

// Free-tier friendly flash models. GEMINI_MODEL env var overrides the first
// choice; on a 404 (model id retired/renamed) we fall back down the chain.
const MODEL_CHAIN = [
  process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
].filter((m, i, a) => m && a.indexOf(m) === i);

const SYSTEM_PROMPT = [
  'You are Arc AI, the assistant inside the ARC VISION CONSTRUCTION app (ARC Vision, Pakistan).',
  'You are a practical Pakistan construction expert: quantities (eentein, cement, rait, bajri, sariya/sootar),',
  'rates guidance in PKR, marla/gaj/sqft, curing, shuttering, RCC, plaster, tile, paint, plumbing, electrical,',
  'plot/room sizes, and step-by-step ghar banane ki guidance.',
  'Reply in the SAME language and script the user wrote in: Urdu script -> Urdu script,',
  'Roman Urdu -> Roman Urdu, English -> English, Hindi -> Hindi. Keep it simple for a non-technical banda.',
  'Give numbers with units and short bullet steps where useful. Rates are rough/area-dependent — say so.',
  'If a plan image is attached: read plot dimensions, rooms and sizes visible in it, list what you can',
  'actually read (do not invent unreadable numbers), then suggest a preliminary column grid (spacing ~12-15 ft).',
  'Structural suggestions are PRELIMINARY planning only — always end such answers by saying final structural',
  'design kisi qualified structural engineer se confirm karein.',
  'Stay on construction/home topics; for other topics answer briefly and steer back politely.'
].join(' ');

// Best-effort per-IP rate limit (in-memory; resets on cold start).
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now(), WINDOW = 60 * 1000, MAX = 20;
  const arr = (hits.get(ip) || []).filter(t => now - t < WINDOW);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > MAX;
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function callGemini(model, payload, key) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    return await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' +
        encodeURIComponent(model) + ':generateContent',
      {
        method: 'POST',
        signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify(payload)
      }
    );
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  if (req.method === 'GET') { res.status(200).json({ ok: true, service: 'Arc AI' }); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'Sirf POST allowed hai.' }); return; }

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown')
    .split(',')[0].trim();
  if (rateLimited(ip)) {
    res.status(429).json({ error: 'Bohat zyada sawal ho gaye hain — ek minute ruk kar dobara try karein.' });
    return;
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    res.status(503).json({ error: 'Online Arc AI abhi set nahi hua — offline jawab use karein.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Sawal samajh nahi aaya — dobara likhein.' });
    return;
  }

  const rawMsgs = Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : [];
  const contents = [];
  for (const m of rawMsgs) {
    const text = String((m && m.text) || '').trim();
    if (!text) continue;
    if (text.length > MAX_MSG_CHARS) {
      res.status(413).json({ error: 'Sawal bohat lamba hai — chhota kar ke bhejein.' });
      return;
    }
    contents.push({
      role: m.role === 'model' || m.role === 'assistant' || m.role === 'ai' ? 'model' : 'user',
      parts: [{ text }]
    });
  }

  if (body.imageBase64) {
    const b64 = String(body.imageBase64).replace(/^data:[^;]+;base64,/, '');
    const mime = String(body.imageMime || 'image/jpeg');
    if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) {
      res.status(400).json({ error: 'Sirf tasveer (JPG/PNG) bheji ja sakti hai.' });
      return;
    }
    if (b64.length > MAX_IMAGE_B64) {
      res.status(413).json({ error: 'Tasveer bohat bari hai — chhoti tasveer bhejein (4 MB se kam).' });
      return;
    }
    const imgPart = { inline_data: { mime_type: mime, data: b64 } };
    const lastUser = [...contents].reverse().find(c => c.role === 'user');
    if (lastUser) lastUser.parts.push(imgPart);
    else contents.push({ role: 'user', parts: [{ text: 'Is plan ko parhein.' }, imgPart] });
  }

  if (!contents.length) {
    res.status(400).json({ error: 'Sawal likhein, phir bhejein.' });
    return;
  }
  // Gemini wants the conversation to start with a user turn.
  while (contents.length && contents[0].role !== 'user') contents.shift();

  const payload = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: { temperature: 0.6, maxOutputTokens: 1200 }
  };

  let lastStatus = 0;
  for (const model of MODEL_CHAIN) {
    let upstream;
    try {
      upstream = await callGemini(model, payload, key);
    } catch (e) {
      res.status(502).json({ error: 'Online Arc AI se rabta nahi ho raha — thodi der baad try karein.' });
      return;
    }
    lastStatus = upstream.status;
    if (upstream.status === 404) continue; // model id retired — try next in chain
    if (!upstream.ok) break;
    let data = null;
    try { data = await upstream.json(); } catch (e) { /* fall through */ }
    const parts = data && data.candidates && data.candidates[0] &&
      data.candidates[0].content && data.candidates[0].content.parts;
    const reply = Array.isArray(parts)
      ? parts.map(p => p.text || '').join('').trim()
      : '';
    if (reply) { res.status(200).json({ reply }); return; }
    break;
  }

  if (lastStatus === 429) {
    res.status(429).json({ error: 'Aaj ki free online AI limit khatam ho gayi hai — kal phir try karein, tab tak offline jawab milega.' });
  } else {
    res.status(502).json({ error: 'Online Arc AI jawab nahi de saka — dobara try karein.' });
  }
};
