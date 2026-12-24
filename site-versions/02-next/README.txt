KIELS Next – aktiver Website-Arbeitsstand, finale Harmonisierung, 12.10.2026

Alle Website-Optimierungen erfolgen hier. Current/Archiv und shared bleiben
eingefroren. Eigene Ressourcen unter assets oder wix-clone haben Vorrang vor
dem shared-Snapshot. Versionsarchitektur: ..\README.txt.

Finaler Kursstand 12.10.2026
Kursplan Mai 2026 ist als weiterhin aktuelle Grundlage freigegeben und unter
assets/documents/kiels-kursplan-mai-2026.pdf eingebunden. Der Katalog enthält
28 Kursarten in sechs primären Kategorien. Strength Development und
Wirbelsäulengymnastik sind nicht mehr als aktuelle Karten gelistet; ihre
Bestandsbilder bleiben erhalten. Alle 28 Karten verwenden freigegebene
800-/1200-Pixel-WebPs. Eine App-Verlinkung war im aktiven Next-Stand nicht
vorhanden und wurde daher nicht erfunden.
BODYATTACK nutzt wegen des Hochformats eine eigene vertikale Fokusposition.

Finale Seitenharmonisierung 12.10.2026
- Die Kursseite nutzt das freigegebene responsive Hero-Motiv sowie die finalen
  WebP-Paare für LES MILLS STEP und Ashtanga Yoga. BODYPUMP HEAVY wurde fachlich
  präzisiert; der Katalog bleibt bei 28 Kursarten in sechs Kategorien.
- Die Gesundheitsseite folgt durchgängig dem Weg Verstehen, Analysieren, Planen,
  Trainieren. InBody-Analyse, persönliche Planung, Arztsprechstunde,
  Physiotherapie, Rückenfitness und postnatale Rückbildung sind klar getrennt.
- Das bisherige Dampfbad-Angebot ist entfernt. Eine geplante Infrarotsauna wird
  mit responsive WebPs ausdrücklich als "In Vorbereitung · Visualisierung"
  gezeigt; Bild und Text behaupten keine bereits installierte Kabine.
- Die neuen Bilder bleiben als unveränderte freigegebene WebP-Quelldateien
  erhalten. Responsive Auslieferung erfolgt mit srcset und sizes.

Gemeinsames freigegebenes Designsystem
home.css gilt für alle neun Seiten, script.js für Navigation und Formular.
1240 px maximale Contentbreite; 64 px Abschnittsabstand, mobil 40 px.
Trebuchet MS/Systemfallback; Navy, Weiß, Gelb; Primär-CTA: Probetraining.
Sticky Header: 96 px Desktop/80 px Mobil innen, jeweils plus 1 px Kontur.
Der tatsächliche Header-Offset wird für Sprungziele per ResizeObserver gemessen.
Scrollzustand ändert Hintergrunddeckung, nicht Geometrie.
Mobile Menü bis 760 px, Escape/Fokus/No-JS; Safe-Area, reduced-motion.
Etappe 5D verändert weder CSS noch Header/Footer, Bilder oder Formulartechnik.

Fachlich bestätigt / korrigiert
- Late-Night: 20:00–22:00 Uhr, 27,90 EUR alle 14 Tage, 6 Monate Laufzeit.
  Die frühere offene Abrechnungsfrage ist erledigt; Preis/Laufzeit unverändert.
- Aufbau Rückbildung: für Frauen nach Schwangerschaft/Entbindung, postnatal.
  Falsche frühere Bezeichnung und rückenorientierte Beschreibung korrigiert.
- Rückenfitness: eigenes Gesundheitsangebot, getrennt von der postnatalen
  Rückbildung und konsistent auf Kurs- und Gesundheitsseite benannt.
- Die 28 Angebote entsprechen dem weiterhin freigegebenen Kursplan Mai 2026.
- Pauschaler offener Punkt "Bereichszeiten" entfällt. Bestehende veröffentlichte
  Sauna-/Kinderbetreuungszeiten wurden nicht geändert.
- Kursbeschreibungen gekürzt; Wirkungs-/Heilversprechen und pauschale
  Marketingaussagen entfernt. Du-Ansprache und Programmnamen vereinheitlicht.

Content-/SEO-Prüftabelle
Alle Hauptseiten: genau eine H1, gegliederte H2/H3, eigener Title/Description
und absolute Canonical auf https://www.kiel-fitness.de/. robots.txt und
sitemap.xml sind Teil des Builds. Der globale Vercel-noindex-Header sowie die
seitenbezogenen noindex-Angaben fuer Firmenfitness wurden fuer den Go-Live
entfernt. Die Domain-/DNS-Umschaltung erfolgt weiterhin separat.
Keine SEO-Scores, keine neuen medizinischen Versprechen oder Schema-Fakten.

Seite | Fokus | H1 | Title | Meta Description | Canonical | Interne Links | Alt-Texte | Befund
Home | Fitnessstudio Kiel | Mehr als Fitness. Dein Fitnessstudio in Kiel. | Fitnessstudio Kiel – Sauna, Kurse & Kinderbetreuung | Vorhandene lokale Angebotsbeschreibung beibehalten | index.html | Leistungsseiten, Mitgliedschaft, Kinderbetreuung; Firmenfitness direkt #firmenfitness | Beschreibende Hauptbilder; leere Alt-Texte nur bei dekorativen verlinkten Kartenbildern mit gleichem Textziel | Kürzerer Hero, Google-Rating, unveränderte Tarife
Fitness | Fitnesstraining Kiel | Fitnesstraining in Kiel. Dein Trainingsweg. | Fitnesstraining Kiel – Personal, Ausdauer & Zirkel | Vorhandene Beschreibung beibehalten | fitness.html | Gesundheit, Zirkel, Firmenfitness, Kontakt | Hero/Trainingsbereich konkretisiert | Suchintention in H1; Trainingswege/Betreuung/Zirkel klar
Gesundheit | Gesundheitstraining Kiel | Gesundheitstraining in Kiel. Individuell begleitet. | Gesundheitstraining Kiel – Analyse & Betreuung | Körperanalyse, Sportdiagnostik, Trainingsplanung, Rückenfitness | health.html | Gesundheitskurse, Rückbildung-Anker, Gesundheitsberatung | Gesundheitsmotiv, InBody-Foto und Arztporträt konkretisiert | Klarer Weg von Analyse über Planung zum Training; InBody 770 und Betreuung erläutert
Kurse | Fitnesskurse Kiel | Fitnesskurse in Kiel. Deinen Kurs finden. | Fitnesskurse Kiel – LES MILLS, Yoga & mehr | 28 Kursarten einschließlich Rückbildung und PDF-Kursplan | kurse.html | Sechs Kurswelten, Kursplan, Rückenfitness/Gesundheit, Kontakt | Alle Karten mit eigenem responsivem Kursmotiv | 28 Angebote; sieben ergänzende offizielle LES-MILLS-Links
Wellness | Fitnessstudio mit Sauna Kiel | Dein Fitnessstudio mit Sauna in Kiel. Training und Auszeit. | Fitnessstudio mit Sauna Kiel – Wellness & Ruhe | Bestätigte Saunen, Ruheraum, veröffentlichte Zeiten und geplante Infrarotsauna | wellness.html | Öffnungszeiten, Fitness, Kontakt | Sauna-/Ruheraum-/Wellnessmotive; Infrarotsauna als Visualisierung | H1/Title/Description/Canonical vollständig; Infrarotsauna klar als in Vorbereitung bezeichnet
Kontakt | KIELS Kiel Kontakt / Probetraining | Kontakt zu KIELS in Kiel. Deine Frage zählt. | Kontakt – KIELS Fitness Kiel, Probetraining & Fragen | Vorhandene Adresse/Telefon/Anfragebeschreibung beibehalten | kontakt.html | Öffnungszeiten, Datenschutz; direkte Telefon/Mail/Anfahrt | Logo vorhanden, keine zusätzlichen Inhaltsbilder | Einführung priorisiert echte Telefon-/Mailanfrage; Versandhinweis bleibt
Mitgliedschaft | Tarife / Mitgliedschaft Kiel | Nutzt Home-H1, eigener Abschnitt H2 "Welcher Tarif passt zu dir?" | Nutzt Home-Title | Nutzt Home-Description | index.html (kein separates Dokument) | index.html#mitgliedschaft, Mail-/Telefonberatung | Keine eigenen Bilder; keine künstlichen Alt-Texte | Alle drei Tarifkarten; Late-Night vollständig bestätigt
Rechtsseiten | AGB / Impressum / Datenschutz | Je eine bestehende H1 | Bestehende Titel | Unverändert | Unverändert | Gemeinsame Navigation/Rechtslinks | Gemeinsames Logo | Rechtlicher Hauptinhalt unverändert

