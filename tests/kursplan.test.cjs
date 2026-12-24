// AW-20261223-GE-CLAUDE-KIELS-WEBSITE-DESIGNVORSCHAU-001: neuer Kursplan ab 1. Januar 2027, der bisherige gilt bis 31. Dezember 2026.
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
const ABLAUF = /<p data-gilt-bis="([\d-]+)">[\s\S]*?<\/p>/g;
const block = html => html.match(/<div class="review-note" id="kursplan">([\s\S]*?)<\/div>/)?.[1] ?? "";
const text = html => html.replace(/&nbsp;/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

// Ausfaelle aus dem veroeffentlichten Kursplan der Mitglieder-App (Version 3 vom 24.12.2026, 13:44), nichts abgeleitet. Schluessel: letzter Tag, an dem die Zeile steht.
const AUSFAELLE = {
 "2026-12-25": "Fr, 25.12.: 09:00 BODYPUMP®, 09:00 CYCLING, 18:10 BODYCOMBAT®, 19:15 YIN-YOGA",
 "2026-12-26": "Sa, 26.12.: 08:30 LES MILLS CORE®, 09:00 LES MILLS TONE®, 09:30 TRX",
 "2026-12-31": "Do, 31.12.: 07:00 BODYBALANCE®, 16:20 STRETCHING, 17:00 CYCLING, 17:25 LES MILLS CORE®, 17:45 FLOW YOGA, 18:00 BODYATTACK®, 19:00 FITNESSBOXEN (Fortgeschritten), 19:05 BODYBALANCE®",
 "2027-01-01": "Fr, 01.01.: 09:00 BODYPUMP®, 09:00 CYCLING, 10:10 CORE, 10:50 BODYBALANCE®, 19:15 YIN-YOGA",
};
const tageszeilen = html => [...block(html).matchAll(/<p data-gilt-bis="([\d-]+)">([\s\S]*?)<\/p>/g)].filter(m => /^(Mo|Di|Mi|Do|Fr|Sa|So), \d\d\.\d\d\.:/.test(text(m[2]))).map(m => [m[1], text(m[2])]);
// Zeichenbefehle der PDF-Seite und ihre Texte in Lesereihenfolge.
function pdfSeite() {
 const roh = fs.readFileSync(path.join(next, "assets", "documents", "kiels-kursplan-januar-2027.pdf")), s = roh.toString("latin1");
 const kopf = s.match(new RegExp(`(?:^|\\n)${s.match(/\/Contents (\d+) 0 R/)[1]} 0 obj\\s*<< \\/Length (\\d+) \\/Filter \\/FlateDecode >>\\s*stream\\r?\\n`)), ab = kopf.index + kopf[0].length;
 const befehle = zlib.inflateSync(roh.subarray(ab, ab + +kopf[1])).toString("latin1");
 return { befehle, texte: [...befehle.matchAll(/<([0-9a-f]+)> Tj/g)].map(m => Buffer.from(m[1], "hex").toString("latin1").replaceAll("\x96", "–")) };
}

// Laesst das echte Skript der Seite zur angegebenen Zeit laufen und gibt zurueck, was danach noch auf der Seite steht.
function seiteUm(zeit) {
 const eintraege = [...seite.matchAll(ABLAUF)].map(m => ({ html: m[0], dataset: { giltBis: m[1] }, weg: false, remove() { this.weg = true; } }));
 class Uhr extends Date { constructor(...werte) { super(...(werte.length ? werte : [Date.parse(zeit)])); } static now() { return Date.parse(zeit); } }
 const document = { readyState: "complete", hidden: false, addEventListener() {}, querySelector: () => null, querySelectorAll: auswahl => auswahl === "[data-gilt-bis]" ? eintraege : [] };
 vm.runInNewContext(skript, { document, Date: Uhr, Intl, setTimeout() {}, addEventListener() {} });
 return eintraege.filter(e => e.weg).reduce((html, e) => html.replace(e.html, ""), seite);
}

test("course page names the old plan until 31 December and the new plan from 1 January", () => {
 const plan = block(seite);
 assert.match(plan, /<p data-gilt-bis="2026-12-31"><strong>Bis 31\. Dezember 2026:<\/strong> <a href="assets\/documents\/kiels-kursplan-mai-2026\.pdf" download>/);
 assert.match(plan, /<p><strong>Ab 1\. Januar 2027:<\/strong> <a href="assets\/documents\/kiels-kursplan-januar-2027\.pdf" download>/);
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
test("the note says that only courses fully inside the special opening hours take place and ends after New Year's Day", () => {
 // "vollstaendig": am 1. Januar beginnt ein Kurs vor Studioschluss und endet danach, auch er faellt aus.
 const satz = "An den Feiertagen finden nur Kurse statt, die vollständig in den Sonderöffnungszeiten liegen.";
 for (const zeit of ["2026-12-24T13:00:00Z", "2027-01-01T22:59:59Z"]) {
  assert.ok(text(block(seiteUm(zeit))).includes(satz), zeit);
  assert.match(block(seiteUm(zeit)), /<a href="index\.html#oeffnungszeiten">Sonderöffnungszeiten<\/a>/);
 }
 assert.ok(!text(block(seiteUm("2027-01-01T23:00:00Z"))).includes("Feiertag"));
});
test("the January plan is a one-page PDF with its month in the title", () => {
 const pdf = fs.readFileSync(path.join(next, "assets", "documents", "kiels-kursplan-januar-2027.pdf"));
 assert.equal(pdf.subarray(0, 5).toString("latin1"), "%PDF-");
 const roh = pdf.toString("latin1");
 const titel = Buffer.from("KIELS Kursplan Januar 2027", "utf16le").swap16().toString("hex");
 assert.ok(roh.toLowerCase().includes(`/title <feff${titel}>`), "title of the PDF");
 assert.equal((roh.match(/\/Type \/Page\b(?!s)/g) || []).length, 1);
});
test("the note names every cancelled class with day and time, as published in the app plan", () => {
 assert.deepEqual(Object.fromEntries(tageszeilen(seite)), AUSFAELLE);
 assert.match(text(block(seite)), /Sonderöffnungszeiten liegen\. Diese Kurse entfallen: Fr, 25\.12\.:/);
 for (const [tag, zeile] of Object.entries(AUSFAELLE)) assert.equal(zeile.slice(0, 2), ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(`${tag}T12:00:00Z`).getUTCDay()], tag);
});
test("each day leaves the list when it is over, after New Year's Day nothing of it is left", () => {
 const tage = Object.keys(AUSFAELLE), um = zeit => tageszeilen(seiteUm(zeit)).map(z => z[0]);
 assert.deepEqual(um("2026-12-25T22:59:59Z"), tage);
 assert.deepEqual(um("2026-12-25T23:00:00Z"), tage.slice(1));
 assert.deepEqual(um("2026-12-26T23:00:00Z"), tage.slice(2));
 assert.deepEqual(um("2027-01-01T22:59:59Z"), tage.slice(3));
 assert.doesNotMatch(text(block(seiteUm("2027-01-01T23:00:00Z"))), /entf|\d\d:\d\d/);
});
test("the January PDF names the five classes cancelled on New Year's Day, the plan itself is untouched", () => {
 const { befehle, texte } = pdfSeite(), plan = befehle.slice(0, 51255);
 assert.equal(crypto.createHash("sha256").update(plan, "latin1").digest("hex"), "a459449011c01f19e4eb32c3652f8cd80f45d1f6a9fe219b10094284ee26756a", "plan as published on 24 December");
 const ab = texte.findIndex(t => t.includes("entf"));
 assert.ok(ab > 0, "note in the PDF");
 assert.equal(texte.slice(ab).join(" "), "An Neujahr (01.01.) entfallen: " + AUSFAELLE["2027-01-01"].slice(12).replaceAll(", ", " · ").replace("CORE · ", "CORE "));
 const freitag = texte.slice(texte.indexOf("FREITAG"), texte.indexOf("SAMSTAG")), beginn = freitag.flatMap((t, i) => /^\d\d:\d\d–/.test(t) ? [`${t.slice(0, 5)} ${freitag[i + 2]}`] : []);
 for (const kurs of AUSFAELLE["2027-01-01"].slice(12).split(", ")) assert.ok(beginn.includes(kurs), `${kurs} is a Friday class of the plan`);
 assert.equal(texte.filter(t => /^\d\d:\d\d–\d\d:\d\d$/.test(t)).length, 68);
});
