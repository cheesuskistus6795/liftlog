# Lift Log

Gym-Trainingsapp. Einfache Dateien, kein Build, keine Installation.

- **Starten:** `index.html` im Browser öffnen.
- **Testen:** `tests/index.html` öffnen oder `tests/run.sh` ausführen (benötigt Chrome). Die Tests verwenden nie echte Daten.
- **Daten:** im Browser unter `fithack.v1`. `liftlog.v1` (alte App) wird nie angefasst.

| Datei | Inhalt |
|---|---|
| `js/catalog.js` | Übungen mit festen IDs. **IDs nie ändern oder wiederverwenden.** |
| `js/plan.js` | Standardplan (Startpunkt), verweist nur auf IDs; bewusst ohne Startgewichte |
| `js/i18n.js` | Oberflächentexte DE/FR (Schlüssel ist Englisch) |
| `js/store.js` | Gemeinsamer, versionierter Datenspeicher |
| `js/core.js` | Trainingslogik ohne Oberfläche |
| `js/scenes.js` | 3D-Animationen |
| `js/figures.js` | 3D-Figuren als Bausteine (Bewegung, Gerät, Bankwinkel) |
| `js/training.js`, `js/history.js`, `js/timer.js` | Training mit Zeitleiste, Verlauf, Pausentimer |
| `js/fit.js` | Workaround für das 980-px-Problem |
| `js/backup.js` | Sichern, Wiederherstellen, Erinnerung |
| `js/cycle.js` | Plane 1: Split und Zyklus |
| `js/planner.js` | Plane 2: Zuweisen an Sessions |
| `js/order.js` | Reihenfolge einer Session: Griff und Pfeile |
| `js/library.js`, `js/create.js` | Plane 2, Abschnitt 2: Übersicht |
| `js/muscles.js` | Hauptmuskel je Übung und Startsätze |
| `js/devices.js` | Plane 2, Abschnitt 1: Geräte |
| `js/app.js` | Navigation und Ereignisse; neue Bereiche in `VIEWS` eintragen |

Projektstand, Entscheide und Risiken: `docs/PROJEKT.md` (nur lokal, nicht öffentlich)