LES-MILLS-Verifikation und eingebauter Stand
Grundlage: https://www.lesmills.com/de/programme/ leitet zur offiziellen
Programmübersicht https://www.lesmills.com/de/programme/all weiter.
Am 03.10.2026 wurden die deutschen Programmseiten direkt aufgerufen:
HTTP 200, passender Programmname und deutsche Inhaltsbeschreibung.
Nicht allein aus Namen konstruierte URLs; keine Studios/Blogs/Embeds.

KIELS-Kurs | Offizielles Programm | Offizielle geprüfte URL | Eingebaut
BODYPUMP | BODYPUMP | https://www.lesmills.com/de/programme/bodypump | Ja
BODYBALANCE® | BODYBALANCE | https://www.lesmills.com/de/programme/bodybalance | Ja
BODYATTACK® | BODYATTACK | https://www.lesmills.com/de/programme/bodyattack | Ja
LES MILLS STEP® | LMI STEP | https://www.lesmills.com/de/programme/lmi-step | Ja
BODYCOMBAT® | BODYCOMBAT | https://www.lesmills.com/de/programme/bodycombat | Ja
LES MILLS CORE® | LES MILLS CORE | https://www.lesmills.com/de/programme/les-mills-core | Ja
LES MILLS TONE® | LES MILLS TONE | https://www.lesmills.com/de/programme/les-mills-tone | Ja

LES MILLS STEP wird auf der offiziellen deutschen Seite als LMI STEP geführt.
Step-Abfolgen, Cardio-/Kraftübungen, Step und optionale Gewichtsscheiben stimmen
mit dem vorhandenen KIELS-Kurs überein. Die abweichende offizielle Bezeichnung
bleibt im Linktext transparent.
Vollständiges 28-Angebote-Inventar und Zuordnungsbelege: course-links.json.

UX/Technik der Kurslinks
Je LES-MILLS-Karte genau ein "Mehr über [Programm] erfahren"-Textlink innerhalb
des Karteninhalts. Offizielle Zusatzinformation und neuer Tab werden im
zugänglichen Namen angekündigt; target="_blank", rel="noopener noreferrer".
Keine Trackingparameter, externen Scripts, Embeds oder neue Consent-Logik.
Normale Links laden beim Lesen der KIELS-Seite keine Drittanbieter-Ressourcen.
KIELS-Beschreibungen funktionieren eigenständig, ohne externe Seite zu öffnen.
Die alten unsichtbaren Linktemplates und der BODYPUMP-Offenhinweis entfallen.

Bewusst ohne externe Links
Jumping und Zumba bleiben auf ausdrückliche Freigabe lokal beschrieben.
Kein externer Anbieterlink erforderlich oder gesucht.
Lokale Angebote umfassen unter anderem Aufbau Rückbildung, Rückenfitness, Yoga,
Pilates, Cycling, BBP, Step-BBP, Fitnessboxen, Step Workout, Body Workout, TRX,
Yin-Yoga, Mobility & Stretch, Stretching und Bauch Intensiv.
Rückenfitness verlinkt ausschließlich intern auf health.html#rueckenfitness.
Rückbildung hat den stabilen lokalen Anker kurse.html#rueckbildung.

Kursplan-PDF
Bis 31.12.2026 gilt die freigegebene Fassung Mai 2026, ab 01.01.2027 der
Kursplan Januar 2027 (erstellt mit der KIELS Mitglieder-App, Kurszeiten
geprüft gegen die Vorlage des Studios). Beide sind lokale, versionierte
Ressourcen. Zeilen mit data-gilt-bis blendet script.js nach diesem Tag aus
(Europe/Berlin); ohne JavaScript bleiben sie mit ihrem Gültigkeitszeitraum
sichtbar. Der Build- und Medienaudit prüft auch PDF-Signatur, Pfadauflösung
und Auslieferung. Atem Yoga ist im Januar-Plan neu und hat noch keine eigene
Kurskarte (Text und Bild fehlen).

Zukunftsanforderung: Kursplan-Upload für Mitarbeiter – NICHT IMPLEMENTIERT
Nur berechtigte Mitarbeiter sollen PDF-Pläne einfach austauschen können,
ohne Codeänderung oder vollständiges Website-Deployment.
Vor Umsetzung entscheiden und prüfen:
- Geschützter, authentifizierter Zugriff und Berechtigungen, keine öffentliche
  allgemeine Uploadfunktion; Hosting/Speicherlösung noch nicht festgelegt.
- Einfacher PDF-Upload, serverseitige Dateityp-/Inhalts- und Größenvalidierung;
  zulässige Maximalgröße in der Umsetzung festlegen.
- Möglichst stabile öffentliche Kursplan-URL, kontrollierter atomarer Ersatz.
- Versionierung/Rückfalloption, Rechte und Fehler-/Statusmeldung.
- Bedienung ohne technische Kenntnisse, optional Vorschau vor Veröffentlichung.
Keine Uploadroute, Datenbank oder externer Speicher in Etappe 5D angelegt.

Kontakttechnik und Vercel-Demonstrationsstand
Felder, native/JS/serverseitige Validierung, Honeypot, Attribution, Submission-ID
und relative api/contact-action unverändert. Kein Versand/keine Speicherung.
Eigene API/lib-Kopien; Details des Vertrags: CONTACT.md.
Projekt kiel-fitness, Scope supervisor77dw-debugs-projects, Git main.
Production: https://kiel-fitness.vercel.app/ – Next-Arbeits-/Demonstrationsstand,
nicht die Wix-Unternehmenswebsite. Keine Domain-/DNS-/Nameserveränderung.
vercel.json ruft tools\build-staging.cjs auf, Build Output API v3, Node.js 22.
Es baut nur Next-Seiten, referenzierte Ressourcen und den HTTP-API-Wrapper
tools\contact-http.cjs. Der Function-Handler nutzt HighLevel API v2 nur mit
HIGHLEVEL_PRIVATE_TOKEN und HIGHLEVEL_LOCATION_ID aus der Server-Runtime;
fehlende Variablen bleiben fail-closed. Keine Credentials oder lokalen
Vercel-Daten in Git.
Lokale Vorschau: node tools\preview.cjs, http://127.0.0.1:8766/next/
Tests: node --test tests\*.test.cjs site-versions\01-current\tests\contact.test.cjs
site-versions\02-next\tests\contact.test.cjs (aus Projekt-Root).

