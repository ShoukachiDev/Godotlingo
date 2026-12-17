# Godotlingo

Eine deutschsprachige PWA für GDScript und Godot 4. Die sieben Kurse enthalten insgesamt 132 Lektionen mit 342 Aufgaben in drei frei wählbaren Schwierigkeitsstufen. Unter „Kurse“ wechselst du das Spiel, oben rechts auf dem Lernpfad die Schwierigkeit. Die letzte Lektion, gelöste Aufgaben und Fehler werden für jeden Kurs getrennt gespeichert.

| Kurs | Themen | Aufgaben |
| --- | --- | --- |
| 2D-Platformer | Bewegung, Animationen, Wandsprünge, Objektpool, Spielstand | 72 |
| 3D-FPS | Kamera, Mausblick, RayCast3D, Streuung, Raumklang | 45 |
| 3D-RPG | Inventar, Dialogwahl, Zauber, Beute, Gruppen-KI | 45 |
| 3D-Rennspiel | Fahrzeugphysik, Nitro, Seitendrift, Ideallinie, Geistauto | 45 |
| 3D-Survival | Sammeln, Crafting, Wetter, Bauvorschau, Weltsaat | 45 |
| 3D-Tower-Defense | Wege, Zielwahl, Eisturm, Flächenschaden, Vorzielen | 45 |
| 3D-Raumflug | Schub, Schilde, Orbit, Andocken, Sprungtore | 45 |

Jede Stufe hat die Kartenabschnitte „Grundlagen“ und „Praxis“. Die Zahlen im Umschalter zählen vollständig gelöste Lektionen. Alle Stationen lassen sich direkt auswählen.

Vor jeder Aufgabe erscheint eine kurze Erklärung mit GDScript-Beispiel. „In Godot“ zeigt zusätzlichen Kontext zur Szene. Über das Buch kannst du während der Aufgabe nachlesen. Neben Code-Lücken gibt es Fragen zum Verhalten von Code. Die Ausschnitte setzen die jeweils beschriebenen Knoten und Variablen voraus. Der Editor wertet vorgegebene Antworten aus. Die Bildszenen illustrieren die Beispiele, eine Godot-Laufzeit ist nicht enthalten.

## Am PC ausprobieren

