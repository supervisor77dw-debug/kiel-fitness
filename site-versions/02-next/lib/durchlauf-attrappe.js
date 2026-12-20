// Server-only. NUR fuer den einmaligen Preview-Durchlauf mit erfundenen Daten: ersetzt "Falkenstein ist zurueck" durch einen Attrappen-Eingang, der wie
// das CRM idempotent ueber die Anfragekennung arbeitet (erste Annahme 201, jede weitere 200), ohne Personendaten zu speichern (nur Pruefsumme) und
// ohne irgendetwas zu senden. Wird vom Nachlauf-Handler nur geladen, wenn VERCEL_ENV=preview UND AIW_DURCHLAUF_ATTRAPPE=1 (in Production unerreichbar).
'use strict';
const { createHash } = require('node:crypto');
const PRAEFIX = 'durchlauf-attrappe/';
const antwort = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const nichtGefunden = e => e?.name === 'BlobNotFoundError' || /not.?found|does not exist/i.test(e?.message || '');

function createAttrappe({ sdk, modus }) {
  return async (url, o) => {
    if (modus === 'lehnt-ab') return antwort(422, {});
    const id = JSON.parse(o.body).submission_id, p = `${PRAEFIX}${id}.json`;
    const inhalt = JSON.stringify({ pruefsumme: createHash('sha256').update(o.body).digest('hex'), zeit: new Date().toISOString() });
    const opt = { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' };
    try { await sdk.put(p, inhalt, opt); return antwort(201, { accepted: true }); }
    catch (e) {
      try { await sdk.head(p); } catch (x) { if (nichtGefunden(x)) throw e; throw x; }
      await sdk.put(`${PRAEFIX}${id}.doppelt-${Date.now()}.json`, inhalt, opt);   // jede weitere Annahme derselben Kennung wird gezaehlt, nie ueberschrieben
      return antwort(200, { accepted: true });
    }
  };
}
async function liste(sdk) { const out = []; let cursor; do { const r = await sdk.list({ prefix: PRAEFIX, cursor, limit: 1000 }); out.push(...r.blobs); cursor = r.hasMore ? r.cursor : undefined; } while (cursor); return out; }
async function zaehle({ sdk }) { const l = await liste(sdk); const d = l.filter(b => b.pathname.includes('.doppelt-')).length; return { angenommen: l.length - d, doppelt: d }; }
async function aufraeumen({ sdk }) { const l = await liste(sdk); for (const b of l) await sdk.del(b.url); return { entfernt: l.length }; }

module.exports = { createAttrappe, zaehle, aufraeumen };
