/* Tiefenbild: zeichnet ein echtes Foto als räumliche Fläche.
   Ein Netz aus wenigen Dreiecken folgt den Raum- und Gerätekanten im Foto; jede Ecke kennt ihre
   Tiefe (k = 1/Entfernung). Bewegt sich die gedachte Kamera, verschiebt sich Nahes stärker als Fernes.
   Es entstehen keine neuen Bildinhalte. Benötigt WebGL2; ohne bleibt die Seite bei den normalen Fotos. */
(() => {
  "use strict";
  const VS = `#version 300 es
in vec4 a;                 // u, v, k, gehört zum Durchgang
uniform vec4 uBild;        // Breite/f, Höhe/f, cx/f, cy/f
uniform vec3 uOrt;         // Kameraort, z zeigt in den Raum
uniform vec2 uDreh;        // sin, cos der Blickrichtung
uniform vec4 uSicht;       // Maßstab und Versatz in Bildschirmkoordinaten
uniform vec2 uAusschnitt;  // Hochkant-Fotos zeigen nur einen Streifen: Anfang, Kehrwert der Breite
out vec2 vUv; out float vDurchgang;
void main() {
  vec2 d = a.xy * uBild.xy - uBild.zw;
  vec3 q = vec3(d - a.z * uOrt.xy, 1.0 - a.z * uOrt.z);
  q = vec3(q.x * uDreh.y - q.z * uDreh.x, q.y, q.z * uDreh.y + q.x * uDreh.x);
  gl_Position = vec4(q.x * uSicht.x + q.z * uSicht.z, -(q.y * uSicht.y + q.z * uSicht.w), q.z - 0.24 * a.z, q.z);
  vUv = vec2((a.x - uAusschnitt.x) * uAusschnitt.y, a.y); vDurchgang = a.w;
}`;
  const FS = `#version 300 es
precision highp float;
in vec2 vUv; in float vDurchgang;
uniform sampler2D uFoto;
uniform vec2 uDeckung;     // Deckkraft im Durchgang und daneben
uniform float uHell, uWeich;
out vec4 farbe;
void main() {
  if (vUv.x < -0.002 || vUv.x > 1.002) discard;
  float deckung = mix(uDeckung.y, uDeckung.x, vDurchgang);
  if (deckung <= 0.004) discard;
  farbe = vec4(texture(uFoto, vUv, uWeich).rgb * uHell * deckung, deckung);
}`;

  class Tiefenbild {
    constructor(canvas, { verloren } = {}) {
      const gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
      if (!gl) throw new Error("WebGL2 nicht verfügbar");
      this.gl = gl; this.canvas = canvas; this.raeume = new Map();
      canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.raeume.clear(); if (verloren) verloren(); });
      const teil = (art, text) => {
        const s = gl.createShader(art); gl.shaderSource(s, text); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const p = gl.createProgram();
      gl.attachShader(p, teil(gl.VERTEX_SHADER, VS)); gl.attachShader(p, teil(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      this.u = Object.fromEntries(["uBild", "uOrt", "uDreh", "uSicht", "uAusschnitt", "uDeckung", "uHell", "uWeich"].map(n => [n, gl.getUniformLocation(p, n)]));
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(7 / 255, 23 / 255, 32 / 255, 1);
      this.feinheit = gl.getExtension("EXT_texture_filter_anisotropic");
      this.breite = 1; this.hoehe = 1;
    }

    groesse(breite, hoehe, dichte) {
      this.breite = breite; this.hoehe = hoehe;
      const w = Math.round(breite * dichte), h = Math.round(hoehe * dichte);
      if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    }

    /* foto: das <img> der Seite (kein zweiter Abruf) oder eine Adresse; mitte: Bildmitte eines Hochkant-Ausschnitts. */
    async laden(name, { foto, netz, mitte = .5 }) {
      const holen = url => fetch(url).then(r => { if (!r.ok) throw new Error(url + " " + r.status); return r; });
      const [bild, roh] = await Promise.all([
        typeof foto === "string" ? holen(foto).then(r => r.blob()).then(b => createImageBitmap(b)) : foto.decode().then(() => createImageBitmap(foto)),
        holen(netz).then(r => r.arrayBuffer()).then(b => new Uint16Array(b))
      ]);
      const gl = this.gl, [n, m, s, breite, hoehe, cx, cy, f, kmax] = roh, ecken = new Float32Array(n * 4), folge = roh.slice(10 + n * 3);
      if (folge.length !== (m + s) * 3) throw new Error("Raumnetz passt nicht: " + name);
      for (let i = 0, q = 10; i < n * 4; i += 4, q += 3) ecken.set([roh[q] / 65535, roh[q + 1] / 65535, (roh[q + 2] & 32767) / 32767 * kmax / 1e4, roh[q + 2] >> 15], i);
      const anteil = Math.min(1, bild.width / bild.height * hoehe / breite), von = anteil > .98 ? 0 : Math.min(Math.max(mitte - anteil / 2, 0), 1 - anteil);
      const mass = { breite, hoehe, cx, cy, f, von, bis: anteil > .98 ? 1 : von + anteil };
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, ecken, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, folge, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      const textur = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, textur);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bild);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (this.feinheit) gl.texParameterf(gl.TEXTURE_2D, this.feinheit.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      if (bild.close) bild.close();
      this.raeume.set(name, { vao, textur, m, s, mass, ecken, folge });
    }

    hat(name) { return this.raeume.has(name); }

    /* Projektion wie object-fit: cover mit object-position (px, py), dazu Zoom und Versatz (sx, sy) in Bildschirmpunkten. */
    sicht(mass, kam) {
      const { breite: w, hoehe: h } = this, b = (mass.bis - mass.von) * mass.breite;
      const s = Math.max(w / b, h / mass.hoehe) * (kam.zoom || 1), px = kam.px ?? .5, py = kam.py ?? .5;
      return [2 * mass.f * s / w, 2 * mass.f * s / h,
        2 * ((w - b * s) * px + (mass.cx - mass.von * mass.breite) * s + (kam.sx || 0)) / w - 1,
        2 * ((h - mass.hoehe * s) * py + mass.cy * s + (kam.sy || 0)) / h - 1];
    }

    /* Ebenen von hinten nach vorn: { raum, kamera, hell, fenster: {x, y, w, h}, deckung: [im Durchgang, daneben] } */
    zeichnen(ebenen) {
      const { gl, u, canvas } = this, d = canvas.width / this.breite;
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const e of ebenen) {
        const r = this.raeume.get(e.raum);
        if (!r) continue;
        const { mass } = r, kam = e.kamera, dreh = kam.dreh || 0, f = e.fenster;
        if (f) {
          const lage = [Math.round(f.x * d), Math.round((this.hoehe - f.y - f.h) * d), Math.round(f.w * d), Math.round(f.h * d)];
          gl.viewport(...lage); gl.enable(gl.SCISSOR_TEST); gl.scissor(...lage);
        } else { gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.SCISSOR_TEST); }
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.uniform4f(u.uBild, mass.breite / mass.f, mass.hoehe / mass.f, mass.cx / mass.f, mass.cy / mass.f);
        gl.uniform3f(u.uOrt, kam.x || 0, kam.y || 0, kam.z || 0);
        gl.uniform2f(u.uDreh, Math.sin(dreh), Math.cos(dreh));
        gl.uniform4f(u.uSicht, ...this.sicht(mass, kam));
        gl.uniform2f(u.uAusschnitt, mass.von, 1 / (mass.bis - mass.von));
        gl.uniform2f(u.uDeckung, ...(e.deckung || [1, 1]));
        gl.uniform1f(u.uHell, e.hell ?? 1);
        gl.bindTexture(gl.TEXTURE_2D, r.textur);
        gl.bindVertexArray(r.vao);
        gl.uniform1f(u.uWeich, 0);
        gl.drawElements(gl.TRIANGLES, r.m * 3, gl.UNSIGNED_SHORT, 0);
        gl.uniform1f(u.uWeich, 2.5);                       // gestreckte Säume weich zeichnen
        gl.drawElements(gl.TRIANGLES, r.s * 3, gl.UNSIGNED_SHORT, r.m * 6);
      }
      gl.bindVertexArray(null);
    }

    /* Tiefe an einer Bildstelle */
    tiefe(raum, x, y) {
      const { ecken: e, folge: t, m } = this.raeume.get(raum);
      for (let i = 0; i < m * 3; i += 3) {
        const a = t[i] * 4, b = t[i + 1] * 4, c = t[i + 2] * 4;
        const n = (e[b + 1] - e[c + 1]) * (e[a] - e[c]) + (e[c] - e[b]) * (e[a + 1] - e[c + 1]);
        if (!n) continue;
        const p = ((e[b + 1] - e[c + 1]) * (x - e[c]) + (e[c] - e[b]) * (y - e[c + 1])) / n, q = ((e[c + 1] - e[a + 1]) * (x - e[c]) + (e[a] - e[c]) * (y - e[c + 1])) / n;
        if (p >= -1e-4 && q >= -1e-4 && p + q <= 1.0001) return p * e[a + 2] + q * e[b + 2] + (1 - p - q) * e[c + 2];
      }
      return 0;
    }

    /* Wo liegt ein Punkt des Fotos (u, v, Tiefe k) gerade auf dem Bildschirm? */
    punkt(raum, kam, { u, v, k }) {
      const r = this.raeume.get(raum);
      if (!r) return null;
      const { mass } = r, dreh = kam.dreh || 0;
      const dx = (u * mass.breite - mass.cx) / mass.f - k * (kam.x || 0), dy = (v * mass.hoehe - mass.cy) / mass.f - k * (kam.y || 0), dz = 1 - k * (kam.z || 0);
      const qx = dx * Math.cos(dreh) - dz * Math.sin(dreh), qz = dz * Math.cos(dreh) + dx * Math.sin(dreh);
      if (qz < .08) return null;
      const s = this.sicht(mass, kam);
      return { x: (qx / qz * s[0] + s[2] + 1) / 2 * this.breite, y: (dy / qz * s[1] + s[3] + 1) / 2 * this.hoehe };
    }
  }
  window.Tiefenbild = Tiefenbild;
})();