Historischer technischer Preview-Stand Etappe 5B (nicht aktueller Inhalt):
https://kiel-fitness-fsiii0hlr-supervisor77dw-debugs-projects.vercel.app/
Deployment dpl_3HGVVToDwq79g1MMq1VcxeYLjMu7, Preview ohne Production-Alias.
Genehmigter Freigabelink nur für dieses Deployment; Zugriffsdaten ausschließlich
lokal im ignorierten .vercel. Projektweiter Login-Schutz unverändert.

Konkrete verbleibende fachliche Punkte
- Nächster Sauna-Samstag: kein konkreter Termin/Programm geliefert.
- Aktueller Betrieb des Dampfbads und Arzt-/Physiotherapie-Termine sind nicht
  neu bestätigt; vorhandene Hinweise zur persönlichen Nachfrage bleiben.
Keine pauschale Liste "offene Bereichszeiten". Keine offenen Late-Night-
Abrechnungsfragen oder fehlenden Gesundheit-/Wellness-Metadaten mehr.

Gestaltungsrunde – Navigation, Oberflächen und Interaktionen, 04.10.2026
Aktiver Prüfstand: lokal unter http://127.0.0.1:8766/next/
Keine Veröffentlichung, produktive Umschaltung oder Änderung an Produktion.

Einheitliches UI-System in home.css:
- Navy/Weiß/Gelb beibehalten; zentrale Glas-, Kontur-, Schatten- und
  Bewegungsvariablen ergänzt. Opake Flächen bleiben der backdrop-filter-Fallback.
- Sticky-Header erhält zurückhaltende Transparenz und einen optischen
  Scrollzustand ohne Geometriewechsel. Aktive Hauptnavigation klar markiert.
- Menüflächen, CTA, Fokus- und Druckzustände sowie Eingabefelder vereinheitlicht.
- Mobile Navigation bis 900 px: eigene aufklappbare Fläche, Scrollbegrenzung,
  Body-Scrollsperre, Escape-Schließen und Fokus-Rückgabe. Keine Dropdowns:
  die bestehende Informationsarchitektur benötigt sie nicht. Wenn JavaScript
  fehlt, bleibt die Navigation als statische Linkliste sichtbar.
- Verlinkte Leistungs-/Kurskacheln erhalten eine subtile Anhebung, Kontur,
  Bildaufhellung und internen Bildzoom. Rein informative Wellnesskacheln
  erhalten nur eine dezente Kontur-/Bildreaktion und erscheinen nicht wie Buttons.
- Blur auf Mobilgeräten wird auf Header/Formular begrenzt; Kartenflächen nutzen
  dort eine stärker deckende Oberfläche als Performance-Fallback.
- Kurswelten-Anker zeigen beim Scrollen die aktive Sektion. Keine neuen
  Inhalte oder Filter erfunden.
- Formulare behalten vorhandene Validierung/Endpunkte; Fokus, Fehler-,
  Disabled- und Statusoberflächen sind deutlicher. Versand und Speicherung
  bleiben aus.
- Keine Scroll-Einblendeanimation. Inhalte bleiben ohne JavaScript sichtbar.
  Reduced Motion schaltet weiches Scrollen und Übergänge ab. Blur wird nur
  auf größeren Flächen eingesetzt; keine Animationsbibliothek.

Vorher-/Nachher-Ansichten (gleiche lokale URLs, gleiche Inhalte):
- Startseite Desktop 1440 px: vorher kompakte Textnavigation und flache
  Kachelkonturen; nachher aktive Navigations-Pille, subtile Glasheaderfläche,
  stärker abgestufte Karten- und CTA-Zustände.
- Startseite Mobil 390 px: vorher einfacher Menüknopf/Grundlayout; nachher
  eigenständiges Menü mit Touch-Zeilen, Escape-/Fokusverhalten und Scrollsperre.
- Wellness/Sauna: nachher eigene Bild-/Konturreaktion, ohne informative
  Saunakarten als Links oder Buttons auszugeben.
Zum direkten Vergleich: /next/index.html und /next/wellness.html.

QA am 04.10.2026:
- Lokale Playwright-Ansichten bei 1440, 1024, 900, 768, 390 und 375 px.
  Kein Dokument-Overflow; Hauptbilder und Seitenstyles laden.
- Desktopnavigation bleibt bei 1440/1024 sichtbar; mobile Navigation ab
  900 px als Menü. Bei 768 px geprüft: Öffnen fokussiert Home, Escape schließt
  und stellt Fokus zum Menüknopf zurück, der Hintergrund scrollt nicht.
  Fallback ohne geladenes JavaScript bei 768 px hält alle acht Menüpunkte sichtbar.
- Aktive Kurswelt folgt der sichtbaren Sektion. Reduced-Motion-Regeln und
  alternative opake Oberflächen sind vorhanden.
- Kontakt- und Firmenfitness-API-Regression: `node --test
  site-versions\02-next\tests\contact.test.cjs` – 19 Tests bestanden.
  Firmenfitness bleibt bei delivery_not_configured, ohne Erfolgssignal;
  Eingaben bleiben erhalten.
- Gesamte bestehende Suite: `node --test tests\*.test.cjs
  site-versions\01-current\tests\contact.test.cjs
  site-versions\02-next\tests\contact.test.cjs` – 64 Tests bestanden.
- Geprüfte Seiten: Startseite, Fitness, Gesundheit, Wellness, Kurse, Kontakt,
  Firmenfitness und Arbeitgeberempfehlung. Firmenfitness bleibt außerhalb
  der Hauptnavigation.

Eingeschränkte Prüfung: Screenshots wurden in der lokalen Browseransicht
vor/nach der Änderung visuell verglichen; keine Bilddateien in den Website-
Ordner geschrieben. Tastaturfokus/Escape und Touch-Breakpoint wurden geprüft;
ein vollständiger Screenreader-/Gerätetest steht aus. Die Kursseite hat keine
Filtertabs, sondern vorhandene Sprunglinks; deren aktive Sektion wird markiert.
Historische Wix-Snapshots und vorhandene Löschungen unter shared/wix-clone
blieben außerhalb des Bearbeitungsumfangs.

HighLevel-API-v2-Integration, 04.10.2026
- Der gemeinsame Endpoint api/contact nutzt die serverseitige REST-API v2
  und die Vercel-Runtime-Variablen HIGHLEVEL_PRIVATE_TOKEN und
  HIGHLEVEL_LOCATION_ID. Die lokale Vorschau bleibt unabhängig davon
  deaktiviert; kein Credential wird in statische Dateien eingebettet.
- Custom-Field-IDs/Optionen werden durch GET locations/{id}/customFields
  aufgelöst. Kontakte werden per E-Mail und Telefon gesucht; eindeutige
  Treffer werden aktualisiert, uneindeutige Treffer abgebrochen, neue
  Kontakte über contacts/upsert mit Duplikat-Anlage ausgeschaltet erstellt.
- Kontakt-, Firmenfitness- und Empfehlungsformulare nutzen dieselbe Route.
  Erfolg wird nur nach einer API-Bestätigung mit Kontakt-ID angezeigt;
  Fehler erhalten Eingaben und erhalten keine Provider-/Lead-Daten im Log.
- GET /api/highlevel-readiness prüft in der Vercel-Function-Umgebung
  ausschließlich Variablen-Präsenz und vorhandene Felddefinitionen/
  Dropdown-Optionen. Keine IDs, Secrets oder Lead-Daten in der Antwort;
  ausschließlich GET-Aufrufe, keine Schreiboperation. Ergebnis je warmer
  Function-Instanz fünf Minuten gecacht.
- Automatisierte Tests verwenden ausschließlich gemockte API-Antworten.
  Der lokale Prozess hatte keine der beiden HighLevel-Variablen; Runtime-
  Erkennung des neuen Functions-Builds kann erst nach freigegebenem Deploy
  geprüft werden. Kein Live-Testlead, Push oder Deployment ausgeführt.
