// AW-20261224-GE-CLAUDE-KIELS-WEBSITE-BEWERTUNGSKNOPF-001: Bewertungskarussell der Startseite.
// Echtes Markup und echtes Skript laufen in einem kleinen Ersatz-DOM. Bedient wird wie am Bildschirm: Was inert ist, bekommt weder Klick noch Fokus.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const next = path.resolve(__dirname, "..", "site-versions", "02-next");
const markup = fs.readFileSync(path.join(next, "index.html"), "utf8").match(/<section class="section review-carousel-section[\s\S]*?<\/section>/)[0];
const skript = fs.readFileSync(path.join(next, "script.js"), "utf8").match(/^document\.querySelectorAll\("\[data-review-carousel\]"\)[\s\S]*?^\}\);/m)[0];
const NAMEN = ["Mareike", "Anne Ahorn", "T. Riddle", "Robert Loos", "Michael S.", "Jonas Lennart"];
const BREITE = 100;

function karussell(karten) {
 let fokus = null;
 let band = null;
 class Element {
  constructor(name, attribute = {}) { Object.assign(this, { name, attribute, kinder: [], eltern: null, hoerer: {}, style: {}, dataset: {}, open: false }); }
  get children() { return this.kinder.filter(kind => kind instanceof Element); }
  get isConnected() { return this === body || Boolean(this.eltern?.isConnected); }
  get inert() { return "inert" in this.attribute; }
  set inert(an) { if (an) this.attribute.inert = ""; else delete this.attribute.inert; }
  get textContent() { return this.kinder.map(kind => kind instanceof Element ? kind.textContent : kind).join(""); }
  set textContent(text) { this.kinder = [text]; }
  getAttribute(name) { return this.attribute[name] ?? null; }
  setAttribute(name, wert) { this.attribute[name] = String(wert); }
  removeAttribute(name) { delete this.attribute[name]; }
  matches(auswahl) {
   const [, name, klasse, merkmal] = auswahl.match(/^([a-z]+)?(?:\.([\w-]+))?(?:\[([\w-]+)\])?$/);
   return (!name || this.name === name) && (!klasse || (this.attribute.class || "").split(" ").includes(klasse)) && (!merkmal || merkmal in this.attribute);
  }
  closest(auswahl) { return this.matches(auswahl) ? this : this.eltern?.closest(auswahl) ?? null; }
  contains(anderes) { return anderes === this || Boolean(anderes?.eltern && this.contains(anderes.eltern)); }
  querySelectorAll(auswahl) { return this.children.flatMap(kind => [...(kind.matches(auswahl) ? [kind] : []), ...kind.querySelectorAll(auswahl)]); }
  querySelector(auswahl) { return this.querySelectorAll(auswahl)[0] ?? null; }
  append(kind) { this.kinder.push(kind); if (kind instanceof Element) kind.eltern = this; }
  prepend(kind) { this.kinder.unshift(kind); kind.eltern = this; }
  remove() { this.eltern.kinder = this.eltern.kinder.filter(kind => kind !== this); this.eltern = null; }
  cloneNode() {
   const kopie = new Element(this.name, { ...this.attribute });
   this.kinder.forEach(kind => kopie.append(kind instanceof Element ? kind.cloneNode() : kind));
   return kopie;
  }
  addEventListener(art, tun) { (this.hoerer[art] ||= []).push(tun); }
  sende(art, daten = {}) {
   const ereignis = { type: art, target: this, preventDefault() {}, ...daten };
   for (let knoten = this; knoten; knoten = knoten.eltern) (knoten.hoerer[art] || []).forEach(tun => tun(ereignis));
  }
  focus() { if (this.isConnected && !this.closest("[inert]")) fokus = this; }
  showModal() { this.open = true; }
  close() { this.open = false; this.sende("close"); }
  getBoundingClientRect() {
   if (this !== band) return { left: band.getBoundingClientRect().left + band.children.indexOf(this) * BREITE };
   return { left: Number(/translate3d\((-?[\d.]+)px/.exec(this.style.transform || "")?.[1] ?? 0) };
  }
 }
 const body = new Element("body");
 let offen = body;
 for (const [, ende, name, attribute, text] of markup.matchAll(/<(\/?)([a-z]\w*)([^>]*)>|([^<]+)/g)) {
  if (text) offen.append(text);
  else if (ende) offen = offen.eltern;
  else {
   const kind = new Element(name, Object.fromEntries([...attribute.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map(([, merkmal, wert = ""]) => [merkmal, wert])));
   offen.append(kind);
   offen = kind;
  }
 }
 assert.ok(offen === body, "review markup is not balanced");
 band = body.querySelector("[data-review-track]");

 let jetzt = 0;
 let nummer = 0;
 let messen = null;
 const uhren = new Map();
 const window = {
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  setTimeout(tun, dauer) { uhren.set(++nummer, { tun, zeit: jetzt + dauer }); return nummer; },
  clearTimeout(id) { uhren.delete(id); },
  ResizeObserver: class { constructor(tun) { messen = tun; } observe() {} }
 };
 const document = {
  hidden: false,
  addEventListener() {},
  querySelectorAll: auswahl => body.querySelectorAll(auswahl),
  get activeElement() { return fokus?.isConnected && !fokus.closest("[inert]") ? fokus : body; }
 };
 vm.runInNewContext(skript, {
  window, document, ResizeObserver: window.ResizeObserver, Date: { now: () => jetzt },
  getComputedStyle: () => ({ getPropertyValue: () => String(karten) })
 });

 const viewport = body.querySelector("[data-review-viewport]");
 const dialog = body.querySelector("[data-review-dialog]");
 const imBild = () => band.children.filter(karte => {
  const links = karte.getBoundingClientRect().left;
  return links >= 0 && links < karten * BREITE;
 });
 const k = {
  viewport, dialog, imBild,
  autor: () => body.querySelector("[data-review-dialog-author]").textContent,
  text: () => body.querySelector("[data-review-dialog-text]").textContent,
  stand: () => body.querySelector("[data-review-counter]").textContent,
  platz: karte => band.children.indexOf(karte),
  erreichbar: () => band.children.filter(karte => !karte.inert && karte.getAttribute("aria-hidden") !== "true"),
  knopfImBild: () => imBild().map(karte => karte.querySelector("[data-review-read-full]")).find(Boolean) ?? null,
  hatFokus: element => document.activeElement === element,
  vergehe(dauer) {
   for (const ende = jetzt + dauer; ; ) {
    const [id, uhr] = [...uhren].filter(([, { zeit }]) => zeit <= ende).sort((a, b) => a[1].zeit - b[1].zeit)[0] || [];
    if (!uhr) { jetzt = ende; return; }
    uhren.delete(id);
    jetzt = uhr.zeit;
    uhr.tun();
   }
  },
  klicke(element) {
   let ziel = element;
   while (ziel.closest("[inert]")) ziel = ziel.closest("[inert]").eltern;
   ziel.sende("click");
  },
  taste(key) { document.activeElement.sende("keydown", { key }); },
  blaettere(merkmal) { k.klicke(body.querySelector(merkmal)); },
  geheZu(stand) { while (k.stand() !== stand) { k.blaettere("[data-review-next]"); k.vergehe(900); } },
  drehe(anzahl) { karten = anzahl; messen(); }
 };
 return k;
}

for (const [karten, staende] of [[3, ["1 / 6", "2 / 6", "6 / 6"]], [2, ["1 / 6", "2 / 6"]], [1, ["2 / 6"]]]) {
 test(`review button opens its review in every state that shows it (${karten} in view)`, () => {
  const k = karussell(karten);
  const geoeffnet = [];
  for (let schritt = 0; schritt < 6; schritt++) {
   const knopf = k.knopfImBild();
   if (knopf) {
    k.klicke(knopf);
    assert.equal(k.dialog.open, true, `button does nothing at ${k.stand()}`);
    assert.equal(k.autor(), "Anne Ahorn");
    assert.match(k.text(), /^Ich bin mittlerweile seid fast 4 Jahren Mitglied/);
    k.dialog.close();
    assert.ok(k.hatFokus(knopf), `focus is lost after closing at ${k.stand()}`);
    geoeffnet.push(k.stand());
   }
   k.blaettere("[data-review-next]");
   k.vergehe(900);
  }
  assert.deepEqual(geoeffnet, staende);
 });
}
for (const karten of [3, 2, 1]) {
 test(`keyboard and screen readers get exactly the reviews in view, each once (${karten} in view)`, () => {
  const k = karussell(karten);
  for (const richtung of ["[data-review-next]", "[data-review-previous]"]) {
   for (let schritt = 0; schritt < 6; schritt++) {
    const erste = Number.parseInt(k.stand(), 10) - 1;
    assert.deepEqual(k.imBild().map(karte => karte.querySelector("cite").textContent), Array.from({ length: karten }, (_, platz) => NAMEN[(erste + platz) % 6]));
    assert.deepEqual(k.erreichbar().map(k.platz), k.imBild().map(k.platz), `reachable cards differ from the visible ones at ${k.stand()}`);
    k.blaettere(richtung);
    k.vergehe(900);
   }
  }
 });
}
for (const [start, taste, ziel] of [["6 / 6", "ArrowRight", "1 / 6"], ["1 / 6", "ArrowLeft", "6 / 6"]]) {
 test(`keyboard focus stays on the visible review button from ${start} to ${ziel}`, () => {
  const k = karussell(3);
  k.geheZu(start);
  k.knopfImBild().focus();
  assert.ok(k.hatFokus(k.knopfImBild()), "visible button cannot be focused");
  k.taste(taste);
  k.vergehe(900);
  assert.equal(k.stand(), ziel);
  assert.ok(k.hatFokus(k.knopfImBild()), "focus is not on the visible button");
 });
}
test("closing a review that was opened while the carousel wrapped around returns focus to the visible button", () => {
 const k = karussell(3);
 k.geheZu("6 / 6");
 k.blaettere("[data-review-next]");
 k.klicke(k.knopfImBild());
 assert.equal(k.dialog.open, true, "button does nothing while the cards move");
 k.vergehe(900);
 k.dialog.close();
 assert.equal(k.stand(), "1 / 6");
 assert.ok(k.hatFokus(k.knopfImBild()), "focus is not on the visible button");
});
test("closing a review whose card left the view after rotating the device keeps focus in the carousel", () => {
 const k = karussell(3);
 k.geheZu("6 / 6");
 k.klicke(k.knopfImBild());
 assert.equal(k.dialog.open, true, "button does nothing at 6 / 6");
 k.drehe(2);
 assert.equal(k.knopfImBild(), null);
 k.dialog.close();
 assert.ok(k.hatFokus(k.viewport), "focus left the carousel");
});
