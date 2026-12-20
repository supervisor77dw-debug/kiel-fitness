// Server-only. Ausweichspeicher fuer bestaetigte Website-Anfragen, unabhaengig vom Eingangshost (Falkenstein).
// Vertrag eines Speichers (store): put(id, body) -> 'neu'|'vorhanden' | list(art) -> [{id, uploadedAt}] (aelteste zuerst) | read(id, art) -> string|null
//   | remove(id) | quarantine(id). Der Koerper ist der unveraenderte JSON-Koerper, den der Eingang bekaeme (= das Original); die Kennung ist die
//   stabile Anfragekennung der Website (UUID). Ein zweites put mit derselben Kennung ueberschreibt NIE (Original bleibt das erste bestaetigte).
// Produktiv: Vercel Blob (privater Speicher des Projekts). Nichts hiervon ist aktiv, solange AIW_LEAD_FALLBACK nicht auf "blob" steht.
'use strict';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
// offen = bestaetigt, noch nicht im Eingang; zugestellt = vom Eingang angenommen, CRM-Uebernahme noch nicht belegt (wird erst nach Beleg geloescht);
// quarantaene = nicht zustellbar (wird von keinem Programmweg geloescht).
const PRAEFIX = { offen: 'lead-ausweich/offen/', zugestellt: 'lead-ausweich/zugestellt/', quarantaene: 'lead-ausweich/quarantaene/' };
const pfad = (art, id) => {
  if (!UUID.test(id || '')) throw new Error('INVALID_ID');
  return `${PRAEFIX[art]}${id.toLowerCase()}.json`;
};

function createBlobStore({ sdk = require('@vercel/blob') } = {}) {
  const existiert = async p => {
    try { await sdk.head(p); return true; }
    catch (e) { if (e?.name === 'BlobNotFoundError' || /not.?found/i.test(e?.message || '')) return false; throw e; }
  };
  const store = {
    async put(id, body) {
      const p = pfad('offen', id);
      try { await sdk.put(p, body, { access: 'private', addRandomSuffix: false, allowOverwrite: false, contentType: 'application/json' }); return 'neu'; }
      catch (e) { if (await existiert(p)) return 'vorhanden'; throw e; }
    },
    async list(art = 'offen') {
      const out = []; let cursor;
      do {
        const r = await sdk.list({ prefix: PRAEFIX[art], cursor, limit: 1000 });
        for (const b of r.blobs) out.push({ id: b.pathname.slice(PRAEFIX[art].length, -'.json'.length), uploadedAt: new Date(b.uploadedAt) });
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor);
      return out.sort((a, b) => a.uploadedAt - b.uploadedAt);
    },
    async read(id, art = 'offen') {
      const r = await sdk.get(pfad(art, id), { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return null;
      return new Response(r.stream).text();
    },
    async remove(id, art = 'offen') { if (art === 'quarantaene') throw new Error('QUARANTAENE_NIE_PROGRAMMATISCH_LOESCHEN'); const h = await sdk.head(pfad(art, id)); await sdk.del(h.url); },
    // Eingang hat angenommen: Original nach 'zugestellt' verschieben (erst schreiben, dann loeschen), dort bleibt es bis zum Beleg der CRM-Uebernahme.
    async markZugestellt(id) {
      const t = await store.read(id); if (t == null) return;
      await sdk.put(pfad('zugestellt', id), t, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
      await store.remove(id);
    },
    async quarantine(id) {
      const t = await store.read(id); if (t == null) return;
      await sdk.put(pfad('quarantaene', id), t, { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
      await store.remove(id);
    },
  };
  return store;
}

function storeAusEnv(env = process.env) {
  if (env.AIW_LEAD_FALLBACK !== 'blob' || !(env.BLOB_READ_WRITE_TOKEN || env.BLOB_STORE_ID)) return null;
  // fehlt das SDK im Paket, laeuft die Funktion unveraendert weiter (ehrlicher Fehler fuer den Besucher) und meldet es einmal ins Protokoll
  try { return createBlobStore(); } catch { console.error(JSON.stringify({ ev: 'kiels_lead_ausweich', code: 'ausweich_sdk_fehlt' })); return null; }
}

// Nachlauf: stellt Eintraege (aelteste zuerst) mit dem UNVERAENDERTEN Original zu. Zustellung ist idempotent (CRM: Kennung + Inhalt), daher ist
// "zugestellt, aber noch nicht geloescht" harmlos: der naechste Lauf bekommt 'duplicate' und raeumt auf.
// senden(body) -> Ergebniscode der Website (delivery_success | validation_error | idempotency_conflict | ...). Nur Zaehler und Kurzkennungen im Ergebnis.
async function nachlauf({ store, senden, now = Date.now, max = 20, budgetMs = 8000 }) {
  const start = now(), liste = await store.list('offen');
  const erste = liste[0];
  const r = {
    gefunden: liste.length, zugestellt: 0, quarantaeneNeu: 0, offen: 0, quarantaene: 0,
    aeltesteMin: erste ? Math.max(0, Math.floor((start - erste.uploadedAt.getTime()) / 60000)) : 0,
    seit: erste ? erste.uploadedAt.toISOString() : null,
    refs: [...new Set(liste.map(x => x.id.slice(0, 8)))].slice(0, 5), ergebnisse: [],
  };
  for (const it of liste.slice(0, max)) {
    if (now() - start > budgetMs) break;
    const body = await store.read(it.id); if (body == null) continue;
    const code = await senden(body);
    r.ergebnisse.push({ ref: it.id.slice(0, 8), code });
    if (code === 'delivery_success') { await store.markZugestellt(it.id); r.zugestellt++; }
    else if (code === 'validation_error' || code === 'idempotency_conflict') { await store.quarantine(it.id); r.quarantaeneNeu++; }
  }
  r.offen = (await store.list('offen')).length; r.quarantaene = (await store.list('quarantaene')).length;
  const z = await store.list('zugestellt');
  r.wartetAufBeleg = z.length; r.belegAeltesteMin = z.length ? Math.max(0, Math.floor((now() - z[0].uploadedAt.getTime()) / 60000)) : 0;
  r.belegRefs = [...new Set(z.map(x => x.id.slice(0, 8)))].slice(0, 50);
  return r;
}

// Loeschung NUR nach nachgewiesener CRM-Uebernahme: ids = 8-stellige Kurzkennungen, die der Abgleich der Wache im CRM gefunden hat.
// Entfernt ausschliesslich 'zugestellt'-Eintraege mit passender Kurzkennung; offen und Quarantaene bleiben unberuehrt.
async function bereinigen({ store, ids }) {
  const ok = new Set((ids || []).filter(x => /^[0-9a-f]{8}$/i.test(x)).map(x => x.toLowerCase()));
  let entfernt = 0;
  for (const it of await store.list('zugestellt')) if (ok.has(it.id.slice(0, 8))) { await store.remove(it.id, 'zugestellt'); entfernt++; }
  return { entfernt, wartetAufBeleg: (await store.list('zugestellt')).length };
}

module.exports = { createBlobStore, storeAusEnv, nachlauf, bereinigen, pfad, UUID };
