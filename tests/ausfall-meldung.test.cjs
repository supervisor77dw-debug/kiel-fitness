const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createAiwLeadAdapter}=require('../site-versions/02-next/lib/aiw-lead');
// Synthetische Daten. Kein Netz: fetchImpl ist ersetzt. Endpoint = Falkenstein-Eingang (Funnel-Port 10000).
const env={AIW_LEAD_ENABLED:'true',AIW_LEAD_ENDPOINT:'https://we-pilot-fsn1.tail01a4a3.ts.net:10000/v1/website-submissions',AIW_LEAD_TOKEN:'a'.repeat(64),AIW_PRIVACY_NOTICE_VERSION:'synthetic-v1'};
const lead=()=>({firstName:'Synthetisch',lastName:'Test',email:'synthetic@example.invalid',phone:'+494315550100',message:'Test',interests:['trial'],callbackRequested:false,sourcePage:'Kontakt',submissionId:'72f50ed3-67d9-402b-a142-70f331f05b5d',submittedAt:new Date(Date.now()-1000).toISOString()});
const KONTAKT=body=>{assert.match(body.message,/0431 54020/);assert.match(body.message,/mail@kiel-fitness\.de/);assert.equal(body.success,false);};
test('Falkenstein-Endpoint ist konfiguriert (kein Fehlschlag wegen Port 10000)',async()=>{
 let aufrufe=0,url;
 const r=await createAiwLeadAdapter({env,fetchImpl:async u=>{aufrufe++;url=String(u);return new Response('{"accepted":true}',{status:200,headers:{'Content-Type':'application/json'}});}})(lead());
 assert.equal(aufrufe,1);assert.match(url,/^https:\/\/we-pilot-fsn1\.tail01a4a3\.ts\.net:10000\/v1\/website-submissions$/);
 assert.equal(r.status,200);assert.equal(r.body.success,true);
});
test('Eingangshost nicht erreichbar: sichtbare Meldung mit Telefon und E-Mail, kein Erfolg',async()=>{
 const r=await createAiwLeadAdapter({env,fetchImpl:async()=>{throw new TypeError('fetch failed');}})(lead());
 assert.equal(r.status,502);assert.equal(r.body.code,'delivery_failed');KONTAKT(r.body);
});
test('Eingang meldet 503/429/500: Meldung enthaelt Kontaktweg, kein Erfolg',async()=>{
 for(const [status,code,http] of [[503,'delivery_unavailable',503],[429,'delivery_unavailable',503],[500,'delivery_failed',502]]){
  const r=await createAiwLeadAdapter({env,fetchImpl:async()=>new Response('{}',{status})})(lead());
  assert.equal(r.status,http,'Status '+status);assert.equal(r.body.code,code);KONTAKT(r.body);
 }
});
test('Zeitueberschreitung: Meldung enthaelt Kontaktweg und Hinweis auf moegliche Speicherung',async()=>{
 const r=await createAiwLeadAdapter({env,timeoutMs:20,fetchImpl:(u,o)=>new Promise((_,no)=>o.signal.addEventListener('abort',()=>no(Object.assign(new Error('aborted'),{name:'AbortError'}))))})(lead());
 assert.equal(r.status,504);assert.equal(r.body.code,'delivery_timeout');KONTAKT(r.body);assert.match(r.body.message,/bereits gespeichert/);
});
test('nicht konfiguriert / abgeschaltet: Meldung mit Kontaktweg, kein Netzzugriff, kein Synology-Ausweichziel',async()=>{
 for(const e of [{...env,AIW_LEAD_ENABLED:'false'},{...env,AIW_LEAD_TOKEN:''},{}]){
  let aufrufe=0;const r=await createAiwLeadAdapter({env:e,fetchImpl:async()=>{aufrufe++;}})(lead());
  assert.equal(r.status,503);assert.equal(r.body.code,'delivery_not_configured');KONTAKT(r.body);assert.equal(aufrufe,0);
 }
});
test('keine Meldung verraet Host, Port, Token oder interne Details',async()=>{
 for(const fetchImpl of [async()=>{throw new Error('connect ECONNREFUSED 100.104.105.56:10000');},async()=>new Response('{"secret":"x"}',{status:500})]){
  const r=await createAiwLeadAdapter({env,fetchImpl})(lead());
  const s=JSON.stringify(r.body);assert.doesNotMatch(s,/ts\.net|10000|100\.104|ECONNREFUSED|aaaaaaaa|synology/i);
 }
});
