/* Öffnungszeiten als Tagesverlauf: Jede veröffentlichte Zeitspanne wird zum Balken auf einer gemeinsamen Achse von 6 bis 22 Uhr.
   Die Zeiten liest das Skript aus der Tabelle; ohne JavaScript steht die Tabelle unverändert da. */
(() => {
  "use strict";
  const tafel = document.querySelector("[data-v-hours]"), VON = 6, BIS = 22;
  if (!tafel) return;
  let passt = 0;
  for (const dd of tafel.querySelectorAll("dd")) {
    const m = dd.textContent.trim().match(/^(\d\d):(\d\d)[–-](\d\d):(\d\d) Uhr$/);
    if (!m) continue;
    const a = +m[1] + m[2] / 60, e = +m[3] + m[4] / 60;
    if (a < VON || e > BIS || e <= a) continue;
    dd.style.setProperty("--von", (a - VON) / (BIS - VON));
    dd.style.setProperty("--dauer", (e - a) / (BIS - VON));
    dd.classList.add("balken");
    const zeit = document.createElement("span");
    zeit.append(...dd.childNodes);
    dd.append(zeit);
    passt++;
  }
  if (!passt) return;
  const neu = (klasse, text = "") => { const el = document.createElement("div"); el.className = klasse; el.textContent = text; el.setAttribute("aria-hidden", "true"); return el; };
  const achse = neu("achse"), feld = neu("jetzt-feld"), strich = neu("jetzt");
  for (let h = VON; h <= BIS; h += 2) { const s = document.createElement("span"); s.textContent = h === BIS ? h + " Uhr" : h; s.style.setProperty("--von", (h - VON) / (BIS - VON)); achse.append(s); }
  feld.append(strich);
  tafel.prepend(achse, feld);
  tafel.classList.add("verlauf");
  const stellen = () => {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()), [h, m] = t.split(":").map(Number), lage = (h + m / 60 - VON) / (BIS - VON);
    strich.hidden = lage < 0 || lage > 1;
    strich.style.setProperty("--von", lage);
    strich.dataset.text = "jetzt " + t;
    strich.classList.toggle("links", (1 - lage) * feld.clientWidth < 90);
  };
  stellen();
  addEventListener("resize", stellen, { passive: true });
  setInterval(stellen, 30000);
})();