Im Projektordner mit Node.js `node serve.mjs` starten. [Lokale Vorschau](http://127.0.0.1:4173/godotlingo/) öffnen. Der Server lauscht nur auf diesem Computer. Direktes Öffnen von index.html als lokale Datei unterstützt den Service Worker nicht.

## Auf dem iPhone installieren

1. Den Inhalt von `docs/` auf einem HTTPS-Server bereitstellen. Die Dateien funktionieren auch unter einem Unterpfad. Es gibt keinen Build-Schritt. Wer die ZIP-Datei verwendet, entpackt sie so, dass index.html im gewünschten Webverzeichnis liegt.
2. In Safari die HTTPS-Adresse mit abschließendem Schrägstrich öffnen. „Teilen“ und „Zu Home-Bildschirm hinzufügen“ wählen, gegebenenfalls „Als Web-App öffnen“ aktivieren und auf „Hinzufügen“ tippen. [Apple-Anleitung](https://support.apple.com/de-de/guide/iphone/iphea86e5236/ios)
3. Die App **vom Home-Bildschirm einmal online starten**. Unter „Kurse“ die Wolke antippen. Erst wenn „Offline bereit“ erscheint, sind alle Dateien für alle sieben Kurse zwischengespeichert.
4. Zum Test eine Aufgabe lösen, die App beenden, im Flugmodus auch WLAN ausschalten und die App erneut vom Home-Bildschirm öffnen. Der Lernpfad zeigt die zuletzt gewählte Lektion. Bei teilweise gelösten Lektionen geht es mit der nächsten offenen Aufgabe weiter.

Der Fortschritt und die Fehlerliste liegen lokal im jeweiligen App-Speicher. Es gibt keine Anmeldung, Synchronisierung oder externen Inhaltsdienste. Beim Löschen der Websitedaten oder einem Wechsel der Adresse kann der Lernstand verloren gehen. Falls Offline-Dateien fehlen, die App mit Internetzugang erneut öffnen und die Wolke kontrollieren.

## Hosting

Für GitHub Pages im Repository unter Settings → Pages → Deploy from a branch den gewünschten Branch und den Ordner `/docs` wählen. [Anleitung von GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). Eine öffentlich erreichbare Seite kann jeder aufrufen. Für exklusiven Zugriff einen entsprechend geschützten HTTPS-Host verwenden. Es werden nur die statischen Dateien benötigt.

Bei neuen Veröffentlichungen die Versionsnummer in `docs/sw.js` erhöhen und neue statische Dateien in die Liste aufnehmen. Nach einem Online-Start alle offenen Instanzen schließen und wieder öffnen. Die Version der Offline-Dateien ist vom Schlüssel für den Lernstand getrennt.

## Entwicklung

- `docs/course.js` enthält den 2D-Kurs. Die ursprünglichen 3D-Aufgaben liegen in `docs/genres.js`. `docs/guides.js` ergänzt die Einführungen und Beispielausschnitte. `docs/projects.js` enthält die zusätzlichen Praxislektionen aller Kurse. `docs/catalog.js` ordnet die Lektionen den Schwierigkeitsstufen und Speicherplätzen zu. Das erste Element jeder Antwortliste ist richtig. Die App mischt die Optionen. Bestehende Lektionen und Aufgaben behalten ihre Reihenfolge für die gespeicherten IDs. Die Anzeige folgt unabhängig davon der Reihenfolge in `course.order`.
- `docs/app.js` steuert Aufgaben, Lernpfad, Übungsrunden und Fortschritt. Layout und Symbole liegen in `docs/style.css` und `docs/art.js`.
- Die Bilder in `docs/assets/` wurden mit dem integrierten Bildgenerator erstellt. [2D-Prompts](mockups/prompts-app.md) und [3D-Prompts](mockups/prompts-3d.md). Nunito Sans ist lokal eingebunden. [Lizenz](docs/assets/OFL.txt).
- Nur für die Tests werden `npm install` und `npx playwright install webkit` benötigt. `npm test` startet WebKit mit 390 × 844 Pixeln, stoppt den Testserver nach dem Erstaufruf und prüft dann den Offline-Betrieb und alle 342 Aufgaben einschließlich Einführungen. Mit installiertem Microsoft Edge läuft derselbe Test über `node test.mjs edge`.

## Godot zum Nachlesen

[CharacterBody2D](https://docs.godotengine.org/en/stable/classes/class_characterbody2d.html) · [Input](https://docs.godotengine.org/en/stable/classes/class_input.html) · [Signal](https://docs.godotengine.org/en/stable/classes/class_signal.html) · [Globale Funktionen](https://docs.godotengine.org/en/stable/classes/class_%40globalscope.html)

[RayCast3D](https://docs.godotengine.org/en/stable/classes/class_raycast3d.html) · [NavigationAgent3D](https://docs.godotengine.org/en/stable/classes/class_navigationagent3d.html) · [VehicleBody3D](https://docs.godotengine.org/en/stable/classes/class_vehiclebody3d.html) · [Area3D](https://docs.godotengine.org/en/stable/classes/class_area3d.html) · [PathFollow3D](https://docs.godotengine.org/en/stable/classes/class_pathfollow3d.html) · [RigidBody3D](https://docs.godotengine.org/en/stable/classes/class_rigidbody3d.html)

[AnimatedSprite2D](https://docs.godotengine.org/en/stable/classes/class_animatedsprite2d.html) · [TileMapLayer](https://docs.godotengine.org/en/stable/classes/class_tilemaplayer.html) · [InputEventMouseMotion](https://docs.godotengine.org/en/stable/classes/class_inputeventmousemotion.html) · [Curve3D](https://docs.godotengine.org/en/stable/classes/class_curve3d.html) · [Camera3D](https://docs.godotengine.org/en/stable/classes/class_camera3d.html) · [Vector3](https://docs.godotengine.org/en/stable/classes/class_vector3.html)
