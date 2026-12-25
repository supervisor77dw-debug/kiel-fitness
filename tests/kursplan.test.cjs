// AW-20261223-GE-CLAUDE-KIELS-WEBSITE-DESIGNVORSCHAU-001: Feiertagsplan 25.12.2026 bis 01.01.2027, sonst bis 31. Dezember 2026 der bisherige und ab 2. Januar 2027 der neue Kursplan.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const zlib = require("node:zlib");
const crypto = require("node:crypto");
const next = path.resolve(__dirname, "..", "site-versions", "02-next");
const seite = fs.readFileSync(path.join(next, "kurse.html"), "utf8");
const skript = fs.readFileSync(path.join(next, "script.js"), "utf8").match(/^\(\(\) => \{\r?\n  const TAGE = [\s\S]*?^\}\)\(\);/m)[0];
const block = html => html.match(/<div class="review-note" id="kursplan">([\s\S]*?)<\/div>/)?.[1] ?? "";
const text = html => html.replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// Feiertagsplan des Studios vom 25.12.2026: an diesen Tagen finden nur diese 16 Kurse statt. Raeume sind nicht angegeben. Schluessel: letzter Tag, an dem der Eintrag steht.
const FEIERTAGE = {
 "2026-12-25": ["Fr, 25.12.", "13:00–14:00 Cycling (Nicole)", "13:45–14:15 Core (Mieke)", "14:30–16:00 Yin-Yoga mit Klang (Nicole)", "16:00–17:00 TRX (Tanja)"],
 "2026-12-26": ["Sa, 26.12.", "10:15–11:15 Stretching-Rücken-Mix (Patricia)", "10:30–11:30 TRX (Heiko)", "11:15–12:15 LMI STEP® (Wendy)", "12:15–13:15 BODYPUMP® (Wendy)"],
 "2026-12-31": ["Do, 31.12.", "08:30–09:30 TRX (Annika)", "09:00–10:00 Rückenfitness (Patricia)", "09:00–10:00 Cycling (Heiko)", "10:00–11:00 BODYPUMP® (Mona)", "11:15–12:45 Yoga (Tanja)"],
 "2027-01-01": ["Fr, 01.01.", "14:30–15:30 Cycling (Nicole)", "16:00–17:00 TRX (Tanja)", "16:00–17:30 Yin-Yoga mit Klang (Nicole)"],
};
const GEOEFFNET = { "2026-12-25": ["10:00", "18:00"], "2026-12-26": ["10:00", "18:00"], "2026-12-31": ["08:00", "14:00"], "2027-01-01": ["14:00", "20:00"] };
// Elemente mit letztem Gueltigkeitstag samt Inhalt, auch verschachtelte.
const befristet = html => [...html.matchAll(/<(\w+)[^>]*? data-gilt-bis="([\d-]+)"[^>]*>/g)].map(m => {
 const marke = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, "g"); marke.lastIndex = m.index; let tiefe = 0;
 do tiefe += marke.exec(html)[1] ? -1 : 1; while (tiefe);
 return { ab: m.index, ende: marke.lastIndex, giltBis: m[2], html: html.slice(m.index, marke.lastIndex) };
});
// Je Feiertag: [letzter Tag, [Ueberschrift, Kurs, Kurs, ...]]
const feiertage = html => befristet(block(html)).filter(e => e.html.startsWith("<li")).map(e => [e.giltBis, [text(e.html.match(/<strong>([\s\S]*?)<\/strong>/)[1]), ...[...e.html.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => text(m[1]))]]);
// Zeichenbefehle der PDF-Seite und ihre Texte in Lesereihenfolge.
function pdfSeite() {
 const roh = fs.readFileSync(path.join(next, "assets", "documents", "kiels-kursplan-januar-2027.pdf")), s = roh.toString("latin1");
 const kopf = s.match(new RegExp(`(?:^|\\n)${s.match(/\/Contents (\d+) 0 R/)[1]} 0 obj\\s*<< \\/Length (\\d+) \\/Filter \\/FlateDecode >>\\s*stream\\r?\\n`)), ab = kopf.index + kopf[0].length;
 const befehle = zlib.inflateSync(roh.subarray(ab, ab + +kopf[1])).toString("latin1");
 return { befehle, texte: [...befehle.matchAll(/<([0-9a-f]+)> Tj/g)].map(m => Buffer.from(m[1], "hex").toString("latin1").replaceAll("\x96", "–")) };
}

// Laesst das echte Skript der Seite zur angegebenen Zeit laufen und gibt zurueck, was danach noch auf der Seite steht.
function seiteUm(zeit) {
 const eintraege = befristet(seite).map(e => ({ ...e, dataset: { giltBis: e.giltBis }, weg: false, remove() { this.weg = true; } }));
 class Uhr extends Date { constructor(...werte) { super(...(werte.length ? werte : [Date.parse(zeit)])); } static now() { return Date.parse(zeit); } }
 const document = { readyState: "complete", hidden: false, addEventListener() {}, querySelector: () => null, querySelectorAll: auswahl => auswahl === "[data-gilt-bis]" ? eintraege : [] };
 vm.runInNewContext(skript, { document, Date: Uhr, Intl, setTimeout() {}, addEventListener() {} });
 const weg = eintraege.filter(e => e.weg);
 return seite.split("").filter((_, i) => !weg.some(e => i >= e.ab && i < e.ende)).join("");
}

