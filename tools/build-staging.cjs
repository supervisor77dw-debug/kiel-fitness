const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { extractMediaReferences, productiveSourceFiles } = require("./media-audit.cjs");
const root = path.resolve(__dirname, "..");
const next = path.join(root, "site-versions", "02-next");
const shared = path.join(root, "site-versions", "shared");
const vercelOutput = path.join(root, ".vercel");
const outputArgument = process.argv.indexOf("--output");
const output = outputArgument === -1
 ? path.join(vercelOutput, "output")
 : path.resolve(process.argv[outputArgument + 1] || "");
if (path.dirname(output) !== vercelOutput) {
 throw new Error("Custom build output must be a direct child of .vercel.");
}
if (fs.existsSync(output)) throw new Error("Staging output already exists. Inspect and explicitly remove this generated output before rebuilding.");
const staticRoot = path.join(output, "static");
const functionsRoot = path.join(output, "functions", "api");
const contactFunctionRoot = path.join(functionsRoot, "contact.func");
fs.mkdirSync(staticRoot, { recursive: true });
fs.mkdirSync(path.join(contactFunctionRoot, "lib"), { recursive: true });
const files = [];
function copy(source, destination, relative) {
 fs.mkdirSync(path.dirname(destination), { recursive: true });
 fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
 files.push({ path: relative, sha256: crypto.createHash("sha256").update(fs.readFileSync(source)).digest("hex") });
}
const resources = new Set();
for (const entry of [...productiveSourceFiles(), "robots.txt", "sitemap.xml"]) {
 copy(path.join(next, entry), path.join(staticRoot, entry), entry);
 const text = fs.readFileSync(path.join(next, entry), "utf8");
 for (const reference of extractMediaReferences(text, entry)) {
  if (reference.unsafe) throw new Error(`Unsafe media reference in ${entry}:${reference.line}: ${reference.raw}`);
  resources.add(reference.path);
 }
}
copy(path.join(next, "fehler", "404.html"), path.join(staticRoot, "404.html"), "404.html");
for (const relative of resources) {
 const own = path.join(next, relative);
 const source = fs.existsSync(own) ? own : path.join(shared, relative);
 copy(source, path.join(staticRoot, relative), relative);
}
const handler = fs.readFileSync(path.join(next, "api", "contact.js"), "utf8");
fs.mkdirSync(path.join(contactFunctionRoot, "api"), { recursive: true });
fs.writeFileSync(path.join(contactFunctionRoot, "api", "contact.js"), handler);
for (const file of ["contact.js", "aiw-lead.js"]) {
 copy(path.join(next, "lib", file), path.join(contactFunctionRoot, "lib", file), "function/lib/" + file);
}
copy(path.join(root, "tools", "contact-http.cjs"), path.join(contactFunctionRoot, "contact-http.cjs"), "function/contact-http.cjs");
fs.writeFileSync(path.join(contactFunctionRoot, "entry.cjs"), `const handler = require("./api/contact");
const { MAX_BODY_BYTES } = require("./lib/contact");
const { serveContact } = require("./contact-http.cjs");
module.exports = (req, res) => serveContact(req, res, { handler, maxBytes: MAX_BODY_BYTES });
`);
// Formulardaten nur in Frankfurt verarbeiten (Standard waere iad1/USA).
fs.writeFileSync(path.join(contactFunctionRoot, ".vc-config.json"), JSON.stringify({ runtime: "nodejs22.x", handler: "entry.cjs", launcherType: "Nodejs", maxDuration: 15, regions: ["fra1"] }, null, 2));
// Schutzkopfzeilen fuer jede Antwort. Die Website laedt nichts von fremden Servern und braucht weder Inline-Skripte noch Inline-Stile;
// data: ist fuer die Symbole im Stylesheet noetig. PDF bleiben ohne Inhaltsregel, damit jeder Browser sie im eigenen Betrachter zeigt.
const protectiveHeaders = {
 "X-Content-Type-Options": "nosniff",
 "Referrer-Policy": "strict-origin-when-cross-origin",
 "X-Frame-Options": "SAMEORIGIN",
 "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()"
};
const contentSecurityPolicy = "default-src 'self'; img-src 'self' data:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
fs.writeFileSync(path.join(output, "config.json"), JSON.stringify({
 version: 3,
 routes: [
  // Nur die offizielle Domain darf indexiert werden; Vorschau- und vercel.app-Hosts erhalten noindex.
  { src: "/(.*)", missing: [{ type: "host", value: "www.kiel-fitness.de" }], headers: { "X-Robots-Tag": "noindex, nofollow" }, continue: true },
  { src: "/(.*)", headers: protectiveHeaders, continue: true },
  { src: "^(?!.*\\.pdf$).*$", headers: { "Content-Security-Policy": contentSecurityPolicy }, continue: true },
  { src: "/(.*)", has: [{ type: "host", value: "kiel-fitness.de" }], status: 301, headers: { Location: "https://www.kiel-fitness.de/$1" } },
  // Bisherige Wix-Pfade (pages-sitemap.xml, Stand 2026-11-01) dauerhaft auf die neuen Seiten.
  { src: "^/(kontakt|agbs|kurse|fitness|health|impressum|wellness|datenschutz)/?$", status: 301, headers: { Location: "/$1.html" } },
  { src: "/api/contact", dest: "/api/contact" },
  { handle: "filesystem" },
  { src: "/", dest: "/index.html" },
  // Unbekannte Adressen: eigene Fehlerseite mit Status 404 (Regel wie im Vercel-Standard fuer 404.html).
  { handle: "error" },
  { status: 404, src: "^(?!/api).*$", dest: "/404.html" }
 ]
}, null, 2));
fs.writeFileSync(path.join(output, "staging-manifest.json"), JSON.stringify({
 mode: "staging",
 delivery: "Disabled by default. Server-only AIW_LEAD_ENABLED, AIW_LEAD_ENDPOINT, AIW_LEAD_TOKEN and AIW_PRIVACY_NOTICE_VERSION required; no HighLevel fallback",
 sourceRoot: "site-versions/02-next",
 resources: resources.size,
 files
}, null, 2));
console.log("Staging output prepared:", files.length, "files,", resources.size, "resources. Delivery requires server-only runtime configuration; no credentials embedded.");