- Vor produktivem Einsatz: Rechtsgrundlagen fuer allgemeine Kontaktanfragen,
  Arbeitgeberanfragen und Empfehlungen durch den Verantwortlichen festlegen
  sowie wirksame Auftragsverarbeitungsvereinbarungen mit Vercel und
  HighLevel/LeadConnector bestaetigen. Die Datenschutzerklaerung beschreibt
  die technische Verarbeitung und verwendet Loeschkriterien statt einer
  unbelegten festen Aufbewahrungsfrist.
  Technische Einzelheiten: CONTACT.md.

UX- und Design-Finishing – lokaler Abnahmestand, 05.10.2026
Zunächst lokal abgenommen; Commit, Push auf main und Production-Deployment
am 05.10.2026 ausdrücklich freigegeben. Visuelle Production-Endabnahme folgt separat.
Vor Veröffentlichung ausschließlich "Kennst du schon die KIELS App?" aus dem
allgemeinen Tariftext entfernt. Dort war kein weiterer App-Absatz vorhanden;
die folgende Late-Night-Tarifinformation bleibt unverändert. Keine künstliche
neue App-Platzierung und keine weiteren Designänderungen.
Production-Smoke nach erstem UX-Deployment: firmenfitness.js wurde vom
bestehenden Build nicht kopiert (HTTP 404 auf beiden Firmenfitness-Seiten).
Mit separater ausdrücklicher Freigabe ausschließlich die Build-Dateiliste
ergänzt; vorhandenes JavaScript und Formularlogik unverändert. Neue Regression
prüft alle von HTML referenzierten lokalen JS-/CSS-Dateien im frischen Artefakt.
Vollständiger Testlauf einschließlich dieser Artefakt-Regression: 71/71 bestanden.
Nachträgliche freigegebene Textkorrektur am 05.10.2026: den zusätzlichen
Late-Night-Absatz unter den Tarifkarten entfernt. Allgemeiner Vergünstigungs-
absatz und Late-Night-Tarifkarte unverändert; keine Preis-/Design-/Logikänderung.

Finaler Premium-Politur-Pass, 05.10.2026 (zunächst nur lokal)
- Alle elf sichtbaren Demo-/Entwicklungs-Footerhinweise vollständig aus HTML
  entfernt. Kontakt-/Rechtsnavigation und Footeraktionen unverändert.
- Gemeinsame Dark-Layer mit oberen Lichtkanten, weichen Tiefenschatten und
  punktuellen radialen Verläufen. Vorhandene Glasflächen und opake Fallbacks
  erhalten, mobil ohne zusätzlichen Kartenblur.
- Fitness goldener/dynamischer, Gesundheit blaugrün/ruhiger, Wellness warm,
  Firmenfitness kühler/sachlicher. Bereichstokens gelten auch für Karten,
  nicht nur für den Seitenhintergrund. Keine Animationen oder neuen Widgets.
- Google-Rating unverändert 4,7/5, 183 Bewertungen. Eigene visuell klarere
  Ratingfläche; drei leere Originalbewertungs-Karten in einem inaktiven
  HTML-template vorbereitet, ohne sichtbare Platzhalter oder Rezensionen.
  Erst nach Lieferung von drei belegten Zitaten, Autoren und Quellen befüllen
  und bewusst einsetzen. Kein automatisches Einblenden oder Abrufen.
- Keiser-Videos als drei getrennte, nummerierte Linkflächen statt flacher
  Linkliste gestaltet; Namen, Ziele und Unterstützungstexte unverändert.
- Bestehender Hamburger auch unter 760 px erhalten. Tablet-Menü bis 900 px
  bewusst unverändert, damit bei 768 px keine überbreite Desktopnavigation
  entsteht. Mobile Schnellaktionen und gesamte JavaScript-Logik unverändert.
- Inhaltsgrids unter 700 px einspaltig, einschließlich Trust- und Footergrid;
  Eingabegruppen wie Telefon-/Checkboxzeilen bleiben zusammengehörig.
- Keine Popularitätskennzeichnung, neuen Kanäle, Preis-/Leistungsänderungen.
- Commit und Push des gesamten Premium-Passes am 05.10.2026 freigegeben.
  Nach ausdrücklicher Rückfrage bleiben der alte untracked Asset-Sync-Workflow
  und fünf .bak-Sicherungen lokal; sie gehören nicht zu diesem Arbeitsstand.
- Abschlussprüfung: 72/72 Tests bestanden. Zusätzlicher Browserlauf auf allen
  elf Seiten bei 1440/1024/768/390/375 px und an der 699-px-Grenze: 66 Ansichten
  ohne horizontale Überläufe, sichtbare Demo-Footer oder JavaScript-Fehler.
  Alle sichtbaren Link-/Button-/Eingabeziele mindestens 44 x 44 px; Checkboxen
  über ihre klickbaren Labels gemessen, aufgeklappte Menüs separat geprüft.
  Alle Inhaltsgrids unter 700 px einspaltig. Die Review-Vorlage bleibt inert.
- Alle elf Seiten gegen den freigegebenen HEAD verglichen: bestehender Inhalt
  bytegleich nach Ausklammern der entfernten Footer-Spans und der neuen inaktiven
  Review-Vorlage. Keine Skript-, API-, Formular- oder HighLevel-Datei verändert.
- Ergänzend Navigation/Anker, Touch, Fokusumlauf, No-JS und Reduced Motion sowie
  lokale fail-closed Formularfehler geprüft. Kein echter Lead-/Productiontest.
  Desktop-/Mobilansichten und Trust-/Keiser-/Wellnessdetails visuell kontrolliert.
- Die angestrebten 9+/10 sind eine subjektive visuelle Abnahme, kein messbarer
  Testwert. Echte Geräte und vollständiger Screenreadertest bleiben ausstehend.

Micro-Polish, 05.10.2026 (lokal, noch nicht veroeffentlicht)
- Nur Startseiten-Zielkarten Gesundheit/Kurse: feine helle 1-px-Innenkante
  mit 11 % Deckkraft; vorhandene Schatten/Hover/Glow unveraendert.
- Nur unter 375 px: breite Zielkarten mit 20 statt 24 px Innenabstand,
  21 statt 22 px Titel und leicht kompakteren Textabstaenden/Fliesstext.
  Diese Kompaktregeln greifen bei 375/390 px und groesser nicht.
- Firmenfitness-Herobild offen: vorhandene Fitness-/Keiser-Motive geprueft,
  aber keine geeignete authentische KIELS-Firmenfitness-Aufnahme belegt.
  Studiotour zeigt Umkleiden und eignet sich nicht fuer diesen Hero.
  Kein Ersatz-Stockshot, Download oder Bildgenerierung; Hero unveraendert.
- Keine HTML-Inhalte, Navigation, Preise, Formulare oder Skripte veraendert.
- QA: 73/73 Tests bestanden; 40 Ansichten bei den fuenf geforderten Breiten,
  Anker/Navigation/Touch/No-JS/Reduced Motion und lokale fail-closed Formulare
  erfolgreich. Keine JavaScript-Fehler, lokaler gemessener CLS 0.
- Zusaetzlich 320/360/374 px gegen vorher verglichen: Familienkarte ca. 22 bis
  44 px niedriger, keine abgeschnittenen Texte oder horizontalen Ueberlaeufe.
  Bei 375/390/768/1024/1440 px Kartenmasse, Schriftgroessen, Innenabstaende
  und Schatten exakt unveraendert. Gesundheit/Kurse nur mit neuer Innenkante.

