// The first option is the answer. The UI shuffles the options once per question.
// Each snippet has one blank and belongs to the Godot 4 context in the lesson.
export const worlds = [
  { title: 'Einsteiger', subtitle: 'Laufen und springen', name: 'Wald',
    points: [[23,87],[51,59],[23,45],[51,23]] },
  { title: 'Fortgeschritten', subtitle: 'Gegner und Fallen', name: 'Herbsttal',
    points: [[26,76],[49,54],[24,38],[49,23]] },
  { title: 'Profi', subtitle: 'Dash und Bosskampf', name: 'Vulkanwelt',
    points: [[26,76],[49,54],[24,38],[49,23]] }
]

const q = (ask, code, options, hint, why) => ({ask, code, options, hint, why})
export const lessons = [
  {
    title: 'Bewegung', file: 'Player.gd', prop: 'arrow',
    intro: 'Der Fuchs ist ein CharacterBody2D. Seine velocity gibt das Tempo in Pixeln pro Sekunde an. Die X-Achse verläuft nach rechts, die Y-Achse nach unten.',
    tasks: [
      q('Wie speicherst du das Tempo in einer veränderbaren Variable?', '§ speed = 180', ['var','if','const'], 'Eine Konstante lässt sich später nicht ändern.', 'var legt eine Variable an. Du kannst speed später einen neuen Wert geben.'),
      q('Auf welcher Achse läuft der Fuchs nach rechts?', 'var speed = 180\nvelocity.§ = speed', ['x','y','z'], 'Gesucht ist die waagerechte Achse.', 'Ein positiver Wert für velocity.x bewegt den Fuchs nach rechts.'),
      q('Welche Methode bewegt den Fuchs im Physikschritt?', 'func _physics_process(delta):\n    velocity.x = 180\n    §()', ['move_and_slide','hide','queue_free'], 'Der Körper soll bei Kontakt an Wänden entlanggleiten.', 'move_and_slide() nutzt velocity, berücksichtigt die Zeit und verarbeitet Kollisionen.')
    ]
  },
  {
    title: 'Springen', file: 'Player.gd', prop: 'coin',
    intro: 'Bei einem CharacterBody2D zeigt positives Y nach unten. Prüfe vor dem Sprung den Bodenkontakt. Die Schwerkraft erhöht danach in jedem Physikschritt die vertikale Geschwindigkeit.',
    tasks: [
      q('Wie springt der Fuchs nach oben?', 'velocity.y = §', ['-400','0','400'], 'Positives Y zeigt in Godot 2D nach unten.', 'Negatives Y zeigt nach oben. Der Fuchs startet mit 400 Pixeln pro Sekunde.'),
      q('Wie erlaubst du einen Sprung nur am Boden?', 'if §():\n    velocity.y = -400', ['is_on_floor','is_on_wall','is_on_ceiling'], 'Die letzte Bewegung verrät, ob der Fuchs Boden unter den Füßen hat.', 'is_on_floor() prüft den Bodenkontakt nach move_and_slide().'),
      q('Wie wirkt die Schwerkraft unabhängig von der Schrittgröße?', 'var gravity = 980\nvelocity.y += gravity * §', ['delta','60','gravity'], 'Nutze die vergangene Zeit in Sekunden aus _physics_process.', 'Mit delta addierst du nur die Beschleunigung für diesen Zeitschritt.')
    ]
  },
  {
    title: 'Münzen', file: 'Coin.gd', prop: 'coin',
    intro: 'Die Münze ist eine Area2D. Verbinde im Godot-Editor das Signal für eintretende Körper. Der Spieler hat die Variable coins und gehört zur Gruppe player.',
    tasks: [
      q('Welches Signal meldet einen eintretenden CharacterBody2D?', '§.connect(collect)', ['body_entered','body_exited','area_entered'], 'Der Spieler ist ein Physikkörper und betritt die Area2D.', 'body_entered übergibt den Körper an die verbundene Funktion.'),
      q('Wie zählst du beim Spieler eine Münze dazu?', 'func collect(body):\n    body.coins § 1', ['+=','-=','='], 'Der bisherige Wert soll erhalten bleiben und um eins steigen.', '+= 1 addiert eine Münze zum bisherigen Zähler.'),
      q('Wie entfernst du die Münze nach dem Einsammeln?', 'if body.is_in_group("player"):\n    body.coins += 1\n    §()', ['queue_free','show','get_tree'], 'Die Münze soll am Ende des Frames gelöscht werden.', 'queue_free() merkt die Münze samt ihren Kindknoten zum Löschen vor.')
    ]
  },
  {
    title: 'Ziel erreichen', file: 'Goal.gd', prop: 'flag',
    intro: 'Im Zielbereich prüfen wir, ob der Spieler mindestens drei Münzen hat. Die nächste Szene liegt im Projekt unter res://next.tscn.',
    tasks: [
      q('Ab drei Münzen ist das Ziel erreicht. Welcher Vergleich passt?', 'if body.coins § 3:\n    finish()', ['>=','>','=='], 'Sowohl drei als auch vier Münzen sollen reichen.', '>= bedeutet größer oder gleich und schließt genau drei mit ein.'),
      q('Wie müssen Spielergruppe und Münzzahl verknüpft sein?', 'if body.is_in_group("player") § body.coins >= 3:\n    finish()', ['and','or','=='], 'Beide Bedingungen müssen gleichzeitig wahr sein.', 'and prüft beide Bedingungen. Die zweite wird nur geprüft, wenn die erste wahr ist.'),
      q('Welche Methode lädt die nächste Szene über den Dateipfad?', 'var path = "res://next.tscn"\nget_tree().§(path)', ['change_scene_to_file','reload_current_scene','quit'], 'Du willst zu einer anderen Szenendatei wechseln.', 'Der SceneTree lädt die .tscn-Datei und ersetzt die aktuelle Szene.')
    ]
  },
  {
    title: 'Gegner', file: 'Slime.gd', prop: 'slime',
    intro: 'Ein Schleim patrouilliert als CharacterBody2D. Die Variable dir enthält 1 für rechts oder −1 für links. Nach dem Bewegen prüft er, ob er eine Wand berührt.',
    tasks: [
      q('Welche Richtung bewegt den Schleim nach links?', 'var dir = §\nvelocity.x = 80 * dir', ['-1','1','0'], 'Links entspricht einem negativen X-Wert.', 'Mit −1 wird aus dem Tempo 80 eine Geschwindigkeit von −80.'),
      q('Wie erkennst du eine Wand nach der Bewegung?', 'move_and_slide()\nif §():\n    turn()', ['is_on_wall','is_on_floor','is_visible'], 'Die Kollision soll seitlich stattfinden.', 'is_on_wall() erkennt Wandkontakt bei der letzten Bewegung.'),
      q('Wie kehrst du die Richtung bei jeder Wende um?', 'func turn():\n    dir § -1', ['*=','+=','='], 'Das Vorzeichen soll bei jedem Aufruf wechseln.', 'Die Multiplikation mit −1 macht aus links rechts und umgekehrt.')
    ]
  },
  {
    title: 'Fallen', file: 'Player.gd', prop: 'spikes',
    intro: 'Stacheln lösen die Funktion hit() beim Spieler aus. Sein Wert hp steht für Trefferpunkte im Spiel. Mit maxi() kannst du eine Untergrenze festlegen.',
    tasks: [
      q('Wie ziehst du beim Treffer 10 Punkte ab?', 'var hp = 100\nfunc hit():\n    hp § 10', ['-=','+=','*='], 'Der neue Wert soll um zehn kleiner sein.', 'hp -= 10 zieht bei jedem Treffer zehn Punkte vom aktuellen Wert ab.'),
      q('Wie verhinderst du negative Trefferpunkte?', 'hp = §(0, hp - 10)', ['maxi','mini','abs'], 'Wähle die größere der beiden ganzen Zahlen.', 'maxi() liefert bei einem negativen Ergebnis stattdessen 0.'),
      q('Wann soll der Fuchs zum Checkpoint zurückkehren?', 'if hp § 0:\n    respawn()', ['==','>','!='], 'Die Trefferpunkte können nicht unter null sinken. Prüfe auf Gleichheit.', '== vergleicht zwei Werte. Bei genau 0 beginnt der Neustart.')
    ]
  },
  {
    title: 'Plattformen', file: 'Lift.gd', prop: 'platform',
    intro: 'Ein AnimatableBody2D fährt zwischen zwei Punkten. start und target sind Vector2-Werte. Die Zeit t wird in _physics_process(delta) erhöht.',
    tasks: [
      q('Welcher Vektor verschiebt die Plattform 80 Pixel nach oben?', 'var target = start + §', ['Vector2(0, -80)','Vector2(80, 0)','Vector2(0, 80)'], 'X bleibt gleich. Y wird kleiner.', 'Vector2(0, -80) verändert nur die Höhe.'),
      q('Welcher Faktor setzt die Plattform genau in die Mitte?', 'position = start.lerp(target, §)', ['0.5','0.0','1.0'], '0 steht für den Start und 1 für das Ziel.', 'lerp interpoliert linear. Bei 0.5 ist die Hälfte der Strecke erreicht.'),
      q('Wie fährt die Plattform automatisch hin und her?', 't += delta\nvar f = §(t, 1.0)\nposition = start.lerp(target, f)', ['pingpong','maxf','pow'], 'Der Faktor soll von 0 bis 1 und wieder zurück laufen.', 'pingpong(t, 1.0) wechselt gleichmäßig zwischen beiden Endpunkten.')
    ]
  },
  {
    title: 'Checkpoints', file: 'Player.gd', prop: 'flag',
    intro: 'Ein Checkpoint merkt sich die Position des Fuchses in der Welt. Beim Zurücksetzen löschen wir zusätzlich die bisherige Geschwindigkeit.',
    tasks: [
      q('Welcher Typ speichert zwei 2D-Koordinaten?', 'var spawn: §', ['Vector2','float','bool'], 'Gesucht sind zwei Werte für X und Y in einer Variable.', 'Ein Vector2 speichert beide Komponenten einer 2D-Position.'),
      q('Wie speicherst du die Position unabhängig vom Elternknoten?', 'spawn = §', ['global_position','position','rotation'], 'Lokale Koordinaten beziehen sich auf den Elternknoten.', 'global_position beschreibt die Position im gemeinsamen Koordinatensystem der Szene.'),
      q('Wie stoppst du den Fuchs beim Zurücksetzen vollständig?', 'func respawn():\n    global_position = spawn\n    velocity = Vector2.§', ['ZERO','UP','ONE'], 'Beide Komponenten müssen 0 sein.', 'Vector2.ZERO löscht die horizontale und vertikale Geschwindigkeit.')
    ]
  },
  {
    title: 'Dash', file: 'Player.gd', prop: 'arrow',
    intro: 'Ein Dash ist ein kurzer Geschwindigkeitsschub. Wir lesen die Aktion dash aus der Input Map, normalisieren einen Richtungsvektor und starten einen einmaligen Timer.',
    tasks: [
      q('Wie löst du den Dash nur beim ersten Drücken aus?', 'var action = "dash"\nif Input.§(action):\n    dash()', ['is_action_just_pressed','is_action_pressed','is_action_just_released'], 'Halte die Taste gedrückt. Nur der erste Schritt soll zählen.', 'is_action_just_pressed reagiert einmal auf den Beginn der Eingabe.'),
      q('Wie bleibt das Tempo auch diagonal gleich?', 'velocity = dir.§() * 600', ['normalized','abs','floor'], 'Der Richtungsvektor ist ungleich null und soll die Länge 1 erhalten.', 'normalized() erhält die Richtung und setzt die Länge auf 1.'),
      q('Wie startest du den Timer für 150 Millisekunden?', '$DashTimer.one_shot = true\n$DashTimer.start(§)', ['0.15','1.5','150'], 'Timer.start() erwartet Sekunden.', '150 Millisekunden entsprechen 0,15 Sekunden. Danach feuert timeout.')
    ]
  },
  {
    title: 'Sprungpuffer', file: 'Player.gd', prop: 'coin',
    intro: 'Ein kleiner Zeitpuffer merkt sich einen Sprung kurz vor der Landung. buffer enthält die restlichen Sekunden. Beim Drücken setzen wir ihn neu.',
    tasks: [
      q('Wie speicherst du die Eingabe für 100 Millisekunden?', 'if Input.is_action_just_pressed("jump"):\n    buffer = §', ['0.1','10.0','100.0'], 'Eine Sekunde hat 1000 Millisekunden.', 'Der Puffer bleibt für eine Zehntelsekunde aktiv.'),
      q('Wie lässt du den Puffer pro Physikschritt auslaufen?', 'buffer = maxf(0.0, buffer § delta)', ['-','+','/'], 'Die Restzeit soll um die vergangene Zeit sinken.', 'Die Subtraktion zählt Sekunden herunter. maxf verhindert negative Werte.'),
      q('Wie verbrauchst du den gepufferten Sprung genau einmal?', 'if is_on_floor() and buffer > 0:\n    velocity.y = -400\n    buffer = §', ['0.0','0.1','1.0'], 'Nach dem Sprung darf keine Restzeit mehr übrig sein.', 'Mit 0 ist die Bedingung ab dem nächsten Schritt falsch.')
    ]
  },
  {
    title: 'Zustände', file: 'Boss.gd', prop: 'slime',
    intro: 'Der Boss hat drei Zustände. Ein enum gibt ihnen Namen. In einer match-Anweisung führst du je nach Zustand genau den passenden Zweig aus.',
    tasks: [
      q('Wie definierst du benannte Zustände?', '§ State { IDLE, RUN, HIT }', ['enum','var','func'], 'Du brauchst eine Aufzählung.', 'enum erzeugt benannte ganzzahlige Werte wie State.IDLE.'),
      q('Wie wählst du je nach Zustand einen Zweig aus?', '§ state:\n    State.RUN:\n        chase()', ['match','while','return'], 'Vergleiche einen Wert mit mehreren Mustern.', 'match führt den ersten Zweig aus, dessen Muster passt.'),
      q('Wie wechselst du nach einem Treffer in den Zustand HIT?', 'func hurt():\n    state § State.HIT', ['=','==','!='], 'Verändere die Variable, anstatt sie zu vergleichen.', 'Die Zuweisung setzt state auf den neuen Zustand.')
    ]
  },
  {
    title: 'Bosskampf', file: 'Boss.gd', prop: 'boss',
    intro: 'Der Boss startet mit 100 Punkten. Bei halber Stärke wechselt er in Phase 2. Beim Sieg benachrichtigt ein Signal die Spielwelt, bevor der Boss verschwindet.',
    tasks: [
      q('Wie beginnt Phase 2 auch bei einem Sprung von 55 auf 45?', 'if hp § 50 and phase == 1:\n    phase = 2', ['<=','==','>='], 'Der Wert kann die Grenze überspringen.', '<= deckt alle Werte bis einschließlich 50 ab. Die Phasenprüfung verhindert Wiederholungen.'),
      q('Wie deklarierst du das Ereignis für den Sieg?', '§ defeated', ['signal','await','return'], 'Andere Knoten sollen sich mit diesem Ereignis verbinden können.', 'Mit signal können andere Knoten auf defeated reagieren.'),
      q('Wie benachrichtigst du alle verbundenen Knoten?', 'if hp <= 0:\n    defeated.§()\n    queue_free()', ['emit','connect','disconnect'], 'Das Signal soll jetzt ausgelöst werden.', 'emit() sendet das Signal. Danach wird der Boss zum Löschen vorgemerkt.')
    ]
  }
]
