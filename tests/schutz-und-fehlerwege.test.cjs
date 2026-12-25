// Schutzkopfzeilen, Fehlerseite, Telefonnummern und Formularfehler. Die Formulare laufen mit den echten Skripten gegen die echte Pruefung des Servers.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { randomUUID } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const next = path.join(root, "site-versions", "02-next");
const { validateContact } = require(path.join(next, "lib", "contact.js"));
const lies = (...datei) => fs.readFileSync(path.join(...datei), "utf8").replace(/\r\n/g, "\n");
const SEITEN = fs.readdirSync(next).filter(name => name.endsWith(".html"));

const bau = path.join(root, ".vercel", `output-schutz-${randomUUID()}`);
execFileSync(process.execPath, [path.join(root, "tools", "build-staging.cjs"), "--output", bau]);
after(() => fs.rmSync(bau, { recursive: true, force: true }));
const regeln = JSON.parse(lies(bau, "config.json")).routes;
const trifft = (regel, adresse) => new RegExp(regel.src.startsWith("^") ? regel.src : `^${regel.src}$`).test(adresse);
// Kopfzeilen, die eine Adresse auf der offiziellen Domain mitbekommt: alle passenden Regeln mit "continue".
const kopfzeilen = adresse => Object.assign({}, ...regeln.filter(regel => regel.continue && !regel.missing && trifft(regel, adresse)).map(regel => regel.headers));

