// Zustellspur und Referenz: jeder Zustellversuch hinterlaesst eine Zeile ohne Personendaten; Erfolg traegt eine Referenz. Erfundene Daten, kein Netz.
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path');
const next=path.join(__dirname,'..','site-versions','02-next');
const {createContactHandler}=require(path.join(next,'api','contact.js'));
const {createAiwLeadAdapter}=require(path.join(next,'lib','aiw-lead.js'));
const env={AIW_LEAD_ENABLED:'true',AIW_LEAD_TOKEN:'a'.repeat(64),AIW_PRIVACY_NOTICE_VERSION:'test-1',AIW_LEAD_ENDPOINT:'https://leads.nicht-erreichbar.invalid:18444/v1/website-submissions'};
const jr=(s,b)=>new Response(b,{status:s,headers:{'Content-Type':'application/json'}});
const ID='0cacbb6b-1111-4222-8333-444455556666';
const body=()=>({firstName:'Erika',lastName:'Musterfrau',email:'erika.spur@example.invalid',phone:'0431 123456',message:'GEHEIMER TESTTEXT',interests:['trial'],callbackRequested:false,sourcePage:'Kontakt',website:'',submissionId:ID,submittedAt:new Date(Date.now()-1000).toISOString()});
async function run(fetchImpl,eingabe=body()){
 const zeilen=[];let t=1000;
 const handler=createContactHandler({requireReceipt:true,env,log:z=>zeilen.push(z),now:()=>(t+=7),submitLead:createAiwLeadAdapter({env,fetchImpl,timeoutMs:300})});
 let status,out;const res={setHeader(){},status(c){status=c;return this;},json(b){out=b;}};
 await handler({method:'POST',headers:{origin:'https://x.test',host:'x.test','content-type':'application/json','sec-fetch-site':'same-origin'},body:Buffer.from(JSON.stringify(eingabe))},res);
 return {status,out,zeilen};
}
test('Erfolg: Referenz (8 Zeichen) in Antwort und Spur, ok:true',async()=>{
 const r=await run(()=>Promise.resolve(jr(201,'{"accepted":true}')));
 assert.equal(r.status,200);assert.equal(r.out.success,true);assert.equal(r.out.reference,'0cacbb6b');
 assert.deepEqual(r.zeilen,[{ev:'kiels_lead_delivery',ok:true,ref:'0cacbb6b',code:'delivery_success',status:200,ms:7}]);
});
for(const [name,f,status,code] of [
 ['Host nicht erreichbar',()=>Promise.reject(new TypeError('fetch failed')),502,'delivery_failed'],
 ['Ziel 503',()=>Promise.resolve(jr(503,'{}')),503,'delivery_unavailable'],
 ['Zeitueberschreitung',(u,o)=>new Promise((_,rej)=>o.signal.addEventListener('abort',()=>rej(new Error('abort')))),504,'delivery_timeout'],
 ['Kennungskonflikt',()=>Promise.resolve(jr(409,'{}')),409,'idempotency_conflict']]){
 test('Fehlschlag sichtbar: '+name,async()=>{
  const r=await run(f);assert.equal(r.status,status);assert.equal(r.out.success,false);assert.equal(r.out.reference,undefined,'keine Referenz ohne Beleg');
  assert.equal(r.zeilen.length,1);assert.deepEqual({...r.zeilen[0],ms:0},{ev:'kiels_lead_delivery',ok:false,ref:'0cacbb6b',code,status,ms:0});
  const text=JSON.stringify(r.zeilen);for(const klar of ['Erika','Musterfrau','example.invalid','GEHEIMER','0431',ID])assert.equal(text.includes(klar),false,'Personendaten in Spur: '+klar);
 });
}
test('Protokollfehler veraendert die Antwort nicht',async()=>{
 const handler=createContactHandler({requireReceipt:true,env,log:()=>{throw new Error('Senke kaputt');},submitLead:createAiwLeadAdapter({env,fetchImpl:()=>Promise.resolve(jr(201,'{"accepted":true}'))})});
 let status,out;const res={setHeader(){},status(c){status=c;return this;},json(b){out=b;}};
 await handler({method:'POST',headers:{origin:'https://x.test',host:'x.test','content-type':'application/json','sec-fetch-site':'same-origin'},body:Buffer.from(JSON.stringify(body()))},res);
 assert.equal(status,200);assert.equal(out.success,true);
});
test('Ungueltige Eingabe (Validierung) erzeugt keine Zustellspur und keine Referenz',async()=>{
 const r=await run(()=>{throw new Error('darf nicht aufgerufen werden');},{...body(),email:'kaputt'});
 assert.equal(r.status,400);assert.equal(r.zeilen.length,0);assert.equal(r.out.reference,undefined);
});