Umsetzung / Kundennutzen
- Startseiten-Hero auf "Mehr als Fitness. Dein Fitnessstudio in Kiel." gekürzt.
  Der bestehende Intro nennt weiterhin Fläche, Kurse, Wellness, Betreuung und
  Kinderbetreuung. Kostenloses Probetraining und Studio-Einstieg bleiben sichtbar.
- Früher Google-Trust-Layer mit 4,7/5 und 183 Bewertungen, vom Auftraggeber
  am 05.10.2026 bereitgestellt. Kein Live-Abruf, Drittanbieter-Widget, Tracking,
  Bewertungszitat oder erfundener Autor. Rating, Anzahl, Stand und Link sind
  zusammen in der einzelnen review-proof-Sektion von index.html editierbar.
  Der Google-Maps-Suchlink identifiziert KIELS und die Adresse; kein direkter
  Review-Permalink oder Live-Synchronisation behauptet.
- Bestehendes "Warum KIELS?" als Trust-Ebene beibehalten; keine neue
  Mitgliederzahl oder unbestätigte Eigenschaft ergänzt.
- Zentrale Dark-Oberflächen differenziert: Gesundheit etwas ruhiger,
  Kurse dynamischer, Wellness wärmer, Firmenfitness sachlicher. Keine neue
  Stylesammlung; vorhandene Tokens, Bilder und Seitenaufteilung bleiben.
- Gemeinsame Tarifleistungen sichtbarer eingerahmt. Preise, Laufzeiten und
  einmalige Pauschale unverändert; keine Monatsumrechnung und keine unbestätigte
  Zuordnung einzelner Leistungen zu einem bestimmten Tarif.
- Telefon direkt am Startseiten-Hero und beim bestehenden Kinderbetreuungs-
  Zeitblock erreichbar. Altersgruppen, Kosten und Ansprechpartner nicht geraten.
- Desktop-CTA jetzt auch bei 1024 px sichtbar; mobile Schnellaktionen bei
  768 px ebenfalls außerhalb des Menüs erreichbar. Hamburger-/Schließen-Symbol
  im gesamten mobilen Menübereich definiert. Menüscrollraum berücksichtigt
  die unten stehenden Aktionen.
- Headeroffset statt zusätzlichem Pixelabstand aus tatsächlicher Höhe ermittelt;
  Mitgliedschaft als aktives Sprungziel markiert. No-JS-Menü bleibt sichtbar,
  der hohe No-JS-Header ist mobil nicht sticky.
- Bildzoom/Anhebung nur bei Maus mit geeignetem Pointer; Bildgrenzen bleiben
  erhalten. Informative Kacheln haben nur eine dezente Konturreaktion, keine
  Button-Anhebung. Fokus bleibt auch ohne Hover erkennbar.

QA / Ergebnis
- Eigenständiges vorhandenes Playwright/Chrome, exakt gemessene 1440/1024/768/
  390/375 px; 40 Seitenansichten auf Home, Fitness, Gesundheit, Kurse, Wellness,
  Kontakt, Firmenfitness und Arbeitgeberempfehlung. Keine horizontalen
  Überläufe, abgeschnittenen Textboxen oder fehlenden Bildern festgestellt.
- Fünf Auflösungen mit direktem Mitgliedschaftsaufruf und In-Page-Navigation:
  Zielbeginn unter gemessenem Header, aktive Markierung korrekt. Mobil:
  Öffnen, Fokus auf erstem Link, Tab-/Shift-Tab-Fokusumlauf, Escape/Fokusrückgabe
  und Scrollsperre geprüft. Touch-Menü und Navigation erfolgreich.
- Reduced Motion und No-JS geprüft. Gemessener Layout-Shift im lokalen
  automatisierten Lauf: 0. Keine neuen JavaScript-Laufzeitfehler.
- Lokale Formularprüfung: leere Pflichtfelder blockieren; Kontakt, Firmenfitness
  und Empfehlung liefern mit gültigen Dummy-Eingaben weiterhin kontrolliert
  503 delivery_not_configured, Eingaben bleiben erhalten. Diese drei Anfragen
  gingen nur an die fail-closed lokale Vorschau, nicht an HighLevel/Production.
- Gesamte bestehende Testsuite einschließlich neuer Link-/Trust-Regressionen:
  70/70 bestanden. Interne .html-Links und Sprungziele vollständig geprüft.
- Exakte Vorher-/Nachher-Screenshots bei 1440/390 px sowie Nachher-Ansichten
  aller fünf Größen und weitere Bereichs-/Menübilder im lokalen Abnahmebericht.
  Keine Screenshot-Dateien oder QA-Werkzeuge in den Website-Ordner kopiert.

Bewusst unverändert / offene Daten
- HighLevel-Adapter, API, Scopes, Versand, Attribution, Validierung und
  Firmenfitnessformularlogik unverändert. Keine neuen Pflichtklicks.
- Logos, Bildmaterial, Preise, rechtliche Texte und historische Wix-Snapshots
  unverändert; bestehende shared/wix-clone-Löschungen nicht übernommen.
- TODO Inhalt: drei belegte Google-Originalstimmen mit Autoren/Quelle liefern.
  Bis dahin werden mit ausdrücklicher Zustimmung nur Rating und Anzahl gezeigt.
- TODO Inhalt: Kinderbetreuungs-Altersgruppen, genauer Anmeldeweg, Kosten/
  Tarifumfang und verantwortlicher Ansprechpartner verbindlich klären.
  Vorhandene veröffentlichte Zeiten und Hinweis "Mit Anmeldung" bleiben.
- Andere schon dokumentierte Betriebsdaten bleiben offen.
- Einschränkung: lokale Chromium-/Touch-Emulation, kein echter iOS-/Android-
  Gerätetest und kein vollständiger Screenreader- oder Lab-Performance-Test.
  Externe Google-/Matterport-Ziele nicht als automatisch geprüfte Inhalte ausgeben.

Google-Reviews-Erweiterung, 05.10.2026 (frueherer statischer Stand)
- Gesamtstand 4,7/5 bei Google und 183 Bewertungen bleibt bestehen. Kein
  Google-Reviews-API-Aufruf, Widget oder externes Script. Den bisherigen
  Google-Maps-Suchlink entfernt; keinen Unternehmenslink geraten.
- Drei vom Auftraggeber bestaetigte Google-Bewertungen: Mareike, Anne Ahorn
  und T. Riddle. Karten enthalten ausschliesslich die gelieferten
  Originalauszuege, ohne redaktionelle Zusammenfassungen oder Labels.
- Mareike: „familiäre Stimmung und keine Massenabfertigung“.
- Anne Ahorn: zusammenhaengender Originalsatz zum Entscheidungsgrund
  Kinderbetreuung; Auslassung danach mit „…“ markiert. Originalwortlaut
  innerhalb des Auszugs einschliesslich seiner Schreibweise unveraendert.
- T. Riddle: „sehr angenehmes Klientel“.
- Ohne Slider: drei Spalten am Desktop, 2+1 am Tablet, eine Spalte auf kleinen
  Mobilgeraeten. Keine feste Texthoehe/Abschneidung. Kein optionaler Google-Link,
  weil keine bestaetigte direkte Unternehmens-/Rezensions-URL vorliegt.
- Vollstaendige Testsuite: 74/74 bestanden. Browserpruefung der Trust-
  Komponente bei 1440/1024/768/390/375/360/320 px: alle drei Karten sichtbar,
  kein abgeschnittener Text oder horizontaler Ueberlauf; 3/3 Karten bei 1440
  und 1024 px gleich hoch. Tablet bei 768 px 2+1, Mobil einspaltig.
