const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const css = fs.readFileSync(path.join(__dirname, "..", "site-versions", "02-next", "home.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const regeln = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, kopf, inhalt]) => ({ kopf: kopf.split(",").map(s => s.trim().replace(/\s+/g, " ")), inhalt }));
// Alle Angaben zu genau diesem Selektor, spaetere gewinnen (gleiches Gewicht)
const angaben = selektor => Object.fromEntries(regeln.filter(r => r.kopf.includes(selektor)).flatMap(r => r.inhalt.split(/;(?![^(]*\))/)).map(a => a.split(/:(.*)/s).map(s => s?.trim())).filter(a => a[1]));
const farbe = wert => {
 const v = wert.match(/^var\((--[\w-]+)\)$/); if (v) return farbe(angaben(":root")[v[1]]);
 const h = wert.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if (h) { const x = h[1].length === 3 ? [...h[1]].map(c => c + c).join("") : h[1]; return [0, 2, 4].map(i => parseInt(x.slice(i, i + 2), 16)).concat(1); }
 const z = wert.match(/^rgba?\(([^)]+)\)$/)[1].split(",").map(Number); return z.length === 4 ? z : [...z, 1];
};
const ueber = (oben, unten) => [0, 1, 2].map(i => oben[i] * oben[3] + unten[i] * (1 - oben[3])).concat(1);
const helligkeit = f => { const l = f.slice(0, 3).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * l[0] + .7152 * l[1] + .0722 * l[2]; };
const kontrast = (a, b) => { const [h, d] = [helligkeit(a), helligkeit(b)].sort((x, y) => y - x); return (h + .05) / (d + .05); };

const KNOPF = 'body[data-page="kurse"] .course-jumps .button';
const leiste = ueber(farbe(angaben('body[data-page="kurse"] .course-jumps-wrap').background), farbe("var(--light-main)"));
const messen = a => kontrast(farbe(a.color), ueber(farbe(a.background), leiste));

test("Kurswelten-Knoepfe: Schrift auf der dunklen Leiste lesbar (mindestens 4,5)", () => {
 const k = messen(angaben(KNOPF)); assert.ok(k >= 4.5, `Kontrast ${k.toFixed(1)}`);
});

test("Kurswelten-Knoepfe: auch mit der Maus darueber lesbar (mindestens 4,5)", () => {
 const k = messen({ ...angaben(KNOPF), ...angaben(`${KNOPF}:hover`) }); assert.ok(k >= 4.5, `Kontrast ${k.toFixed(1)}`);
});
