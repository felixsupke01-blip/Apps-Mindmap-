# Gedankenwerk – Mindmaps erstellen

Mindmap-Werkzeug mit 9 Layouts (Mindmap, Logik, Organigramm, Baum, Radial, Zeitstrahl, Fischgräte …), 14 Themes, Notizen, Aufgaben, Prioritäten, Tags, Bildern, Beziehungen, Rahmen, Präsentationsmodus, Gliederung, Suche & Ersetzen, Versionsverlauf und Export nach PNG, SVG, PDF, Markdown, OPML, FreeMind, Mermaid, CSV, HTML und JSON.

## Ordner

| Ordner | Inhalt |
|---|---|
| `web/` | Die App. `web/mindmap.html` ist eine fertige Einzeldatei – im Browser öffnen, läuft offline. |
| `web/src/` | Quellcode (HTML, CSS, JavaScript-Module). |
| `desktop/` | Windows-Programm (Electron) auf Basis derselben App. |

## Web-App bauen

```bash
cd web
node build.js
```

Erzeugt `web/mindmap.html` aus `web/src/`.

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