- Bewertungstexte auch ohne JavaScript sichtbar. Keine externen Reviewscripts,
  Review-Suchlinks oder API-Aufrufe. Kein Formular- oder HighLevel-Aufruf.
- Lokale Vorschau: http://127.0.0.1:8766/next/index.html
- Keine Commit-/Push-/Deployment-Freigabe.

Google-Review-Karussell, 06.10.2026 (lokal, nicht veroeffentlicht)
- Trust-Kopf gekuerzt auf „Was unsere Mitglieder über KIELS sagen“ und den
  bestaetigten Google-Gesamtwert 4,7/5 bei 183 Bewertungen (Stand 05.10.2026).
- Sechs ausschliesslich vom Auftraggeber bestaetigte Stimmen, ohne
  Zusammenfassungen, erfundene Einzelsterne oder redaktionelle Labels:
  Mareike („familiäre Stimmung und keine Massenabfertigung“), Anne Ahorn
  (vollstaendige Bewertung einschliesslich der gelieferten Schreibweise),
  T. Riddle („Mega nettes Team, sehr angenehmes Klientel dort.“), Robert Loos
  („Seit 2006 meine Sport- und Begegnungsstätte. Meine 2. Familie.“),
  Michael S. („Super Gym. Sehr nettes Personal und faire Mitgliedschaft.“)
  und Jonas Lennart („Bestes Gym in Kiel wenn einem wichtig ist in einer
  absolut familiären Atmosphäre zu trainieren.“).
- Nur Anne Ahorns Bewertung ist vollstaendig; die uebrigen Stimmen sind die
  gelieferten zusammenhaengenden Originalauszuege. Trust-Kopf bleibt frueh
  sichtbar; Karussell steht nach „Warum KIELS?“, um den Einstieg kompakt zu
  halten.
- Kontinuierlicher Slider: drei Karten ab 1001 px, zwei von 700 bis 1000 px,
  eine unter 700 px. Jede Aktion schiebt exakt eine Bewertung weiter;
  Klonkarten ermoeglichen den nahtlosen Wechsel am Anfang und Ende.
- Alle Karten sind an jedem Breakpoint 300 px hoch. Lange Anne-Ahorn-
  Bewertung bleibt vollstaendig im Originaltext und wird in der Karte nach
  fuenf Zeilen als Teaser mit „Vollstaendige Bewertung lesen“ angeboten.
  Der native Dialog zeigt den vollstaendigen Text, ist intern scrollbar und
  schliesst per X, Escape oder Klick auf den Hintergrund.
- Autoplay wechselt alle 8 Sekunden. Pause bei Hover, Tastaturfokus,
  Touch-/Swipe-Interaktion, manuelle Bedienung und offenem Dialog; die
  manuelle Pause dauert mindestens ein Intervall. Autoplay ist bei
  prefers-reduced-motion deaktiviert und kann per Steuerbutton pausiert werden.
- Pfeile, sichtbarer Fokus und Tastaturpfeile bleiben verfuegbar. Touch-Swipe,
  kompakter Fortschrittsbalken/Zaehler und Screenreader-Status (aktive
  Bewertung von sechs) sind eingebaut. Nicht sichtbare Karten werden fuer
  Screenreader und Tastaturzugriff ausgeblendet. Ohne JavaScript bleiben
  saemtliche Texte als statische Liste lesbar.
- Keine Google-API, kein Widget und kein externes Script.
- Lokal bei 1440/1024/768/390/375/360/320 px geprueft: durchgehend 300 px
  Kartenhoehe, 3/2/1 sichtbare Karten und kein horizontaler Seiten-Overflow.
  Getestet: kontinuierlicher Vor-/Ruecklauf mit Wrap-around, Tastaturpfeile,
  Touch-Swipe-Logik per synthetischem Pointer-Event, Dialog-Volltext
  (546 Zeichen), Escape, X, Backdrop und Fokus-Rueckkehr. Autoplay nach
  8 Sekunden, Pause bei Hover und Fokus sowie
  kein Autoplay bei prefers-reduced-motion verifiziert. Keine JS-Fehler.
- Relevante Next-Testsuite: 14/14 bestanden.
- Vorschau: http://127.0.0.1:8766/next/index.html
- Kein Commit, Push oder Deployment.
- Vorschau: http://127.0.0.1:8766/next/index.html
- Kein Commit, Push oder Deployment.

Lokale Abnahmepfade
http://127.0.0.1:8766/next/index.html
http://127.0.0.1:8766/next/index.html#mitgliedschaft
http://127.0.0.1:8766/next/index.html#kinderbetreuung
http://127.0.0.1:8766/next/fitness.html
http://127.0.0.1:8766/next/health.html
http://127.0.0.1:8766/next/kurse.html
http://127.0.0.1:8766/next/wellness.html
http://127.0.0.1:8766/next/kontakt.html
http://127.0.0.1:8766/next/firmenfitness.html
http://127.0.0.1:8766/next/arbeitgeber-empfehlen.html

Authentische Homepage-Fotografie (frueherer Zwischenstand)
- Gegenueberstellung der Homepage-Bilder mit allen 13 vorbereiteten JPEGs:
  Nur Foto "Kiels Fitness, Hohe Auflösung-7.jpg" ersetzt das bisherige
  Umkleidefoto im Studio-/Rundgangbereich. Es zeigt die Trainingsflaeche mit
  Geraeten und mehr raeumlicher Tiefe; der Rundgang-Text und das Layout bleiben
  unveraendert.
- Optimierte Ableitung: assets/home-studio-kiels.webp, 2000x1333, WebP Q86;
  Original 15,938,598 Bytes, Ableitung 350,214 Bytes (-97.8%).
- Bewusst nicht eingesetzt: Fitness-Aufnahmen -3, -4, -5, -10, -11, -12, -13
  und -16; Wellness-Aufnahmen -3 bis -6; beide neuen Logo-SVGs.
- Hero sowie Fitness-, Gesundheit-, Kurs-, Wellness- und Familienkarten
  unveraendert: kein authentischer Kandidat bot dort eine klare Verbesserung
  bei Motivpassung und Bildwirkung. Keine neuen Gruppen-, Gesundheits-,
  Kinderbetreuungs- oder Firmenfitnessmotive belegt. Wellness-Kandidaten wegen
  des nicht bestaetigten aktuellen Zustands nicht eingesetzt.
- Logo-Dateien nicht eingesetzt; vorhandene Logos bleiben unveraendert.
- Keine Commits, Pushes oder Deployments in dieser Etappe.

Homepage-Trust-Flow und authentische Studiofotos, 06.10.2026
- Ratingflaeche, sechs bestaetigte Mitgliederstimmen und Review-Karussell
  bilden jetzt einen durchgehenden Trust-Abschnitt. Die Reihenfolge ist Rating,
  Karussell, danach „Mehr als Geräte / Warum KIELS?“.
- Der kompakte Homepage-Atmosphaerenblock zeigt echte Motive fuer Ankommen,
  Trainieren und Entspannen. Auf der Fitnessseite ergaenzen zwei weitere
  authentische Ansichten (Kraftbereich und Geraetebereich) den bestehenden
  Rundgang; das Rundgangbild selbst wird nicht nochmals in der Galerie benutzt.
- Wellness: Wellness-4.jpg ist der Damensauna, Wellness-5.jpg der grossen
  gemischten finnischen Sauna zugeordnet. Die Lounge-Aufnahme wurde fuer
  „Platz fuer eine Pause“ durch Hohe Aufloesung-10.jpg ersetzt.
