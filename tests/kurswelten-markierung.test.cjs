// AW-20261223-GE-CLAUDE-KIELS-WEBSITE-DESIGNVORSCHAU-001: Markierung der aktuellen Kurswelt in der klebenden Leiste der Kurse-Seite.
// Das echte Skript laeuft in einer nachgestellten Seite mit den gemessenen Massen. Massstab: Markiert ist die Kurswelt, die unter der Leiste am meisten Platz fuellt.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const next = path.resolve(__dirname, "..", "site-versions", "02-next");
const skript = fs.readFileSync(path.join(next, "script.js"), "utf8").replace(/\r\n/g, "\n").match(/^const courseJumps[\s\S]*?^\}$/m)[0];
const namen = [...fs.readFileSync(path.join(next, "kurse.html"), "utf8").match(/<nav class="course-jumps"[\s\S]*?<\/nav>/)[0].matchAll(/href="#([\w-]+)"/g)].map(treffer => treffer[1]);
const KNOEPFE = [207, 292, 133, 175, 144, 195];
const VORHER = 2000, NACHHER = 1000;
// Fensterhoehe, Unterkante und Breite der klebenden Leiste, Abstand der Kurswelt zur Leiste nach einem Klick, Hoehen der sechs Kurswelten
const GERAETE = {
 PC: { fenster: 900, kante: 152, breite: 1240, abstand: 42, hoehen: [2079, 895, 2509, 3106, 835, 871] },
 Tablet: { fenster: 1180, kante: 152, breite: 780, abstand: 42, hoehen: [1729, 801, 2041, 2593, 697, 757] },
 Handy: { fenster: 844, kante: 136, breite: 350, abstand: 26, hoehen: [2630, 1226, 3269, 4630, 1101, 1161] },
 "hoher Monitor": { fenster: 1920, kante: 152, breite: 1160, abstand: 42, hoehen: [1976, 855, 2398, 2989, 795, 831] }
};

function kurseSeite({ fenster, kante, breite, abstand, hoehen }, { ruhig = false } = {}) {
 const oben = i => VORHER + hoehen.slice(0, i).reduce((a, b) => a + b, 0);
 const links = i => KNOEPFE.slice(0, i).reduce((a, b) => a + b + 12, 0);
 const unterkante = () => Math.max(kante, VORHER - seite.y);
 const hoerer = {}, bilder = [];
 let uhr = null;
 const seite = { y: 0, x: 0, fahrten: [], tastaturfokus: null };
 const knoepfe = namen.map((name, i) => ({
  hash: `#${name}`, attribute: {},
  setAttribute(art, wert) { this.attribute[art] = wert; },
  removeAttribute(art) { delete this.attribute[art]; },
  getBoundingClientRect: () => ({ left: 20 + links(i) - seite.x, right: 20 + links(i) - seite.x + KNOEPFE[i], width: KNOEPFE[i] })
 }));
 const leiste = {
  get clientWidth() { return breite; },
  get scrollLeft() { return seite.x; },
  querySelectorAll: () => knoepfe,
  querySelector: auswahl => auswahl === ":focus-visible" ? seite.tastaturfokus : assert.fail(auswahl),
  getBoundingClientRect: () => ({ left: 20, right: 20 + breite, width: breite, bottom: unterkante() }),
  scrollTo(ziel) { seite.fahrten.push(ziel.behavior); seite.x = Math.max(0, Math.min(ziel.left, links(6) - 12 - breite)); }
 };
 const umgebung = {
  document: {
   querySelector: () => leiste,
   getElementById: name => ({ getBoundingClientRect: () => ({ top: oben(namen.indexOf(name)) - seite.y, bottom: oben(namen.indexOf(name) + 1) - seite.y }) })
  },
  innerHeight: fenster,
  matchMedia: () => ({ matches: ruhig }),
  addEventListener: (art, tun) => { (hoerer[art] ||= []).push(tun); },
  requestAnimationFrame: tun => bilder.push(tun),
  setTimeout: tun => { uhr = tun; return 1; },
  clearTimeout: () => { uhr = null; }
 };
 umgebung.window = umgebung;
 vm.runInNewContext(skript, umgebung);
 const rolle = y => { seite.y = Math.max(0, Math.min(y, oben(6) + NACHHER - fenster)); (hoerer.scroll || []).forEach(tun => tun()); bilder.splice(0).forEach(tun => tun()); };
 return Object.assign(seite, {
  rolle, breiter: neu => { breite = neu; (hoerer.resize || []).forEach(tun => tun()); bilder.splice(0).forEach(tun => tun()); },
  ruhe: () => { const tun = uhr; uhr = null; tun?.(); },
  klick(i) { const ziel = oben(i) - kante - abstand, von = seite.y; for (let schritt = 1; schritt <= 8; schritt++) rolle(von + (ziel - von) * schritt / 8); this.ruhe(); },
  markiert: () => knoepfe.filter(knopf => knopf.attribute["aria-current"] === "location").map(knopf => knopf.hash.slice(1)).join() || "nichts",
  groesste() { const frei = namen.map((_, i) => Math.min(oben(i + 1) - seite.y, fenster) - Math.max(oben(i) - seite.y, unterkante())), meiste = Math.max(...frei); return meiste < 1 ? "nichts" : namen[frei.indexOf(meiste)]; },
  sichtbar: i => links(i) >= seite.x - 1 && links(i) + KNOEPFE[i] <= seite.x + breite + 1,
  ende: oben(6) + NACHHER - fenster
 });
}

