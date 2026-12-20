const { validateContact, MAX_BODY_BYTES } = require("../lib/contact");
const { createAiwLeadAdapter, besucherIp } = require("../lib/aiw-lead");

// Spur je Zustellversuch, ohne Personendaten: nur Kurzkennung (8 Zeichen der Anfragekennung), Ergebniscode, Status, Dauer.
// Ohne diese Zeile bliebe eine nicht bestaetigte Anfrage serverseitig unsichtbar (stiller Verlust, sobald der Besucher die Seite verlaesst).
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const defaultLog = line => console.log(JSON.stringify(line));

function createContactHandler({ submitLead, requireReceipt = submitLead === undefined, env = process.env, log = defaultLog, now = Date.now } = {}) {
 submitLead ??= createAiwLeadAdapter();
 return async function contact(req, res) {
 res.setHeader("Cache-Control", "no-store");
 res.setHeader("X-Content-Type-Options", "nosniff");
 const reply = (status, body) => res.status(status).json(body);
 if (req.method !== "POST") {
  res.setHeader("Allow", "POST");
  return reply(405, { success: false, code: "method_not_allowed", message: "Bitte sende das Formular per POST." });
 }
 if (req.headers.origin) {
  let origin;
  try { origin = new URL(req.headers.origin); }
  catch (error) {
   if (!(error instanceof TypeError)) throw error;
   return reply(403, { success: false, code: "invalid_origin", message: "Diese Anfrage ist nicht erlaubt." });
  }
  if (!["http:", "https:"].includes(origin.protocol) || origin.host !== req.headers.host) {
   return reply(403, { success: false, code: "invalid_origin", message: "Diese Anfrage ist nicht erlaubt." });
  }
 }
 if (requireReceipt && (!req.headers.origin || (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin"))) {
  return reply(403, { success: false, code: "invalid_origin", message: "Diese Anfrage ist nicht erlaubt." });
 }
 if ((req.headers["content-type"] || "").split(";")[0].trim().toLowerCase() !== "application/json") {
  return reply(415, { success: false, code: "invalid_content_type", message: "Das Formular ben\u00f6tigt JSON-Daten und JavaScript." });
 }
 if (req.headers["content-encoding"]) return reply(415, {success:false,code:"invalid_content_type",message:"Diese Kodierung wird nicht unterstützt."});
 if (Number(req.headers["content-length"]) > MAX_BODY_BYTES) {
  return reply(413, { success: false, code: "body_too_large", message: "Die Anfrage ist zu gro\u00df." });
 }
 let input = req.body;
 if (Buffer.isBuffer(input)) {
  try { input = new TextDecoder('utf8',{fatal:true}).decode(input); }
  catch { return reply(400, {success:false,code:"validation_error",message:"Die Anfrage enthält ungültige Daten."}); }
 }
 if (typeof input === "string") {
  if (Buffer.byteLength(input) > MAX_BODY_BYTES) {
   return reply(413, { success: false, code: "body_too_large", message: "Die Anfrage ist zu gro\u00df." });
  }
  try { input = JSON.parse(input); }
  catch (error) {
   if (!(error instanceof SyntaxError)) throw error;
   return reply(400, { success: false, code: "validation_error", message: "Die Anfrage enth\u00e4lt ung\u00fcltige Daten." });
  }
 }
 if (Buffer.byteLength(JSON.stringify(input ?? null)) > MAX_BODY_BYTES) {
  return reply(413, { success: false, code: "body_too_large", message: "Die Anfrage ist zu gro\u00df." });
 }
 if (requireReceipt && (!input || typeof input.submissionId !== "string" || typeof input.submittedAt !== "string")) {
  return reply(400, { success: false, code: "validation_error", message: "Bitte lade das Formular erneut." });
 }
 const result = validateContact(input);
 if (!result.valid) {
  const spam = typeof input?.website === "string" && input.website !== "";
  return reply(400, {
   success: false, code: spam ? "spam_rejected" : "validation_error",
   message: spam ? "Diese Anfrage konnte nicht verarbeitet werden." : "Bitte \u00fcberpr\u00fcfe deine Angaben.",
   errors: result.errors
  });
 }
 const started = now();
 const delivery = await submitLead({...result.lead, ...(requireReceipt ? {submittedAt:input.submittedAt} : {})}, { besucherIp: besucherIp(req, env) });
 const ref = requireReceipt && UUID.test(input.submissionId) ? input.submissionId.slice(0, 8) : null;
 try { log({ ev: "kiels_lead_delivery", ok: delivery.body?.success === true, ref, code: delivery.body?.code, status: delivery.status, ms: now() - started }); } catch { /* Protokoll darf die Antwort nie veraendern */ }
 return reply(delivery.status, delivery.body?.success === true && ref ? { ...delivery.body, reference: ref } : delivery.body);
 };
}

module.exports = createContactHandler();
module.exports.createContactHandler = createContactHandler;
