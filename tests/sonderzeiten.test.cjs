// AW-20261223-GE-CLAUDE-KIELS-WEBSITE-DESIGNVORSCHAU-001: Sonderoeffnungszeiten des Studios laut offiziellem Aushang (bestaetigt 2026-12-24 10:15 Europe/Berlin).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const home = fs.readFileSync(path.resolve(__dirname, "..", "site-versions", "02-next", "index.html"), "utf8");
const TAGE = [
 ["2026-12-24", "08:00", "14:00"],
 ["2026-12-25", "10:00", "18:00"],
 ["2026-12-26", "10:00", "18:00"],
 ["2026-12-31", "08:00", "14:00"],
 ["2027-01-01", "14:00", "20:00"]
];
const kurz = zeit => String(Number(zeit.slice(0, 2)));
const datum = tag => `${Number(tag.slice(8))}.${Number(tag.slice(5, 7))}.`;
test("opening hours section lists exactly the five confirmed holiday dates", () => {
 const liste = home.match(/<article class="hours" data-sondertage>([\s\S]*?)<\/article>/);
 assert.ok(liste, "holiday list missing");
 const zeilen = [...liste[1].matchAll(/<dt data-tag="([\d-]+)">([^<]+)<\/dt><dd data-tag="([\d-]+)">(\d\d:\d\d)–(\d\d:\d\d) Uhr<\/dd>/g)];
 assert.deepEqual(zeilen.map(z => [z[1], z[4], z[5]]), TAGE);
 for (const z of zeilen) { assert.equal(z[1], z[3]); assert.ok(z[2].endsWith(datum(z[1])), z[2]); }
 assert.equal((liste[1].match(/<d[td]/g) || []).length, 10);
});
test("first screen names the same holiday dates and links to the opening hours", () => {
 const zeile = home.match(/<span class="v-status" data-v-status hidden><\/span><a class="hero-feiertage" href="#oeffnungszeiten" data-sondertage>([\s\S]*?)<\/a> Grasweg 48/);
 assert.ok(zeile, "holiday line missing");
 const tage = [...zeile[1].matchAll(/<span data-tag="([\d-]+)">([\d.]+) (\d+)–(\d+)<\/span>/g)];
 assert.deepEqual(tage.map(t => [t[1], t[2], t[3], t[4]]), TAGE.map(([tag, von, bis]) => [tag, datum(tag), kurz(von), kurz(bis)]));
});
test("structured data overrides the regular week only on the confirmed dates", () => {
 const daten = JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 assert.deepEqual(daten.specialOpeningHoursSpecification, TAGE.map(([tag, opens, closes]) => ({ "@type": "OpeningHoursSpecification", validFrom: tag, validThrough: tag, opens, closes })));
 assert.deepEqual(daten.openingHoursSpecification.map(t => [t.dayOfWeek.length, t.opens, t.closes]), [[5, "06:00", "22:00"], [2, "08:00", "22:00"]]);
});
test("regular studio, sauna and childcare hours stay as published", () => {
 const karte = name => home.match(new RegExp(`<h3>${name}<\\/h3>(<dl>[\\s\\S]*?<\\/dl>)`))[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
 assert.equal(karte("Fitnessstudio"), "Montag–Freitag 06:00–22:00 Uhr Samstag–Sonntag 08:00–22:00 Uhr");
 assert.equal(karte("Kinderbetreuung"), "Montag–Freitag 15:00–19:00 Uhr Samstag–Sonntag 08:30–12:00 Uhr");
 assert.equal(karte("Gemischte Sauna"), "Montag–Freitag 06:30–21:30 Uhr Samstag–Sonntag 08:30–21:30 Uhr");
 assert.equal(karte("Damensauna"), "Montag–Sonntag 08:00–20:00 Uhr");
 assert.equal(karte("Biosauna"), "Montag–Samstag 08:00–20:00 Uhr");
});