- Biosauna bleibt unveraendert: Wellness-3.jpg zeigt auf der geprueften
  Aufnahme einen Sitz-/Ruhebereich und keine erkennbare Saunakabine. Die
  geforderten Bilddateien Wellness-2.jpg, Fitness-9.jpg und Kursraeume-
  Wellness-6 bis -10.jpg waren im gelieferten lokalen Bestand nicht vorhanden;
  fehlende Motive wurden nicht simuliert. Kursbilder bleiben deshalb bestehen.
- Originale unter assets/kiels-authentic bleiben unangetastet. Acht
  WebP-Ableitungen (1800 px, 1012/1200 px hoch, Qualitaet 84) liegen in
  site-versions/02-next/assets; die eingefrorenen Shared- und Current-Bestaende
  bleiben unveraendert. Die Einzeldateien sind kleiner als 500 KB.
- Die vorherige Notiz zur nicht erfolgten Bildaenderung bezog sich auf den
  frueheren Pruefstand und wird durch diese gezielte Bildrunde ersetzt.
- Lokale Pruefung: Homepage 1440/1024/768/390/375/360/320 px mit 3/3/2/1/1/1/1
  Reviewkarten gleicher 300-px-Hoehe und ohne horizontalen Ueberlauf. Fitness-
  und Wellnessseiten in denselben Breiten ohne horizontalen Ueberlauf;
  authentische Fotos laden, Fitness-Galerie bleibt bei zwei unterschiedlichen
  Motiven plus einer eigenstaendigen Flaechenansicht statt des Rundgangfotos.
- Alle vier Repository-Testdateien: 38/38 Tests bestanden; lokaler WebP-Build
  und Asset-Auslieferung erfolgreich.
- Der Vercel-Build ist fuer die spaetere Indexierung vorbereitet. Die
  finale Domain wird erst nach Domainverifikation und Production-Smoke
  umgeschaltet.

Gezielte Biosauna- und Gesundheitsrunde, 06.10.2026
- Wellness 3 aus assets/kiels-authentic/Kiels Fitness, Wellness-3.jpg ist
  als wellness-biosauna-authentic.webp (1800 x 1012, WebP) fuer den
  Biosauna-Eintrag und den Wellness-Teaser eingebunden. Die Originaldatei
  bleibt unveraendert.
- Die grosse gemischte Sauna bleibt beim vorhandenen Motiv aus Wellness 5;
  das Biosauna-Bild wird nicht dieser Sauna zugeordnet. Die separate
  Wellness-4/5/6-Zuordnung fuer die gemischte Sauna bleibt unberuehrt.
- Auf der Gesundheitsseite wird die InBody 770 deutlicher als Teil der
  Eingangsdiagnostik und individuellen Trainingsplanung erklaert. Das
  vorhandene authentische KIELS-Portrait aus dem Bereich Orthopaedie und
  Sportmedizin stuetzt den Gesundheits-/Betreuungskontext; ein externes
  Herstellerbild wurde nicht uebernommen.
- Keine Aenderungen an Formularen, HighLevel, Preisen oder Tracking.
- Geprueft: Zielseiten, Bildzuordnung, WebP-Format/-Groesse, responsive
  Ansichten sowie lokale Build- und Regressionstests.
- InBody 770 auf der Gesundheitsseite: zweispaltiger Analyseblock mit
  Messwerten und dem Ablauf Analyse -> Eingangsdiagnostik -> Trainingsplan.
  Da fuer das offizielle Herstellerbild keine passende kommerzielle
  Nutzungsfreigabe belegt ist, wird assets/health/inbody-770-placeholder.svg
  als neutrale, klar markierte Infografik genutzt. Sie zeigt keine echte
  Messung und kein Produktfoto; spaeter kann sie durch ein eigenes KIELS-Foto
  mit Trainer und Mitglied am Geraet ersetzt werden.

Pre-Go-Live-Stand und Domain-Umschaltplan, 07.10.2026
- Aktuelle Vercel-Production: https://kiel-fitness.vercel.app
- Ziel: https://www.kiel-fitness.de; Root-Domain https://kiel-fitness.de
  leitet dauerhaft auf die www-Domain weiter. Die www-Domain ist damit die
  einzige kanonische Variante.
- Vor Umschaltung beide Domains im Vercel-Projekt hinzufuegen. Die konkreten
  DNS-Zielwerte immer aus Project Settings > Domains uebernehmen; sie koennen
  projektspezifisch sein. Typisch ist fuer www ein CNAME auf den von Vercel
  angezeigten cname.vercel-dns.com-Zielwert und fuer @ ein A-Record auf die
  von Vercel angezeigte Apex-IP.
- Vorher aktuelle Wix-DNS-Werte und TTL dokumentieren, TTL rechtzeitig
  reduzieren und keine Wix-Zuordnung loeschen. Zuerst www umstellen, DNS und
  Vercel-Verifikation abwarten, automatisches HTTPS-Zertifikat pruefen und
  alle Seiten, Assets, Formulare, robots.txt, sitemap.xml und Redirects testen.
- Erst nach erfolgreichem Smoke-Test die Root-Domain auf Vercel zeigen und
  den Redirect root -> www aktivieren. Wix erst deaktivieren, wenn www und
  Root-Domain weltweit auf Vercel aufloesen und HTTPS stabil ist.
- Fallback: Bei funktionalem Fehler Domainzuordnung in Vercel entfernen und
  die dokumentierten Wix-DNS-Werte wiederherstellen. Bei reinem DNS-/SSL-
  Fehler Wix aktiv lassen, DNS auf Wix zuruecksetzen und nach Ablauf der
  Propagation erneut planen. Keine Datenmigration oder Wix-Loeschung ist fuer
  den DNS-Rollback erforderlich.
- Rechtlicher Blocker vor Domainumschaltung: Verantwortlicher muss die
  dienstespezifischen Rechtsgrundlagen freigeben und bestaetigen, dass fuer
  den eingesetzten Vercel-Tarif und HighLevel/LeadConnector wirksame AVV/DPA
  sowie erforderliche Drittlandgarantien vorliegen. Die Website trifft diese
  Vertragsentscheidung nicht selbst.

Medien-Auslieferung und Go-Live-Sperre, 10.10.2026
- Der Vercel-Build erfasst lokale Medienreferenzen aus allen produktiven
  HTML-, CSS- und JavaScript-Dateien. Neben src, href und CSS-url werden
  insbesondere alle einzelnen srcset-Kandidaten kopiert.
- tools/media-audit.cjs erstellt die Medieninventur, prueft exakte
  Gross-/Kleinschreibung, Dateisignaturen, Git-Tracking, Build-Ausgabe und
  optional alle HTTP-URLs eines Deployments.
- Dauerhafte lokale Absicherung:
  node --test tests/media.test.cjs
- Externe Deployment-Pruefung nach einer ausdruecklich freigegebenen
  Veroeffentlichung:
  $env:MEDIA_AUDIT_BASE_URL="https://<deployment>/";
  node --test tests/media.test.cjs
- Ein Build oder Deployment darf nicht freigegeben werden, wenn der
  Medienaudit fehlende Quelldateien, Build-Dateien oder HTTP-Status ungleich
  200 meldet.

P04 Familienfitness Landingpage, 15.10.2026
- Fuehrender Arbeitsstand: kinderbetreuung.html unter site-versions/02-next.
- Kampagnenkennung: KIELS-P04-FAMILIENFITNESS.
- Vorhandene authentische Motive und verbindliche Betreuungszeiten bleiben
  unveraendert. Die Seite besitzt jetzt eine mobile Anfrage direkt auf der
  Landingpage sowie eine getrennte, freiwillige Werbeeinwilligung.