test("jede Antwort traegt die Schutzkopfzeilen, die Inhaltsregel gilt fuer alles ausser PDF", () => {
 for (const adresse of ["/", "/kurse.html", "/gibt-es-nicht", "/home.css", "/assets/logo.png", "/api/contact", "/assets/documents/kiels-kursplan-januar-2027.pdf"]) {
  const kopf = kopfzeilen(adresse);
  assert.equal(kopf["X-Content-Type-Options"], "nosniff", adresse);
  assert.equal(kopf["Referrer-Policy"], "strict-origin-when-cross-origin", adresse);
  assert.equal(kopf["X-Frame-Options"], "SAMEORIGIN", adresse);
  assert.match(kopf["Permissions-Policy"] || "", /camera=\(\), microphone=\(\), geolocation=\(\)/, adresse);
  assert.equal("Content-Security-Policy" in kopf, !adresse.endsWith(".pdf"), adresse);
 }
});
test("die Inhaltsregel laesst nur eigene Dateien und die eingebetteten Symbole des Stylesheets zu", () => {
 const regel = Object.fromEntries((kopfzeilen("/")["Content-Security-Policy"] || "").split("; ").map(teil => teil.split(/ (.*)/)).map(([name, wert]) => [name, wert]));
 assert.deepEqual(regel, {
  "default-src": "'self'", "img-src": "'self' data:", "object-src": "'none'", "frame-src": "'none'",
  "base-uri": "'none'", "form-action": "'self'", "frame-ancestors": "'self'"
 });
});
test("keine Seite und kein Skript braucht eine Ausnahme von der Inhaltsregel", () => {
 for (const seite of [...SEITEN, path.join("fehler", "404.html")]) {
  const html = lies(next, seite);
  assert.doesNotMatch(html, /<style|<base|<iframe|<object|<embed|<[^>]+\sstyle=|<[^>]+\son[a-z]+=/i, seite);
  for (const [, attribute] of html.matchAll(/<script\b([^>]*)>/g)) assert.match(attribute, /\ssrc="\/?[\w-]+\.js"|\stype="application\/ld\+json"/, seite);
 }
 for (const skript of fs.readdirSync(next).filter(name => name.endsWith(".js"))) assert.doesNotMatch(lies(next, skript), /setAttribute\(["']style|\beval\(|new Function\(/, skript);
});

test("unbekannte Adressen zeigen die KIELS-Fehlerseite mit Wegen zurueck", () => {
 const ab = regeln.findIndex(regel => regel.handle === "error");
 const fehler = ab > 0 && regeln.slice(ab + 1).find(regel => regel.status === 404);
 assert.ok(fehler, "Regel fuer unbekannte Adressen fehlt");
 for (const adresse of ["/kurs.html", "/alter/ordner/seite"]) assert.ok(trifft(fehler, adresse), adresse);
 assert.equal(trifft(fehler, "/api/contact"), false);
 const html = lies(bau, "static", fehler.dest);
 // Die Seite erscheint unter jeder Adresse, auch in Unterordnern: Verweise beginnen an der Wurzel und fuehren zu gelieferten Dateien.
 const ziele = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map(treffer => treffer[1]).filter(ziel => !/^(?:https:|tel:|mailto:|#)/.test(ziel));
 for (const ziel of ziele) {
  assert.match(ziel, /^\/[^/]/);
  assert.ok(fs.existsSync(path.join(bau, "static", ziel.split(/[?#]/)[0])), ziel);
 }
 for (const ziel of ["/index.html", "/kurse.html", "/kontakt.html"]) assert.ok(html.match(/<main[\s\S]*<\/main>/)[0].includes(`href="${ziel}"`), ziel);
 const teil = (text, name) => text.match(new RegExp(`<${name}[\\s\\S]*?</${name}>`))[0].replace(/ aria-current="page"/g, "").replace(/ (href|src)="\//g, ' $1="');
 for (const name of ["header", "footer"]) assert.equal(teil(html, name), teil(lies(next, "hausordnung.html"), name), name);
 assert.match(html, /<meta name="robots" content="noindex">/);
});

const PERSON = { firstName: "Erika", lastName: "Muster", email: "erika@example.test", phone: "0431 54020", message: "Test", callbackRequested: false, website: "" };
const ANFRAGEN = {
 "kontakt.html": { ...PERSON, interests: [], sourcePage: "Kontakt" },
 "kinderbetreuung.html": { ...PERSON, schemaVersion: 1, requestType: "childcare_inquiry", sourcePage: "Kinderbetreuung", privacyAccepted: true, marketingConsent: false },
 "firmenfitness.html": { ...PERSON, schemaVersion: 1, requestType: "employer_inquiry", sourcePage: "Firmenfitness", companyName: "Muster GmbH", location: "Kiel" },
 "arbeitgeber-empfehlen.html": { ...PERSON, schemaVersion: 1, requestType: "employer_referral", sourcePage: "Arbeitgeberempfehlen", companyName: "Muster GmbH", location: "Kiel" }
};
const FIRMENFORMULARE = ["firmenfitness.html", "arbeitgeber-empfehlen.html"];

test("jede uebliche Schreibweise der Telefonnummer ergibt eine waehlbare Nummer", () => {
 const nummern = {
  "0431 54020": "+4943154020", "431 54020": "+4943154020", "(0431) 540-20": "+4943154020", "+49 431 54020": "+4943154020", "0049 431 54020": "+4943154020",
  "+49 (0)431 540 20": "+4943154020", "+49 (0) 431 54020": "+4943154020", "0049 (0)431 54020": "+4943154020", "+49 0431 54020": "+4943154020", "0049 0431 54020": "+4943154020",
  "+43 (0)664 1234567": "+436641234567", "+45 12 34 56 78": "+4512345678"
 };
 for (const [formular, angaben] of Object.entries(ANFRAGEN)) for (const [eingabe, soll] of Object.entries(nummern)) {
  assert.equal(validateContact({ ...angaben, phone: eingabe }).lead?.phone, soll, `${formular}: ${eingabe}`);
 }
});

// Ein Formular mit seinem echten Skript: Felder aus der Seite, der Versand endet in der echten Pruefung des Servers.
function formular(seite, suche = "") {
 const quelle = lies(next, seite).match(/<form class="contact-form"[\s\S]*?<\/form>/)[0];
 const f = { gesendet: [], fokus: null };
 class Element {
  constructor(art, text) {
   this.attribute = Object.fromEntries([...text.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, name, wert = ""]) => [name, wert]));
   Object.assign(this, { art, name: this.attribute.name || "", type: this.attribute.type || art, value: this.attribute.value || "", checked: false, hinweis: "", textContent: "", hoerer: {}, dataset: {} });
   for (const name of ["required", "disabled", "hidden"]) this[name] = name in this.attribute;
   for (const [name, wert] of Object.entries(this.attribute)) if (name.startsWith("data-")) this.dataset[name.slice(5).replace(/-(\w)/g, (_, b) => b.toUpperCase())] = wert;
  }
  get validity() { return { valid: !this.hinweis && !(this.required && (this.type === "checkbox" ? !this.checked : !this.value)) }; }
  setCustomValidity(text) { this.hinweis = text; }
  setAttribute(name, wert) { this.attribute[name] = wert; }
  removeAttribute(name) { delete this.attribute[name]; }
  addEventListener(art, tun) { (this.hoerer[art] ??= []).push(tun); }
  focus() { f.fokus = this.name || this.attribute.class; }
  reportValidity() { if (!this.validity.valid) this.focus(); return this.validity.valid; }
  passt(auswahl) {
   const [, art, klasse, name, wert] = auswahl.match(/^(\w+)?(?:\.([\w-]+))?(?:\[([\w-]+)(?:="([^"]*)")?\])?$/);
   return (!art || this.art === art) && (!klasse || (this.attribute.class || "").split(" ").includes(klasse)) && (!name || (name === "required" ? this.required : name in this.attribute && (wert === undefined || this.attribute[name] === wert)));
  }
 }
 const alle = [...quelle.matchAll(/<(input|select|textarea|button|p)\b([^>]*)>/g)].map(([, art, text]) => new Element(art, text));
 const form = new Element("form", quelle.match(/<form\b([^>]*)>/)[1]);
 Object.assign(form, {
  action: "https://www.kiel-fitness.de/api/contact", elements: alle.filter(e => e.art !== "p"), reset() {},
  querySelector: auswahl => alle.find(e => e.passt(auswahl)) || null, querySelectorAll: auswahl => alle.filter(e => e.passt(auswahl)),
  reportValidity: () => form.elements.every(e => e.reportValidity())
 });
 const werte = name => form.elements.filter(e => e.name === name && (e.type !== "checkbox" || e.checked)).map(e => e.value);
 const location = new URL(`https://www.kiel-fitness.de/${seite}${suche}`);
 const document = { referrer: "", body: { dataset: {} }, querySelector: a => form.passt(a) ? form : null, querySelectorAll: a => a.startsWith("[data-") && form.passt(a) ? [form] : [] };
 const umgebung = {
  document, location, URL, URLSearchParams, AbortController, crypto: { randomUUID }, console: { error() {} }, setTimeout: () => 0, clearTimeout() {},
  FormData: class { get(name) { return werte(name)[0] ?? null; } getAll(name) { return werte(name); } has(name) { return werte(name).length > 0; } },
  async fetch(ziel, { body }) {
   const angaben = JSON.parse(body), ergebnis = validateContact(angaben);
   f.gesendet.push(angaben);
   return { ok: ergebnis.valid, json: async () => ergebnis.valid ? { success: true, message: "Danke" } : { success: false, message: "Bitte überprüfe deine Angaben.", errors: ergebnis.errors } };
  }
 };
 f.knopf = form.querySelector('button[type="submit"]');
 f.status = form.querySelector('[role="status"]');
 f.feld = name => form.elements.find(e => e.name === name);
 f.ohneSkriptGesperrt = f.knopf.disabled;
 f.tippe = (name, wert) => { const e = f.feld(name); e.value = wert; for (const tun of [...(e.hoerer.input || []), ...(form.hoerer.input || [])]) tun({ target: e }); };
 f.absenden = async () => { if (!f.knopf.disabled) for (const tun of form.hoerer.submit) await tun({ preventDefault() {} }); };
 vm.runInNewContext(FIRMENFORMULARE.includes(seite) ? lies(next, "firmenfitness.js") : lies(next, "script.js").match(/^const contactForm = [\s\S]*?^if \(contactForm\) \{[\s\S]*?^\}$/m)[0], { ...umgebung, window: umgebung });
 for (const [name, wert] of Object.entries(ANFRAGEN[seite])) if (f.feld(name) && typeof wert === "string") f.tippe(name, wert);
 if (f.feld("privacyAccepted")) f.feld("privacyAccepted").checked = true;
 return f;
}

test("jedes Formular nimmt vollstaendige Angaben an, ohne Skript bleibt sein Knopf gesperrt", async () => {
 for (const seite of Object.keys(ANFRAGEN)) {
  const f = formular(seite);
  assert.equal(f.ohneSkriptGesperrt, true, `${seite}: ohne Skript`);
  await f.absenden();
  assert.deepEqual([f.gesendet.length, f.status.textContent], [1, "Danke"], seite);
 }
});
test("ueberlange Kampagnen-Angaben im Link verhindern keine Anfrage", async () => {
 const suche = "?" + new URLSearchParams({ utm_source: "google", utm_campaign: "Sommer\n" + "k".repeat(300), gclid: "g".repeat(600), fbclid: "f".repeat(600) });
 for (const seite of Object.keys(ANFRAGEN)) {
  const f = formular(seite, suche);
  await f.absenden();
  assert.equal(f.status.textContent, "Danke", seite);
  assert.equal(f.gesendet[0].utmSource, "google", seite);
  assert.match(f.gesendet[0].utmCampaign, /^Sommer k{200,}$/, seite);
 }
});
test("die Firmenformulare verlangen die Telefonnummer schon vor dem Absenden", async () => {
 for (const seite of FIRMENFORMULARE) {
  const f = formular(seite);
  f.tippe("phone", "");
  await f.absenden();
  assert.deepEqual([f.gesendet.length, f.fokus], [0, "phone"], seite);
 }
});
test("die Firmenformulare zeigen, welches Feld falsch ist, und lassen sich danach absenden", async () => {
 for (const seite of FIRMENFORMULARE) {
  const f = formular(seite);
  f.tippe("email", "erika@firma");
  await f.absenden();
  assert.deepEqual([f.fokus, f.feld("email").attribute["aria-invalid"], f.feld("email").hinweis], ["email", "true", "Bitte gib eine gültige E-Mail-Adresse ein."], seite);
  f.tippe("email", "erika@firma.test");
  assert.equal("aria-invalid" in f.feld("email").attribute, false, seite);
  await f.absenden();
  assert.equal(f.status.textContent, "Danke", seite);
 }
});