test("course page names the old plan until 31 December and the new plan from 2 January", () => {
 const plan = block(seite);
 assert.match(plan, /<p data-gilt-bis="2026-12-31"><strong>Bis 31\. Dezember 2026:<\/strong> <a href="assets\/documents\/kiels-kursplan-mai-2026\.pdf" download>/);
 assert.match(plan, /<p><strong>Ab 2\. Januar 2027:<\/strong> <a href="assets\/documents\/kiels-kursplan-januar-2027\.pdf" download>/);
});
test("the old plan stays up to the last minute of 31 December in Berlin", () => {
 for (const zeit of ["2026-12-24T13:00:00Z", "2026-12-31T22:59:59Z"]) {
  assert.match(block(seiteUm(zeit)), /kiels-kursplan-mai-2026\.pdf/, zeit);
  assert.match(block(seiteUm(zeit)), /kiels-kursplan-januar-2027\.pdf/, zeit);
 }
});
test("from 1 January nothing on the page points to the old plan any more", () => {
 for (const zeit of ["2026-12-31T23:00:00Z", "2027-01-15T12:00:00Z"]) {
  const danach = seiteUm(zeit);
  assert.doesNotMatch(danach, /kursplan-mai-2026|Mai 2026|Dezember 2026/, zeit);
  assert.match(block(danach), /kiels-kursplan-januar-2027\.pdf/, zeit);
 }
});
test("the holiday plan comes first and says that only its courses take place, it ends after New Year's Day", () => {
 const kopf = "Kurse an den Feiertagen: An diesen Tagen finden nur diese Kurse statt. Geöffnet haben wir zu den Sonderöffnungszeiten .";
 for (const zeit of ["2026-12-25T08:00:00Z", "2027-01-01T22:59:59Z"]) {
  const jetzt = text(block(seiteUm(zeit)));
  assert.ok(jetzt.startsWith(kopf), `${zeit}: ${jetzt.slice(0, 160)}`);
  assert.ok(jetzt.indexOf("Fr, 01.01.") < jetzt.indexOf("An allen anderen Tagen gilt der normale Kursplan:"), zeit);
  assert.ok(jetzt.indexOf("An allen anderen Tagen gilt der normale Kursplan:") < jetzt.indexOf("als PDF herunterladen"), zeit);
  assert.match(block(seiteUm(zeit)), /<a href="index\.html#oeffnungszeiten">Sonderöffnungszeiten<\/a>/);
 }
 assert.match(text(block(seiteUm("2027-01-01T23:00:00Z"))), /^Ab 2\. Januar 2027: Kursplan Januar 2027 als PDF herunterladen Aktuelle Verfügbarkeit/);
});
test("the January plan is a one-page PDF with its month in the title", () => {
 const pdf = fs.readFileSync(path.join(next, "assets", "documents", "kiels-kursplan-januar-2027.pdf"));
 assert.equal(pdf.subarray(0, 5).toString("latin1"), "%PDF-");
 const roh = pdf.toString("latin1");
 const titel = Buffer.from("KIELS Kursplan Januar 2027", "utf16le").swap16().toString("hex");
 assert.ok(roh.toLowerCase().includes(`/title <feff${titel}>`), "title of the PDF");
 assert.equal((roh.match(/\/Type \/Page\b(?!s)/g) || []).length, 1);
});
test("the holiday plan lists exactly the 16 courses of the studio, nothing cancelled and no room", () => {
 assert.deepEqual(Object.fromEntries(feiertage(seite)), FEIERTAGE);
 assert.equal(Object.values(FEIERTAGE).flat().length - 4, 16);
 assert.doesNotMatch(text(block(seite)), /entf[aä]ll|Raum|24\.12\.|X-Mas/i);
});
test("weekdays are right, every course lies inside the special opening hours", () => {
 const tage = feiertage(seite);
 assert.equal(tage.length, 4);
 for (const [tag, [name, ...kurse]] of tage) {
  assert.equal(name, `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${tag}T12:00:00Z`).getUTCDay()]}, ${tag.slice(8)}.${tag.slice(5, 7)}.`);
  for (const kurs of kurse) { const [, von, bis] = kurs.match(/^(\d\d:\d\d)–(\d\d:\d\d) /); assert.ok(GEOEFFNET[tag][0] <= von && von < bis && bis <= GEOEFFNET[tag][1], `${name} ${kurs}`); }
 }
});
test("each day leaves the list when it is over, after New Year's Day nothing of it is left", () => {
 const tage = Object.keys(FEIERTAGE), um = zeit => feiertage(seiteUm(zeit)).map(z => z[0]);
 assert.deepEqual(um("2026-12-25T22:59:59Z"), tage);
 assert.deepEqual(um("2026-12-25T23:00:00Z"), tage.slice(1));
 assert.deepEqual(um("2026-12-26T23:00:00Z"), tage.slice(2));
 assert.deepEqual(um("2027-01-01T22:59:59Z"), tage.slice(3));
 assert.doesNotMatch(block(seiteUm("2027-01-01T23:00:00Z")), /feiertag|\d\d:\d\d/i);
});
test("the January PDF names the three courses of New Year's Day, the plan itself is untouched", () => {
 const { befehle, texte } = pdfSeite(), plan = befehle.slice(0, 51255);
 assert.equal(crypto.createHash("sha256").update(plan, "latin1").digest("hex"), "a459449011c01f19e4eb32c3652f8cd80f45d1f6a9fe219b10094284ee26756a", "plan as published on 24 December");
 const ab = texte.findIndex(t => t.startsWith("Neujahr"));
 assert.ok(ab > 0, "note in the PDF");
 assert.deepEqual(texte.slice(ab).map(t => t.toUpperCase()), ["Neujahr (01.01.): nur diese Kurse", ...FEIERTAGE["2027-01-01"].slice(1)].map(t => t.toUpperCase()));
 assert.ok(!texte.join(" ").includes("entfallen"));
 assert.equal(texte.filter(t => /^\d\d:\d\d–\d\d:\d\d$/.test(t)).length, 68);
});