- Der bestehende HighLevel-Adapter dedupliziert weiterhin per exakter
  E-Mail-/Telefonpruefung. Kampagne, Betreuungsinteresse, Landingpage, UTM,
  Serverzeitpunkt sowie beide Einwilligungsstatus werden im vorhandenen Feld
  Nachricht / Anfrage dokumentiert. Der Adapter startet weder Workflow noch
  Marketingnachricht, Pipeline-Opportunity oder Termin.
- Zunaechst Entwicklungs-/Previewstand. Keine Anzeigen gestartet.
- Commit 42e200e enthaelt den reproduzierbaren P04-Stand.
- Geschuetzte Vercel-Preview:
  https://kiel-fitness-cyk1izdxs-supervisor77dw-debugs-projects.vercel.app
- Die Preview-Runtime besitzt absichtlich keine HighLevel-Secrets und liefert
  beim gueltigen Formularversuch explizit delivery_not_configured. Es wurde
  kein echter Kontakt angelegt.
- Production-Readiness meldete Location-Konfiguration und vorhandene Felder
  am 15.10.2026 als kompatibel. Kontakt-Schreibrechte, Workflows, Pipeline,
  Benachrichtigungen und Kalender bleiben bis zur manuellen Pruefung und einem
  ausdruecklich freigegebenen E2E-Test unbestaetigt.
- Manuelle HighLevel-Pruefung:
  ..\..\KIELS_HIGHLEVEL_MANUELLE_EINRICHTUNG.md
- Verifizierter HighLevel-Istzustand: Private Integration mit
  locations/customFields.readonly, contacts.readonly und contacts.write;
  Mehrfachkontakte deaktiviert mit E-Mail vor Telefon; bestehender
  Webhook-Workflow erstellt Kontakt, Marketing-Pipeline-Opportunity,
  Protokolleintrag, Bestaetigungs-E-Mail und interne E-Mail an Dirk.
- Der vorhandene Webhook wird fuer P04 nicht direkt aufgerufen, da die Website
  den Kontakt bereits dedupliziert schreibt. Stattdessen liefert das neue
  Kontakt-Textfeld P04 Anfrage-ID ein idempotentes Signal fuer einen separaten
  P04-Workflow ohne Aktion Kontakt erstellen. Derselbe technische Retry
  schreibt nicht erneut; ein neuer Anfragevorgang erhaelt eine neue UUID.

Bildintegration Runde 1, 11.10.2026
- Freigegebene Quellen:
  ../08_BILDOPTIMIERUNG_2026/
- Responsive WebP-Derivate liegen unter assets/areas/. Die Quelldateien im
  zentralen Dropbox-Ordner bleiben unveraendert.
- Eingesetzt werden vier Startseitenmotive, vier Trainingsbereiche, drei
  Kursraeume, sechs Wellnessmotive und das Bistro-Hauptmotiv.
- Die zweite KEISER-Zirkel-Perspektive und die zweite Damensauna-Perspektive
  bleiben wegen inhaltlicher Redundanz Reserve und werden nicht zusaetzlich
  ausgeliefert.
- Alle Bilder unterhalb des initial sichtbaren Bereichs verwenden Lazy
  Loading, definierte Abmessungen, srcset und sizes. Die bestehenden Hero-
  Bilder und die LES-MILLS-Kursmotive bleiben unveraendert.

Basti Bildintegration, Oktober 2026
- Die Startseite zeigt im vorhandenen Bistro-/Loungeabschnitt das authentische
  Gemeinschaftsmotiv IMG_4444 statt bistro-coffee.
- Die Fitnessseite zeigt IMG_4430 im bestehenden Cardiobereich statt der
  leeren Trainingsflaeche sowie das Personal-Training-Motiv 20261015 statt
  fitness-main.png. Alle drei Motive nutzen die gelieferten 800-/1200-WebPs.
- Hochformat und Personal-Training-Motiv werden vollstaendig dargestellt,
  damit Personen und Koepfe auf Desktop und Mobil nicht abgeschnitten werden.
- IMG_4438 bleibt Reserve, da IMG_4444 die staerkere Gemeinschaftsszene zeigt.
  Die Gesundheitsseite bleibt bewusst unveraendert, weil InBody- und Arztmotiv
  ihre Inhalte genauer vermitteln. Kurs- und Wellnessmotive wurden nicht
  ersetzt.

Etappe 6 – NEXT FINAL CANDIDATE (Variante D), Designabnahme 24.10.2026
Grundlage: Variante B (Original-Hero als geteilte Buehne, fruehe Tarife) + aus C: Seitennavigation
(Startseite, mitlaufende Kurswelten), dunkle Flaechen fuer Warum/Oeffnungszeiten, Kachelraster Ziele.
Navigation: Kinderbetreuung aufgenommen, "Mitgliedschaft" -> "Tarife", "Home" = Logo.
Keiser-Videos auf fitness.html gebuendelt. Hero und Zielkarten als WebP (assets/opt).
JSON-LD ExerciseGym, absolute og:url. Mindestschrift 13 px, Tippflaechen >= 44 px.
Fachlich offen (data-fachfreigabe="offen" in index.html): Dampfbad, Damensauna Freitag.
Veroeffentlichung (AW-20261024-GE-CLAUDE-KIELS-VERCEL-MERGE-LAUNCHVORBEREITUNG-007): bis zur fachlichen
Bestaetigung neutralisiert. Dampfbad-Karte in index.html entfernt (vorher: "Dampfbad, Montag–Sonntag
10:00–21:00 Uhr"). Damensauna Freitag: "Bitte im Studio erfragen" (data-fachfreigabe="offen").
Nach Bestaetigung wieder ergaenzbar: Dampfbad-Karte mit bestaetigten Zeiten bzw. Freitagszeiten der
Damensauna; Test "unconfirmed steam room ..." in tests/next.test.cjs dann gezielt anpassen.
Herkunft: AI Workspace AW-20261024-GE-CLAUDE-KIELS-NEXT-UEBERNAHME-006.

Teststrategie freigegebene Originalbilder (Etappe 6, AW-20261024-GE-CLAUDE-KIELS-NEXT-UEBERNAHME-006-TESTFINAL):
Die fuenf freigegebenen Original-PNG unter assets/kiels-authentic bleiben ausserhalb des oeffentlichen
Repositorys. Verbindlich prueft tests/media.test.cjs die versionierten WebP-Ableitungen gegen
site-versions/approved-media-manifest.json (SHA-256, Bytes, Masse, Varianten, Seitenbezug, keine
Originale im Repository); tests/preview.test.cjs prueft die byte-identische Auslieferung. Optional und
getrennt: node tools/check-local-originals.cjs <Ordner mit Originalen> gleicht lokal vorhandene Originale
mit den im Manifest hinterlegten Pruefsummen ab.

Inhaltskorrektur 26.10.2026 (AW-20261026-DK-CLAUDE-KIELS-WEBSITE-INHALTSKORREKTUR-001)
- Kinderbetreuung Montag–Freitag nur 15:00–19:00 Uhr (Vormittag entfernt, kein
  "vormittags geschlossen"); Samstag–Sonntag 08:30–12:00 Uhr unveraendert.
- Damensauna Montag–Sonntag 08:00–20:00 Uhr (ersetzt die bisherige offene
  Freitagsangabe und die frueheren Zeitfenster).
- Biosauna Montag–Samstag 08:00–20:00 Uhr; fuer Sonntag keine Zeitangabe.
- Wirbelsaeulengymnastik: bereits nicht im Kursangebot (seit 12.10.2026), unveraendert.
- Aufbau Rueckbildung: Bezeichnung wie im Kursplan Mai 2026 ("AUFBAU RUECKBILDUNG"),
  Zielgruppe Frauen nach Schwangerschaft/Entbindung, unveraendert.
