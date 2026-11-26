# Gedankenwerk – Mindmaps erstellen

Mindmap-Werkzeug mit 9 Layouts (Mindmap, Logik, Organigramm, Baum, Radial, Zeitstrahl, Fischgräte …), 14 Themes, Notizen, Aufgaben, Prioritäten, Tags, Bildern, Beziehungen, Rahmen, Präsentationsmodus, Gliederung, Suche & Ersetzen, Versionsverlauf und Export nach PNG, SVG, PDF, Markdown, OPML, FreeMind, Mermaid, CSV, HTML und JSON.

## Ordner

| Ordner | Inhalt |
|---|---|
| `site/` | **Website-Version** zum Hochladen: `site/index.html` ist eine einzige Datei ohne Anmeldung, ohne KI, ohne Verbindungen zu externen Diensten (auch keine Google-Schriften). |
| `web/` | Die App. `web/mindmap.html` ist eine fertige Einzeldatei – im Browser öffnen, läuft offline. |
| `web/src/` | Quellcode (HTML, CSS, JavaScript-Module). |
| `desktop/` | Windows-Programm (Electron) auf Basis derselben App. |

## Web-App bauen

```bash
cd web
node build.js
```

Erzeugt `web/mindmap.html` aus `web/src/`.

Website-Version bauen (entfernt alle claude.ai-Teile und externen Schriften):

```bash
cd web
node build.js --site
```

Erzeugt `site/index.html`. Diese Datei auf einen beliebigen Webspace hochladen oder GitHub Pages auf den Ordner `site/` zeigen lassen.

### Modus „Simpel“ und „Erweitert“

Oben rechts wechselt man zwischen **Simpel** (Unterthema, Nebenthema, Icons, Aufgaben, Layout, Theme, Suche, Export als PNG/PDF/Markdown/Datei) und **Erweitert** (alle Funktionen: Beziehungen, Rahmen, Notizen, Links, Bilder, Prioritäten, Fokus, Gliederung, Format-Seitenleiste, Präsentation, Versionen, alle Export-Formate …). Die Wahl wird im Browser gespeichert; neu ist „Simpel“ eingestellt.

Im Modus „Simpel“ startet man mit einer leeren Mindmap. Im Modus „Erweitert“ erscheint beim ersten Start eine Beispiel-Mindmap, die sich oben links mit × schließen lässt (über *Hilfe → Beispiel-Mindmap öffnen* kommt sie wieder).

## Windows-Programm bauen

```bash
cd web && node build.js && cd ../desktop
npm install
node prepare.js
npx electron-builder --win --x64
```

Ergebnis in `desktop/dist/`: `Gedankenwerk-Setup-1.0.0.exe` (Installer) und `Gedankenwerk-1.0.0-Portable.exe`.
Unter Linux braucht der Installer zusätzlich `wine` (64 und 32 Bit); die portable Version nicht.

Im Programm werden Mindmaps unter `%APPDATA%\Gedankenwerk\Daten` gespeichert.
