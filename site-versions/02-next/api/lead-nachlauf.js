// Nachlauf aus dem Ausweichspeicher in den Eingang. Aufgerufen von der Eingangs-Wache auf Falkenstein (alle 5 Minuten) oder per Vercel-Cron.
// Anmeldung: dasselbe Bearer-Geheimnis wie der Eingang (AIW_LEAD_TOKEN), kein neues Geheimnis. Antwort: nur Zaehler und Kurzkennungen, keine Personendaten.
// Aktionen: status (nichts zustellen) | nachlauf (zustellen) | bereinigen {ids} (zugestellte Eintraege nach CRM-Beleg loeschen).
// Nur Preview-Durchlauf (VERCEL_ENV=preview und AIW_DURCHLAUF_ATTRAPPE=1): nachlauf mit {falkenstein:'zurueck'|'lehnt-ab'}, durchlauf-zaehlen, durchlauf-aufraeumen.
const { timingSafeEqual } = require('node:crypto');
const { configuration, post } = require('../lib/aiw-lead');
const { storeAusEnv, nachlauf, bereinigen } = require('../lib/lead-ausweich');
const defaultLog = line => console.log(JSON.stringify(line));

function createNachlaufHandler({ env = process.env, store, fetchImpl = globalThis.fetch, log = defaultLog, now = Date.now, timeoutMs = 6000, sdk } = {}) {
 store ??= storeAusEnv(env);
 const attrappeErlaubt = env.VERCEL_ENV === 'preview' && env.AIW_DURCHLAUF_ATTRAPPE === '1';
 return async function leadNachlauf(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const reply = (status, body) => res.status(status).json(body);
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, { ok: false, code: 'method_not_allowed' }); }
  const token = env.AIW_LEAD_TOKEN || '';
  const gegeben = /^Bearer (.+)$/.exec(req.headers?.authorization || '')?.[1] || '';
  const a = Buffer.from(gegeben), b = Buffer.from(token);
  if (!/^[a-f0-9]{64}$/.test(token) || a.length !== b.length || !timingSafeEqual(a, b)) return reply(401, { ok: false, code: 'unauthorized' });
  const config = configuration(env);
  if (!store || !config) return reply(503, { ok: false, code: 'ausweich_nicht_konfiguriert' });
  let input = {};
  try {
   let raw = req.body; if (Buffer.isBuffer(raw)) raw = raw.toString('utf8'); if (typeof raw === 'string' && raw) input = JSON.parse(raw); else if (raw && typeof raw === 'object') input = raw;
  } catch { return reply(400, { ok: false, code: 'validation_error' }); }
  const aktion = input.aktion || 'nachlauf';
  const nurDurchlauf = ['durchlauf-zaehlen', 'durchlauf-aufraeumen'];
  if (!['status', 'nachlauf', 'bereinigen', ...nurDurchlauf].includes(aktion) || (nurDurchlauf.includes(aktion) || input.falkenstein) && !attrappeErlaubt) return reply(400, { ok: false, code: 'validation_error' });
  if (input.falkenstein && !['zurueck', 'lehnt-ab'].includes(input.falkenstein)) return reply(400, { ok: false, code: 'validation_error' });
  try {
   if (aktion === 'bereinigen') return reply(200, { ok: true, aktion, ...(await bereinigen({ store, ids: Array.isArray(input.ids) ? input.ids.slice(0, 200) : [] })) });
   if (nurDurchlauf.includes(aktion)) {
    const d = require('../lib/durchlauf-attrappe'); sdk ??= require('@vercel/blob');
    return reply(200, { ok: true, aktion, ...(aktion === 'durchlauf-zaehlen' ? await d.zaehle({ sdk }) : await d.aufraeumen({ sdk })) });
   }
   let f = fetchImpl;
   if (input.falkenstein) { sdk ??= require('@vercel/blob'); f = require('../lib/durchlauf-attrappe').createAttrappe({ sdk, modus: input.falkenstein }); }
   const senden = aktion === 'status' ? async () => 'delivery_unavailable' : async body => (await post({ config, body, fetchImpl: f, timeoutMs })).body.code;
   // 'status' stellt nichts zu: max 0 Eintraege bearbeiten
   const r = await nachlauf({ store, senden, now, max: aktion === 'status' ? 0 : 20 });
   // nur erfolgreiche Nachlieferungen in die Spur (ein Fehlversuch ist keine Website-Stoerung und darf keinen Website-Alarm ausloesen)
   for (const e of r.ergebnisse.filter(x => x.code === 'delivery_success')) { try { log({ ev: 'kiels_lead_delivery', ok: true, ref: e.ref, code: 'delivery_replayed', status: 200, ms: 0 }); } catch { /* Protokoll darf nie stoeren */ } }
   const { ergebnisse, ...ohne } = r;
   return reply(200, { ok: true, aktion, ...ohne });
  } catch { return reply(502, { ok: false, code: 'ausweich_fehler' }); }
 };
}

module.exports = createNachlaufHandler();
module.exports.createNachlaufHandler = createNachlaufHandler;
