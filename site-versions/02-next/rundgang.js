/* Auftakt der Startseite: Das Empfangsfoto bekommt räumliche Tiefe, „Rundgang starten“ führt durch vier echte Räume.
   Der Rundgang ist freiwillig, jederzeit zu beenden und hält die Seite nie fest: Scrollen bleibt gewöhnliches Scrollen.
   Ohne WebGL2, bei „Bewegung reduzieren“ oder im Datensparmodus zeigt derselbe Rundgang die Fotos als Standbilder.
   Texte und Ziele der Räume liest das Skript aus der Seite ([data-station]); gepflegt werden sie nur dort. */
(() => {
  "use strict";
  const auftakt = document.querySelector("[data-auftakt]");
  if (!auftakt) return;
  const finde = q => auftakt.querySelector(q), begrenzt = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), misch = (a, b, t) => a + (b - a) * t, weich = t => t * t * (3 - 2 * t);
  const buehne = finde("[data-buehne]"), canvas = finde("canvas"), vorspann = finde(".auftakt-text"), tafel = finde("[data-tafel]"), feld = finde(".tafel-feld");
  const start = finde("[data-start]"), zurueck = finde("[data-zurueck]"), weiter = finde("[data-weiter]"), ende = finde("[data-ende]"), mehr = finde("[data-mehr]"), schritte = [...tafel.querySelectorAll(".schritte button")];
  const ruhig = matchMedia("(prefers-reduced-motion: reduce)"), hochkant = matchMedia("(max-aspect-ratio: 4/5)"), zeiger = matchMedia("(hover: hover) and (pointer: fine)");

  /* Kopfzeile: über dem Foto durchsichtig, danach wie auf den übrigen Seiten */
  new IntersectionObserver(([e]) => document.body.classList.toggle("auftakt-vorbei", !e.isIntersecting), { rootMargin: "-88px 0px 0px 0px" }).observe(vorspann);

  /* Kamerawege in Metern (x rechts, y unten, z hinein): Ankunft und Ende. Den Bildausschnitt bestimmt object-position im CSS. */
  const WEGE = {
    empfang: { quer: [{ x: .06, z: .16 }, { x: .5, z: .95 }], hoch: [{ x: .02, z: .12 }, { x: .42, z: .95, px: .95 }] },
    training: { quer: [{ x: .02, z: .1 }, { x: -.05, z: .62 }], hoch: [{ x: .02, z: .1 }, { x: -.04, z: .62 }] },
    kursraum: { quer: [{ x: 0, z: .2 }, { x: .6, z: 2.7 }], hoch: [{ x: 0, z: .2 }, { x: .35, z: 2.4 }] },
    ruheraum: { quer: [{ x: 0, z: .06 }, { x: .12, y: .05, z: 1.05 }], hoch: [{ x: 0, z: .06 }, { x: .1, y: .04, z: .95 }] }
  };
  /* Der Durchgang vom Empfang zur Trainingsfläche: Ecken im Foto und ihre Tiefe */
  const TUER = [[1232.5, 411.5, .1336], [1488.8, 388, .1714], [1488.8, 695.4, .1714], [1232.5, 660, .1336]].map(([x, y, k]) => ({ u: x / 1600, v: y / 1067, k }));

  const raeume = [...buehne.querySelectorAll(".raum")].map((el, i) => {
    const a = buehne.querySelector(`.punkt[data-raum="${el.dataset.raum}"]`);
    return { i, el, name: el.dataset.raum, img: el.querySelector("img"), netz: el.dataset.src, hoehe: +el.dataset.hoehe, mitte: +el.dataset.mitte, px: .5, py: .5, lauf: 0, laedt: null, quelle: "", punkt: { a, u: +a.dataset.u, v: +a.dataset.v, k: 0, breite: 0, text: a.textContent } };
  });
  const LETZTER = raeume.length - 1;
  let T = null, bereit = false, raeumlich = false;              // Tiefenbild; läuft es; nutzt der laufende Rundgang es
  let imRundgang = false, ort = 0, gezeigt = 0, fahrt = null;    // ort: gewählter Raum, gezeigt: Raum im Bild, fahrt: { von, nach, t }
  let B = 1, H = 1, frei = 1, offen = 1, textUnten = 0, fussOben = 1e4, rand = [], gang = 0, ankunft = 0, zeit = 0, laeuft = 0, blende = 0;
  const blick = { x: 0, y: 0, zx: 0, zy: 0 };

  /* ---- Maße und Fotos ---- */
  function messen() {
    B = buehne.clientWidth; H = buehne.clientHeight;
    frei = imRundgang && hochkant.matches ? H - feld.offsetHeight + 12 : H;        // hochkant steht die Tafel unter dem Foto; 12 px liegen hinter ihren runden Ecken
    if (!T) offen = frei;
    buehne.style.setProperty("--frei", frei + "px");
    const oben = vorspann.getBoundingClientRect().top;
    textUnten = vorspann.querySelector(".intro").getBoundingClientRect().bottom - oben;
    fussOben = vorspann.querySelector(".actions").getBoundingClientRect().top - oben;
    for (const r of raeume) {
      [r.px, r.py] = getComputedStyle(r.img).objectPosition.split(" ").map(w => parseFloat(w) / 100);
      r.punkt.breite = r.punkt.a.offsetWidth;
    }
    if (T) T.groesse(B, H, Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (B * H))));
    if (!anstossen() || blende) punkteSetzen();
  }

  /* Fotos kommen aus den <img> der Seite, nichts wird doppelt geladen. Das Raumnetz steht als data-src im HTML,
     weil der Bau der Website nur Dateien ausliefert, die dort als Verweis stehen (tools/media-audit.cjs). */
  function laden(i) {
    const r = raeume[i];
    if (!r) return Promise.resolve(false);
    return r.laedt ||= (async () => {
      r.img.loading = "eager";
      await r.img.decode();
      r.quelle = r.img.currentSrc;
      if (T) {
        const quer = r.img.naturalWidth > r.img.naturalHeight;
        await T.laden(r.name, { foto: r.img, netz: r.netz, mitte: quer ? r.img.naturalWidth / r.img.naturalHeight * r.hoehe / 3200 : r.mitte });
        r.punkt.k = T.tiefe(r.name, r.punkt.u, r.punkt.v);
        if (!i) { const bis = T.raeume.get(r.name).mass.bis - .0005; rand = [bis, Math.min(bis, .9308)].map(u => Array.from({ length: 21 }, (_, n) => ({ u, v: n / 20, k: T.tiefe(r.name, u, Math.min(n / 20, .999)) }))); }
      }
      return true;
    })().catch(() => { r.laedt = null; if (fahrt?.nach === i) fahrt = null; return false; }).finally(anstossen);
  }
  /* Drehen des Geräts wechselt zwischen Quer- und Hochkant-Foto; dann gilt das neue Bild auch für die Tiefe */
  for (const r of raeume) r.img.addEventListener("load", () => { if (r.quelle && r.quelle !== r.img.currentSrc) { r.laedt = null; laden(r.i); } });

  /* ---- Bildaufbau ---- */
  function kamera(i, t) {
    const r = raeume[i], [a, b] = WEGE[r.name][hochkant.matches ? "hoch" : "quer"], m = T.raeume.get(r.name).mass, breit = (m.bis - m.von) * m.breite;
    const k = { px: misch(r.px, b.px ?? r.px, t), py: r.py, zoom: Math.max(B / breit, offen / m.hoehe) / Math.max(B / breit, H / m.hoehe), sx: 0, sy: (offen - H) * r.py };
    for (const n of ["x", "y", "z"]) k[n] = misch(a[n] || 0, b[n] || 0, t);
    k.x += blick.x * .05; k.y += blick.y * .022;
    return k;
  }

  /* Auf den Durchgang zugehen: Er wächst, bis er den freien Teil der Bühne füllt; danach gleitet der Rahmen nach außen weg */
  function durchgang(kam, t) {
    const rahmen = () => {
      const p = TUER.map(e => T.punkt("empfang", kam, e));
      if (p.some(q => !q)) return null;
      const x = p.map(q => q.x), y = p.map(q => q.y), l = Math.min(...x), o = Math.min(...y), b = Math.max(...x) - l, h = Math.max(...y) - o;
      return { l, mx: l + b / 2, my: o + h / 2, anteil: Math.max(b / B, h / offen) };
    };
    const ruhe = rahmen(), e = weich(begrenzt(t / .74)), d = begrenzt((t - .74) / .26), durch = 1 + 1.15 * d * d;
    if (!ruhe) return null;
    kam.zoom *= Math.pow(ruhe.anteil, -e) * durch; kam.sx = kam.sy = 0;
    const nah = rahmen();
    let mx = misch(ruhe.mx, B / 2, e);
    const my = misch(ruhe.my, offen / 2, e);
    kam.sx = mx - nah.mx; kam.sy = my - nah.my;
    /* Der rechte Bildrand bleibt immer außerhalb des Bildschirms. Der Türrahmen folgt ihm gleich zu Beginn: Der Aufsteller
       daneben zieht vorbei, solange er klein und scharf ist, statt vergrößert neben der Tür zu stehen */
    const innen = kante => B + 2 - Math.min(...kante.map(p => T.punkt("empfang", kam, p)).filter(q => q && q.y > -40 && q.y < offen + 40).map(q => q.x));
    const fehlt = Math.max(innen(rand[0]), innen(rand[1]) * weich(begrenzt(t / .3)) || 0);
    if (fehlt > 0 && fehlt < B) { kam.sx += fehlt; mx += fehlt * (1 - d); }
    /* Der nächste Raum liegt genau hinter der Öffnung und füllt sie bis zu ihrem linken Rand */
    const s = nah.anteil / durch * 1.01;
    return { x: Math.min(mx - B * s / 2, Math.max(B - B * s, nah.l + kam.sx - 1)), y: my - offen * s / 2, w: B * s, h: H * s };
  }

  function ebenen() {
    const empfang = t => { const k = kamera(0, t), a = 1 - Math.pow(1 - ankunft, 3); for (const n of ["x", "y", "z"]) k[n] *= a; return k; };   // sanft vom Foto in den Raum
    if (!fahrt) return [{ raum: raeume[gezeigt].name, kamera: gezeigt ? kamera(gezeigt, raeume[gezeigt].lauf) : empfang(gang) }];
    const { von, nach } = fahrt;
    if (von + nach === 1) {
      const p = .5 - .5 * Math.cos(Math.PI * (nach ? fahrt.t : 1 - fahrt.t)), t = begrenzt((p - .06) / .94), kam = empfang(misch(gang, 1, p)), fenster = t > 0 && T.hat("training") ? durchgang(kam, t) : null, liste = [];
      if (fenster) liste.push({ raum: "training", kamera: kamera(1, raeume[1].lauf), fenster });
      liste.push({ raum: "empfang", kamera: kam, deckung: fenster && [1 - weich(begrenzt((t - .1) / .22)), 1 - weich(begrenzt((t - .93) / .07))] });
      return liste;
    }
    /* Weitere Räume schieben sich von der Seite herein; das Bild darin läuft langsamer als seine Kante */
    const seite = Math.sign(nach - von), e = weich(fahrt.t), alt = von ? kamera(von, raeume[von].lauf) : empfang(gang), liste = [{ raum: raeume[von].name, kamera: alt, hell: 1 - .5 * e }];
    alt.sx = -seite * e * B * .3;
    if (e > 0 && T.hat(raeume[nach].name)) {
      const neu = nach ? kamera(nach, raeume[nach].lauf) : empfang(gang);
      neu.sx = -seite * (1 - e) * B * .3;
      liste.push({ raum: raeume[nach].name, kamera: neu, fenster: { x: seite * (1 - e) * B, y: 0, w: B, h: H } });
    }
    return liste;
  }

  /* ---- Klickbare Stellen im Foto ---- */
  /* Ohne Tiefenbild: Lage im Foto wie object-fit: cover mit object-position */
  function imStandbild(r) {
    const { naturalWidth: nb, naturalHeight: nh } = r.img;
    if (!nb) return null;
    const teil = nb / nh * r.hoehe / 1600, von = teil > .98 || nb > nh ? 0 : begrenzt(r.mitte - teil / 2, 0, 1 - teil), s = Math.max(B / nb, frei / nh);
    return { x: (B - nb * s) * r.px + (r.punkt.u - von) / Math.min(teil, 1) * nb * s, y: (frei - nh * s) * r.py + r.punkt.v * nh * s };
  }
  function punkteSetzen(bild) {
    for (const r of raeume) {
      const p = r.punkt, dran = r.i === gezeigt && !fahrt && ort === gezeigt;
      let q = dran && (bild ? T.punkt(r.name, bild.kamera, p) : imStandbild(r));
      if (q) {                                                     // am Empfang steht rechts der Aufsteller: Beschriftung immer links vom Ring
        const links = !r.i || q.x - 22 + p.breite > B - 12, x = begrenzt(links ? q.x + 22 - p.breite : q.x - 22, 10, B - p.breite - 10);
        const y = !imRundgang && hochkant.matches ? begrenzt(q.y - 22, textUnten + 14, Math.max(textUnten + 14, fussOben - 58)) : q.y - 22;     // nie über Text oder Knöpfen
        p.a.classList.toggle("nach-links", links);
        p.a.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
        if (!imRundgang && hochkant.matches && scrollY > Math.max(40, fussOben - y - 100)) q = null;      // beim Scrollen räumt der Punkt den Platz für die Knöpfe
      }
      p.a.classList.toggle("da", Boolean(q));
    }
  }

  /* ---- Takt: gezeichnet wird nur, solange sich etwas bewegt ---- */
  function takt(jetzt) {
    laeuft = 0;
    if (!T || blende) return;
    const dt = Math.min(64, jetzt - (zeit || jetzt - 16)), folgt = ms => 1 - Math.exp(-dt / ms), da = T.hat("empfang") && !(imRundgang && !raeumlich);
    zeit = jetzt;
    let unruhig = false;
    const naeher = (ist, ziel, k, nah) => { if (Math.abs(ziel - ist) <= nah) return ziel; unruhig = true; return misch(ist, ziel, k); };
    gang = naeher(gang, begrenzt(scrollY / H) * .7, folgt(85), .0005);
    offen = naeher(offen, frei, folgt(150), .3);
    blick.x = naeher(blick.x, blick.zx, folgt(170), .002); blick.y = naeher(blick.y, blick.zy, folgt(170), .002);
    if (da !== bereit) { bereit = da; buehne.classList.toggle("bereit", da); }
    if (!da) { zeit = 0; punkteSetzen(); return; }
    if (ankunft < 1) { ankunft = Math.min(1, ankunft + dt / 1900); unruhig = true; }
    if (fahrt) {
      const fertig = T.hat(raeume[fahrt.nach].name), tuer = fahrt.von + fahrt.nach === 1, vor = fahrt.t;
      fahrt.t = Math.min(fahrt.t + dt / (tuer ? 2500 : 1050) * (fahrt.nach === ort ? 1 : 3), fertig ? 1 : tuer ? .2 : 0);     // wartet vor der Tür, bis der Raum geladen ist
      if (fahrt.t !== vor) unruhig = true;
      if (fahrt.t >= 1) {
        gezeigt = fahrt.nach; fahrt = null; unruhig = true;
        if (gezeigt !== ort) losfahren(); else laden(gezeigt + 1);
      }
    }
    const r = raeume[fahrt ? fahrt.nach : gezeigt];
    if (r.i && (!fahrt || fahrt.t > .1)) r.lauf = naeher(r.lauf, .6, folgt(1700), .002);
    if (scrollY < H) {
      const bild = ebenen();
      T.zeichnen(bild); punkteSetzen(fahrt ? null : bild[0]);
      if (unruhig) return anstossen();
    }
    zeit = 0;
  }
  function anstossen() { if (T && !laeuft) laeuft = requestAnimationFrame(takt); return Boolean(T); }

  /* ---- Rundgang ---- */
  const bistro = document.querySelector('.extras-grid a[href="#bistro-lounge"]')?.closest("article");
  function beschriften(i) {
    const quelle = i ? document.querySelector(`[data-station="${raeume[i].name}"]`) : bistro, verweis = i ? quelle : quelle.querySelector("a");
    const neu = (art, aus) => { const e = document.createElement(art); e.append(...aus.cloneNode(true).childNodes); return e; };
    const bereich = neu("p", i ? quelle.querySelector(".category") : document.querySelector("#bistro-lounge .eyebrow"));
    bereich.className = "category";
    finde("[data-text]").replaceChildren(bereich, neu("h2", quelle.querySelector("h3")), neu("p", quelle.querySelector("h3 + p")));
    mehr.setAttribute("href", verweis.getAttribute("href"));
    mehr.replaceChildren(...neu("span", i ? quelle.querySelector(".card-link") : verweis).childNodes);
    schritte.forEach((s, n) => n === i ? s.setAttribute("aria-current", "step") : s.removeAttribute("aria-current"));
    const hatte = document.activeElement;
    zurueck.hidden = !i; weiter.hidden = i === LETZTER;
    if (i < LETZTER) weiter.textContent = "Weiter: " + schritte[i + 1].textContent;
    for (const e of tafel.querySelectorAll("[data-nur]")) e.hidden = e.dataset.nur !== raeume[i].name;
    if (hatte === zurueck && zurueck.hidden) weiter.focus({ preventScroll: true });
    if (hatte === weiter && weiter.hidden) ende.focus({ preventScroll: true });
  }
  function losfahren() { fahrt = { von: gezeigt, nach: ort, t: 0 }; if (ort) raeume[ort].lauf = 0; laden(ort); }

  function gehe(i) {
    if (!imRundgang || i === ort || !raeume[i]) return;
    ort = i; beschriften(i); tuerSchild(); messen();
    if (raeumlich) { if (!fahrt) losfahren(); anstossen(); }
    else laden(i).then(da => { if (da && ort === i && !raeumlich) standbild(i); });
  }
  function standbild(i) { gezeigt = i; for (const r of raeume) r.el.hidden = r.i !== i; punkteSetzen(); }
  function tuerSchild() { start.textContent = imRundgang ? schritte[1].textContent : raeume[0].punkt.text; }

  function beginnen() {
    if (blende) ausgeblendet();
    imRundgang = true; raeumlich = bereit;
    auftakt.classList.add("im-rundgang"); vorspann.inert = true; tafel.hidden = false;
    scrollTo({ top: 0, behavior: ruhig.matches ? "instant" : "smooth" });
    gehe(1);
    weiter.focus({ preventScroll: true });
  }
  function beenden(zurueckZumStart = true) {
    if (!imRundgang) return;
    const weitWeg = raeumlich && gezeigt + ort > 0;
    imRundgang = false; auftakt.classList.remove("im-rundgang"); vorspann.inert = false; tafel.hidden = true;
    fahrt = null; ort = 0; ankunft = 0; tuerSchild();
    if (weitWeg) { buehne.classList.add("blende"); blende = setTimeout(ausgeblendet, 320); }      // darunter steht immer das Foto des Empfangs
    standbild(0); messen();
    if (zurueckZumStart) start.focus({ preventScroll: true });
  }
  function ausgeblendet() { clearTimeout(blende); blende = 0; buehne.classList.remove("blende"); messen(); }

  start.addEventListener("click", () => imRundgang ? gehe(1) : beginnen());
  for (const art of ["pointerenter", "focus", "touchstart"]) start.addEventListener(art, () => laden(1), { passive: true, once: true });
  weiter.addEventListener("click", () => gehe(ort + 1));
  zurueck.addEventListener("click", () => gehe(ort - 1));
  ende.addEventListener("click", () => beenden());
  schritte.forEach((s, i) => s.addEventListener("click", () => gehe(i)));
  tafel.addEventListener("click", e => { if (e.target.closest('a[href^="#"]')) beenden(false); });
  tafel.addEventListener("keydown", e => { if (e.key === "ArrowRight") gehe(ort + 1); if (e.key === "ArrowLeft") gehe(ort - 1); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !e.defaultPrevented && scrollY < H && !document.querySelector("dialog[open]") && !document.body.classList.contains("navigation-open")) beenden(); });
  /* Am Telefon: im Foto zur Seite wischen */
  let wisch = null;
  buehne.addEventListener("pointerdown", e => { wisch = imRundgang && e.pointerType === "touch" && !e.target.closest(".tafel") ? { x: e.clientX, y: e.clientY } : null; });
  buehne.addEventListener("pointerup", e => { if (!wisch) return; const dx = e.clientX - wisch.x, dy = e.clientY - wisch.y; wisch = null; if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) gehe(ort + (dx < 0 ? 1 : -1)); });

  for (const r of raeume) r.punkt.a.hidden = false;
  addEventListener("resize", messen, { passive: true });
  addEventListener("scroll", () => { if (!anstossen()) punkteSetzen(); }, { passive: true });
  if (document.fonts?.ready) document.fonts.ready.then(messen);
  raeume[0].img.complete ? messen() : raeume[0].img.addEventListener("load", messen, { once: true });

  /* ---- Tiefe: erst wenn die Seite steht; das erste Bild und der Text haben Vorrang ---- */
  function aufhoeren() { T = null; bereit = false; cancelAnimationFrame(laeuft); laeuft = 0; for (const r of raeume) r.laedt = null; buehne.classList.remove("bereit", "blende"); if (imRundgang) { raeumlich = false; fahrt = null; laden(ort).then(() => standbild(ort)); } messen(); }
  function tiefe() {
    if (!window.Tiefenbild || ruhig.matches || navigator.connection?.saveData) return;
    try { T = new window.Tiefenbild(canvas, { verloren: aufhoeren }); } catch (fehler) { canvas.dataset.grund = fehler.message; return; }
    canvas.tiefenbild = T;
    for (const r of raeume) r.laedt = null;
    ruhig.addEventListener("change", () => { if (ruhig.matches && T) aufhoeren(); });
    if (zeiger.matches) addEventListener("pointermove", e => { blick.zx = e.clientX / innerWidth * 2 - 1; blick.zy = e.clientY / innerHeight * 2 - 1; if (scrollY < H) anstossen(); }, { passive: true });
    messen(); laden(0);
  }
  const spaeter = () => (window.requestIdleCallback || (f => setTimeout(f, 200)))(tiefe, { timeout: 1200 });
  document.readyState === "complete" ? spaeter() : addEventListener("load", spaeter, { once: true });
})();
