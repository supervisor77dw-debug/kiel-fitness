// AW-20261223-GE-CLAUDE-KIELS-WEBSITE-DESIGNVORSCHAU-001: neuer Kursplan ab 1. Januar 2027, der bisherige gilt bis 31. Dezember 2026.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const next = path.resolve(__dirname, "..", "site-versions", "02-next");
const seite = fs.readFileSync(path.join(next, "kurse.html"), "utf8");
const skript = fs.readFileSync(path.join(next, "script.js"), "utf8").match(/^\(\(\) => \{\r?\n  const TAGE = [\s\S]*?^\}\)\(\);/m)[0];
const ABLAUF = /<p data-gilt-bis="([\d-]+)">[\s\S]*?<\/p>/g;
const block = html => html.match(/<div class="review-note" id="kursplan">([\s\S]*?)<\/div>/)?.[1] ?? "";
const text = html => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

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