test("nach jedem Klick ist genau die angeklickte Kurswelt markiert, auch beim Zurueckspringen", () => {
 for (const [geraet, masse] of Object.entries(GERAETE)) {
  const seite = kurseSeite(masse);
  for (const i of [0, 1, 2, 3, 4, 5, 2, 0]) { seite.klick(i); assert.equal(seite.markiert(), namen[i], `${geraet}: Klick auf ${namen[i]}`); assert.ok(seite.sichtbar(i), `${geraet}: Knopf ${namen[i]} ist in der Leiste zu sehen`); }
 }
});

test("beim Scrollen ist die Kurswelt markiert, die am meisten Platz fuellt, und ohne sichtbare Kurswelt keine", () => {
 for (const geraet of ["PC", "Tablet", "Handy"]) {
  const seite = kurseSeite(GERAETE[geraet]), halte = Array.from({ length: Math.floor(seite.ende / 37) }, (_, n) => n * 37);
  for (const y of [...halte, seite.ende, ...halte.reverse()]) { seite.rolle(y); assert.equal(seite.markiert(), seite.groesste(), `${geraet} bei ${y} px`); }
 }
});

test("die schmale Leiste folgt erst, wenn die Seite ruht, und nur bei einer neuen Kurswelt", () => {
 const seite = kurseSeite(GERAETE.Handy);
 seite.rolle(9500);
 assert.deepEqual([seite.markiert(), seite.fahrten.length], ["cardio", 0]);
 seite.ruhe();
 assert.deepEqual(seite.fahrten, ["smooth"]);
 assert.ok(seite.sichtbar(3));
 seite.x = 0;   // von Hand zurueckgewischt
 seite.rolle(9600); seite.ruhe();
 assert.equal(seite.x, 0);
 seite.breiter(280); seite.ruhe();   // Geraet gedreht
 assert.ok(seite.sichtbar(3));
});

test("reduzierte Bewegung ohne Gleiten, ein sichtbarer Tastaturfokus wird nicht weggeschoben", () => {
 const ruhig = kurseSeite(GERAETE.Handy, { ruhig: true });
 ruhig.rolle(9500); ruhig.ruhe();
 assert.deepEqual(ruhig.fahrten, ["auto"]);
 const seite = kurseSeite(GERAETE.Handy);
 seite.tastaturfokus = {};
 seite.rolle(9500); seite.ruhe();
 assert.deepEqual([seite.markiert(), seite.fahrten.length], ["cardio", 0]);
 seite.tastaturfokus = null;
 seite.rolle(9520); seite.ruhe();
 assert.ok(seite.sichtbar(3));
});
