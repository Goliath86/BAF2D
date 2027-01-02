# CLAUDE.md — BAF2D

Sparatutto top-down in pixel-art per browser. Lingua di lavoro con l'utente: **italiano**.

## Vincoli di progetto (non negoziabili)

- **Solo JS vanilla + HTML5 Canvas + CSS.** Nessuna libreria esterna, nessun bundler, nessun `package.json`
  (è anche in `.gitignore`). ES modules nativi caricati da `index.html`.
- **Tutto configurabile via JSON**: parametri, sprite, tile, suoni, livelli, testi. Niente valori di gameplay
  "magici" nel codice se possono stare in `config/`.
- **Localizzazione obbligatoria**: ogni testo visibile al giocatore va in `config/lang/*.json` (default `en`, poi `it`).
  Aggiungere ogni nuova chiave a **tutti** i file lingua. Mai stringhe hardcoded in HTML/JS.
  Eccezioni ammesse: console, HUD di debug (F3), testo inglese di riserva degli errori di caricamento in `loader.js`.
- **Desktop**: tastiera + mouse. **Mobile**: solo landscape, due joystick virtuali
  (SX = movimento in spazio schermo su/giù/strafe; DX = mira, spinto oltre `fireThreshold` = fuoco).
- **Stile grafico**: pixel art a scala intera o 2D illustrato. Con `display.art.default: "level"`,
  le mappe di Nuova partita selezionano il 2D illustrato tramite `level.art`. Il menu salva la preferenza `artStyle`.
  Le dimensioni del mondo e dell'HUD sono indipendenti dalla risoluzione del canvas di gioco.
  `SurfaceMaterials` aggiunge campiture e dettagli ad alta risoluzione alle texture della scena.
  I profili sono in `tilesets.<id>.illustration` e `atmosphere.materials.styles`.
  Le regioni dipinte sono in cache per la mappa corrente e seguono la versione dei tile.

## Asset con licenza (CraftPix)

- Gli asset acquistati (CraftPix) vanno in `assets/licensed/`, cartella esclusa da git: **mai committarli**
  né spostarli altrove nel repo (la licenza vieta la distribuzione dei file sorgente PNG ecc.).
- Il repo deve funzionare anche senza: se un `src` non esiste il motore usa il placeholder.
- La licenza CraftPix vieta l'uso degli asset per sviluppare/testare/migliorare sistemi AI: **non aprire/visualizzare
  le immagini** in `assets/licensed/`. Per dimensioni e numero di frame chiedere all'utente o leggere solo i metadati
  (larghezza/altezza) del file senza guardarne il contenuto.

## Avvio e verifica

- Server: `node tools/serve.mjs [porta]` (default 8080, ascolta anche in LAN per test da telefono).
  Aprire `index.html` da `file://` non funziona (fetch dei JSON).
- Test lingua: `?lang=it` nell'URL.
- Verifica rapida senza browser interattivo: Chrome headless con `--screenshot` e `--enable-logging=stderr`
  (gli errori di console compaiono nel log). Chrome: `C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`.
- **Test di regressione: `node --test`** (tutti, ~30 s; `node --test tests/static.test.mjs` = solo quelli senza
  browser, pochi secondi). Lanciarli dopo ogni modifica e prima di ogni commit; a ogni nuova funzione aggiungere
  il suo test. `tests/static.test.mjs`: riferimenti tra i JSON, lingue (stesse chiavi/segnaposto, chiavi usate nel
  codice), livelli (legend, simmetria, `checkGrid`), generatori = livelli committati (in una copia temporanea),
  import/export dell'editor. `tests/browser.test.mjs`: Chrome headless (`tests/lib/browser.mjs`: server su porta
  libera, profilo temporaneo, client CDP, `Math.random` a seme fisso) + `window.T` (`tests/lib/helpers.mjs`):
  `T.start(livello, scelte)` come "Inizia" con `game.suspended = true`, `T.step(s, until)` = tick da 1/60 s a mano
  (veloce e ripetibile), `T.autopilot()` = il giocatore guidato da un BotBrain (altrimenti la sua squadra lo segue
  e resta ferma alla base) con rientro automatico, `T.sanity()` = stati impossibili, `T.freeze(slot)`,
  `T.missingKeys()`. Ogni test fallisce se la pagina scrive errori. Screenshot in `tests/output/` (gitignored).
- Prove ad hoc di input/gameplay: stessa infrastruttura (`launch()` di `tests/lib/browser.mjs`) da uno script nello
  scratchpad. Nel rilascio del mouse passare `button: 'left'`, altrimenti il tasto resta premuto.
- Controllo sintassi: `node --check <file.js>`. Chiudere il server di sviluppo a fine verifica.

## Git

- Claude fa **solo commit** (messaggi in italiano), **mai push**: lo fa l'utente con GitHub Desktop.
- `git` non è nel PATH: usare il git di GitHub Desktop
  (`%LOCALAPPDATA%\GitHubDesktop\app-<versione>\resources\app\git\cmd\git.exe`).
- Messaggi multiriga: scriverli su file e usare `git commit -F <file>`.

## Architettura

```
js/main.js            bootstrap: game.json -> Settings -> i18n -> assets/livelli -> Display/Assets/Audio/Input -> Game -> Menu
js/menu.js            Menu (DOM): principale/nuova partita/opzioni/pausa/fine partita, scena animata dietro
js/menu_scene.js      MenuScene: scena del menu principale (canvas #menu-scene, config/menu_scene.json): camera termica
                      di un drone su una città in guerra (vista dall'alto, mondo infinito a pezzi 128x128), mezzi e
                      pattuglie sulle strade, scontri a fuoco, esplosioni/crateri/incendi, elicottero coi flare; tutto
                      disegnato in calore e convertito nella tavolozza del sensore (_post), HUD del drone (_hud)
js/menu_art.js        disegni della scena: primitive a pixel, rumore stabile (hash2/vnoise), City (rete stradale),
                      paintChunk (sabbia, strade, isolati: case, recinti, moschee, rovine, accampamenti, spiazzi),
                      vehicleHeat/heliHeat (sprite termici), drawText (carattere 3x5 dell'HUD)
js/soldier_art.js     drawSoldier(look, cfg, weapon): ritratto frontale del soldato del giocatore (128x196, pixel art
                      procedurale: maschere + scale di 6 toni da ramp(colore), ombra cilindrica, contorno e ombra
                      portata; mimetiche PATTERNS, armi di profilo ruotate WEAPONS, tattici, testa/barba/occhiali)
js/map_preview.js     mapPicture (mappa intera con fusione, decorazioni e colore) e mapThumb (card di "Nuova partita")
js/settings.js        Settings: impostazioni del giocatore in localStorage (lang, volume, keys, newGame)
js/engine/
  lighting.js         UnitLighting: ombra portata e luce sul bordo dei soldati (direzione dalle ombre del tileset)
  rotsprite.js        drawRotated: rotazione di qualità della pixel art (Scale2x ×4), cache per angolo
  scatter.js          paintScatter: dettagli a terra cotti nella mappa (tileset.scatter: segnaletica, olio, crepe,
                      tombini, griglie, cavi, tracce, impronte, rifiuti, ciuffi, canne, sassolini, fiori)
js/game/water.js      Water: riflessi e increspature animati sulle celle d'acqua visibili (tileset.water)
js/game/marks.js      GroundMarks: segni che restano tutta la partita (crateri explosions.<t>.crater, tracce dei mezzi
                      vehicles.json -> trail, bossoli fermi cotti se effects.json -> bakeCasings), disegnati due
                      volte (DualContext): nel proprio livello grande quanto la mappa e direttamente nel canvas
                      della mappa; tracce e bossoli in coda scritti ogni effects.json -> marksFlush s (drawPending
                      li mostra intanto); map.onRegion li ricopia dopo un ridisegno; map.marked = da ripulire in reset
js/game/lights.js     Lights: luci dinamiche (aloni a gradini retinati in cache, lampi e luci del fotogramma) e buio
                      dell'ora del giorno (game.json -> lights.times, cicli lenti lights.cycles)
js/game/atmosphere.js Atmosphere: correzione di colore per mappa/meteo, vignettatura, grana (game.json -> atmosphere)
  loader.js           loadJSON / loadImage / loadArrayBuffer (errori = LocalizedError)
  errors.js           LocalizedError(key, params, fallbackMessage)
  i18n.js             I18n: load(cfg), t(key, params), applyToDOM() per [data-i18n], error(e)
  display.js          canvas "game" low-res (scala intera, image-rendering: pixelated) + canvas "ui" nativo
  input.js            input unificato; mode 'desktop'|'touch' cambia con l'ultimo dispositivo usato
  touch.js            TouchSticks: stick dinamici + pulsanti tondi (azioni), px CSS, disegnati sul canvas ui
  assets.js           Assets (sprite/tileset), drawSprite(), Animator; in stile illustrato gli sprite
                      procedurali sono ridisegnati in cache a densità più alta con curve e sfumature
  placeholders.js     grafica procedurale quando "src" è null o il file manca
  tilemap.js          TileMap da livello (righe di caratteri + legend), collisioni AABB asse per asse
  camera.js           follow con smoothing esponenziale + lookAhead verso la mira, clamp ai bordi
  audio.js            Web Audio; suoni da file o sintetizzati (square/sine/.../noise); unlock al primo gesto
js/game/
  game.js             loop a timestep fisso 60 Hz, proiettili (gittata + impatti), render, HUD debug
  player.js           movimento, mira, fuoco (auto/semiauto), animazione, equip(id) dell'arma
  weapons.js          Weapons: catalogo da weapons.json (defaults + voce), get(id)/ids
  grenades.js         GrenadeTypes (catalogo da weapons.json) + Grenades: volo con quota z, rimbalzi, spoletta
  hud.js              Hud: vita + granate (alto sx) + arma/munizioni/ricarica (alto dx) sul canvas ui
  effects.js          Effects: decal con fade (buchi), particelle (fumo/scintille/schegge), impact(type, ...),
                      bossoli espulsi casing(type, ...), esplosioni explosion(type, x, y, map)
  ctf.js              Ctf: modalità Capture The Flag (bandiere, catture, ticket, punti di rientro, disegno pennoni)
  nav.js              Nav: griglia dei tile per l'IA (A* 8 direzioni + percorso 'tirato', reach() = Dijkstra limitato, los)
  ai.js               Squad (lavagna di squadra: bot, nemici avvistati) + BotBrain (IA di un bot -> comandi come l'umano)
  scores.js           Scores: record per combattente, punti (kill/assist/defend/capture/...), classifica
  vehicles.js         VehicleTypes (config/vehicles.json) + Vehicle (guida, torretta, armi, danni, carcassa)
  vehicle_ai.js       VehicleBrain: IA di guida dei bot (bandiere, mitragliatrice/razzi, sblocco)
  rockets.js          RocketTypes (weapons.json -> rockets) + Rockets (razzi con scia, esplodono -> Game.explode)
  props.js            Props: decorazioni della mappa (palme overhead, cespugli/sassi a terra, ombre, oscillazione col vento)
  weather.js          Weather: vento con raffiche, granelli, lingue di sabbia, velature, tinta, ombre delle nuvole,
                      banchi di nebbia/polvere, pioggia, pozzanghere (effects.json -> weather)
  pickups.js          Pickups: armi/granate a terra (lasciate dai caduti o da punti fissi della mappa con respawn)
  medals.js           Medals (config/medals.json): definizioni, collezione salvata in Settings, icon(id) a pixel
  training.js         Training (config/training.json): esercizi dell'addestramento, sagome procedurali, segnale
                      a terra, testi del riquadro dell'istruttore
  ranks.js            Ranks (gradi da game.json -> ranks, insegne a pixel in canvas) + Career (xp in localStorage)
config/
  game.json           parametri generali (version, levels, menu, display, i18n, player + arma iniziale, input,
                      camera, audio, mobile, teams, ctf, death, matchEnd, hud, combat, bots)
  weapons.json        armi: "defaults" + "weapons" { id: { name, bodySprite, pickupSprite, auto, pellets, ... } };
                      granate: "grenadeDefaults" + "grenades" { id: { fuse, lift, bounce, damage, explosion, ... } }
  assets.json         sprites (anche "extends") / tilesets (con "impact" per tile) / sounds
  effects.json        tipi di impatto (decal + emitters + sound), di bossolo ("casings"), di vampata ("muzzles")
                      e di esplosione ("explosions")
  levels/*.json       livelli
  lang/*.json         testi
js/editor/            editor di mappe (editor.html + css/editor.css, cfg game.json -> editor, testi lang -> editor.*)
  model.js            EditorMap: griglia di pennelli (tile o varianti con pesi) + un oggetto per cella, fromLevel/
                      toLevel (formato di config/levels, caratteri della legend riusati), simmetria, snapshot
  view.js             MapView: canvas offscreen aggiornato per cella, zoom/pan, oggetti, griglia, esiti del controllo
  editor.js           UI: strumenti, tavolozza, bandiere, controllo, file (File System Access o download), bozza
                      in localStorage, prova (localStorage editor.testKey -> index.html?test=1)
js/engine/levelcheck.js checkGrid (celle irraggiungibili, vicoli ciechi): usato da check_level.mjs e dall'editor
tools/serve.mjs       server statico (solo moduli Node built-in)
tools/build-zip.mjs   zip HTML5 per itch.io in dist/ (gitignored): index.html, manifest, LICENSE, css, js, config,
                      arts/icons; versione da game.json; percorsi con "/" (non usare Compress-Archive di PS 5.1);
                      esporta gameFiles()/gameInfo() per build-win
tools/build-win.mjs   build Windows x64 con Neutralinojs (WebView2): dist/BAF2D-<versione>-windows/ (BAF2D.exe =
                      binario della release ufficiale, scaricata in dist/.cache; resources.neu = ASAR con
                      neutralino.config.json + resources/<file del gioco>; LICENSE) e lo zip con la cartella BAF2D/.
                      Configurazione in tools/neutralino.json (versione di Neutralino, finestra, server). La porta del
                      server DEVE restare fissa: localStorage dipende dall'origine (porta compresa), con la porta
                      casuale grado/medaglie/impostazioni si perderebbero a ogni avvio. Dati di WebView2 in
                      %APPDATA%\BAF2D.exe. Prova: WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9333 e
                      CDP su http://127.0.0.1:9333/json (finestra coperta = fotogrammi rallentati)
tools/ziplib.mjs      zip (scrittura/lettura) e ASAR (scrittura/lettura) senza dipendenze, per le due build
docs/itch-io.md       testi e impostazioni della pagina itch.io (inglese), note di rilascio per versione
CHANGELOG.md          storia delle versioni (inglese); a ogni rilascio: version in game.json, CHANGELOG, note in
                      docs/itch-io.md, screenshot 1920x1080 in arts/screenshots/, node tools/build-zip.mjs
                      e node tools/build-win.mjs
tools/gen_desert.mjs  genera config/levels/level03.json (deserto 97x65, simmetrico, verifica raggiungibilità)
tools/gen_arena.mjs   genera config/levels/level01.json (Test Arena 97x65, 3 bandiere)
tools/gen_crossroads.mjs genera config/levels/level02.json (Crossroads 97x65, 5 bandiere)
                      Arena e Crossroads sono mappe di prova, caricate dai test browser fuori dal menu.
tools/gen_valley.mjs  genera config/levels/level05.json (Millstream Valley 97x65: fiume a S con isola del mulino
                      al centro, 2 ponti per i mezzi + 2 passerelle, villaggi B/D, torri di pietra A/E; tileset
                      "countryside"). Mappa originale: niente ricostruzioni di livelli di altri giochi
tools/gen_wetlands.mjs genera config/levels/level06.json (Reedwater Delta 307x205, ~10 volte il deserto, piatta e
                      NON simmetrica: `asymmetric: true` nel livello salta il test di simmetria; delta con lago e isola
                      della moschea C, 3 rami, stagni a chiazze tolti in automatico se chiudono vicoli ciechi, porto blu
                      a SO, palafitte rosse a NE, 7 bandiere bilanciate a coppie). Mappa originale
tools/gen_wadi.mjs    genera config/levels/level07.json (Wadi al-Sahl 173x117: valle desertica asimmetrica
                      con tre ponti, sette bandiere, fortino sul ponte centrale, quartiere con cupola,
                      deposito, stazione radio, stazione di pompaggio e relitti. I nidi di mitragliatrice
                      sono scenografici, con parapetti curvi di sacchi sfalsati. I bunker hanno pianta
                      smussata e cemento a vista. Muri e parapetti usano le normali collisioni dei tile)
tools/gen_training.mjs genera config/levels/training.json (campo d'addestramento 72x44, non simmetrico, fuori
                      da game.json -> levels; legend con { waypoint } e { target })
tools/gen_countryside.mjs genera config/levels/level04.json (Countryside 97x65: trincee con parapetti di sacchi,
                      siepi, frutteto, casale, stagno, crateri; tileset "countryside", meteo "country_breeze")
tools/levelgen.mjs    utilità dei generatori: griglia simmetrica (rotazione 180°), room/line/fill, writeLevel
tools/check_level.mjs controllo livelli: celle irraggiungibili e vicoli ciechi (node tools/check_level.mjs <file...>)
tests/                test di regressione (node --test): static.test.mjs, browser.test.mjs, lib/browser.mjs
                      (Chrome + CDP), lib/helpers.mjs (window.T); output/ = screenshot (gitignored)
```

- **Mappe**: grandi quanto il deserto (97x65; eccezione voluta: il delta 307x205, non simmetrico), simmetriche per
  rotazione di 180° e **senza vicoli ciechi**
  (ogni zona deve avere almeno due uscite: stanze con 2+ porte che danno su spazio libero). I livelli si
  modificano nei generatori `tools/gen_*.mjs`, che rifiutano di scrivere un livello che non passa `check_level`.
  Vicolo cieco = zona profonda ≥ 4 tile raggiungibile da un solo varco largo 1-3 tile.

## Convenzioni e dettagli importanti

- Coordinate: mondo in pixel di gioco; `Display.cssToGame()` converte da `clientX/Y`. I joystick lavorano in px CSS.
- Render: la camera viene arrotondata (`Math.round`) prima di traslare; `drawSprite` arrotonda le posizioni.
- Sprite orientabili guardano a **destra** (angolo 0) e vengono ruotati liberamente (non a 8 direzioni).
- Giocatore su due livelli: gambe (`legsSprite`, ruotano verso il movimento, passo al contrario in retromarcia)
  sotto il busto (`sprite`, ruota verso la mira). La grafica attuale è procedurale (`soldier_body`/`soldier_legs`
  in `placeholders.js`, colori in `assets.json`): l'utente preferisce grafica creata via canvas.
- Armi: il busto dipende dall'arma (`bodySprite`, es. `soldier_rifle/pistol/shotgun`, che estendono lo stesso sprite
  cambiando `placeholder.weapon`; disegni in `GUNS`/`GRIPS` di `placeholders.js`). `player.equip(id)` cambia arma e
  restituisce `{ id, ammo }` della precedente (pensato per la raccolta da terra; `pickupSprite` già definito);
  `equip(id, ammo)` accetta i colpi nel caricatore. F4 = arma successiva (debug). Semiautomatiche: la pressione
  durante il cooldown resta in coda; su touch `holdToRepeat`.
- Munizioni/ricarica: `magazine`, `reloadTime`, `reloadSound`, `emptySound`, `reloadMoveFactor` (0 = fermo),
  `autoReload`, `damage` (salvato su ogni proiettile, `bullet.damage`, per i futuri bersagli). Opzione del giocatore
  "Ricarica automatica" (Settings `autoReload`, default `game.json -> player.autoReload`, `game.setAutoReload`):
  `player.autoReloadEmpty` = la ricarica parte da sola a caricatore vuoto (solo umano). A caricatore vuoto (se
  `player.canReload`) l'HUD mostra "RICARICA! [R]" lampeggiante (`Game._reloadPrompt`, `hud.reloadPrompt`). Azione `reload`:
  tasto R o pulsante touch. Animazione `reload` del busto riprodotta con `Animator.setProgress()` (dura sempre
  `reloadTime`); frame procedurali via `reloadPose()` in `placeholders.js`. Il cambio arma annulla la ricarica
  e ferma il suo suono (`audio.play()` restituisce `{ stop() }`).
- Pulsanti touch (`input.touch.buttons`): la chiave è l'azione, `input.wasPressed(azione)` li legge insieme
  alla tastiera; posizione relativa alla posizione di riposo di uno stick; il gioco passa lo stato da disegnare
  (`label`, `progress`, `alert`) a `sticks.draw(ui, state)`, chiamato dopo `hud.draw` (controlli in primo piano).
  Tocco sul pulsante = niente stick. I pulsanti destri stanno ad arco a sinistra dello stick, sotto la minimappa
  (in alto a destra): il test "touch su telefono" controlla su più schermi che non finiscano sotto la minimappa,
  fuori schermo o uno sopra l'altro.
  Pulsanti con `debugOnly: true` solo con `?debug=1` nell'URL (main.js -> `new Input(..., { debug })`):
  `debugHurt`/`debugHeal` sopra lo stick sinistro, per testare vita e game over su telefono.
- HUD: disegnato sul canvas `ui` ma in unità di pixel di gioco (`u = display.cssPerPixel`, rettangoli a multipli
  di u) per restare in stile pixel-art; testi con font reale (nomi armi tradotti) e ombra di 1 pixel di gioco.
  In alto per non coprire gli stick su mobile; l'overlay F3 va sotto (`hud.topHeight()`). Vita: `player.health`,
  `maxHealth`, `damage(n)`, `heal(n)` (non resuscita), `dead`. F5/F6 = danno/cura (debug).
- Modalità principale = **Capture The Flag** (`js/game/ctf.js`, `game.json` -> `teams`/`ctf`). Squadre `blue`/`red`;
  `player.team`, F8 = cambia squadra (debug, `Game._cycleTeam`). Bandiera: `owner` (conta per ticket e rientro),
  `color` (null = bianca), `claimant` (chi la issa), `progress` 0..1 (altezza del drappo). Una sola squadra nell'area
  (`radius`, linea di vista se `requireSight`): se è la claimant sale (`captureTime`, in cima diventa owner), altrimenti
  scende col colore vecchio (`neutralizeTime`) e a terra passa alla nuova squadra (una bandiera colorata non torna
  bianca); più squadre = contesa, ferma. Eventi `captured`/`neutralized` -> `Game._onFlagEvent` (suono + `hud.notify`
  dal punto di vista del giocatore). Ticket: `ticketsPerDeath` (`ctf.onDeath`) + calo ogni `bleed.interval`
  (`advantage` = differenza di bandiere, `enemyFlags`). `ctf.update(dt, units)` vuole unità `{ x, y, team, dead }`:
  oggi solo `[player]`, pronto per i bot. Livello: legend `{ "tile", "flag": "A" }`, spawn = nome squadra, `flags`
  = owner iniziale + override per bandiera. Pennone disegnato a runtime (vista laterale), ordinato per y col giocatore;
  area a terra = canvas in cache per raggio/colore.
- Squadre negli sprite: `"teamColored": true` in assets.json -> `Assets.load(cfg, teams)` genera `nome@squadra`
  (placeholder con `team`/`teamDark`/`teamLight`, `{team}` nel src); `assets.sprite(nome, team)` sceglie la variante.
  Soldato procedurale: fascia sull'elmetto (`teamStripe`), telo sullo zaino e fasce alle braccia; sagoma per
  squadra da `teams.<id>.kit` (`helmet` = elmetto con rete + zaino con radio, `boonie` = cappello a tesa larga +
  zaino con sacco a pelo; `drawHead`), leggibile anche senza colore.
- Rotazione di qualità dei soldati (`js/engine/rotsprite.js`, `game.json -> display.rotation`): `drawRotated()` =
  Scale2x ×4 + rotazione campionata, angoli a `steps` passi, cache LRU di `cacheSize` frame ruotati (+ sagome nere
  per luce/ombre, `mask` = true o colore). Usata da `Player.draw`, `UnitLighting` e cadaveri; gli altri sprite
  usano ancora `drawSprite`.
- Animazioni disegnate del soldato (`game.json -> player.animation`, `player.fx`): rinculo del busto (`kickTime`,
  `kickPx` dell'arma in weapons.json), lampo + sobbalzo quando colpito (`hitFlash*`, `hitJolt`, da `damage()`),
  torsione del lancio (`throwTime`, `throwTwistDeg`), corsa col busto verso la marcia e fucile di traverso
  (`sprintPortDeg`, `sprintSwayDeg`). `drawParts()` = [sprite, frame, angolo, dx, dy]: solo disegno.
- Luci (`js/game/lights.js`, `game.json -> lights`, `game.lights`, `effects.lights`): luce = { color, alpha
  (alone additivo), radius, bands, cut (buio tolto) }. `lights.flash(x, y, def)` = lampo che dura `life` (vampate:
  `muzzles.<t>.glow`, esplosioni: `explosions.<t>.glow` con `shrink`); `lights.add(x, y, def, k, radiusK)` = luce
  del fotogramma, ridichiarata da `Game._addLights()` (fuochi, razzi `lights.rocket`, bandiere con `f.activity` =
  squadra che alza/abbassa il drappo o `contested` -> `lights.flag` lampeggiante; col buio fari dei mezzi guidati
  `lights.headlights` e visuale del giocatore `lights.player`). Disegno dopo elicotteri e prima di segni di squadra
  e granelli: buio (`times.<id>` = { color, darkness, cutScale, glowBoost, tint }) bucato dalle luci, poi aloni
  `lighter`; `drawTint` dopo quella del meteo. Ora del giorno: `game.setup({ timeOfDay })` (menu: stepper
  `timeOfDay` = indice in `lights.times`, testi `newGame.times.<id>`), altrimenti `level.timeOfDay`, `lights.default`.
  Fuochi persistenti: `explosions.<t>.fires` = { count, spread, life, sprite (procedurale `fire`), light, smoke,
  smokeEvery, sparks, sparkEvery } -> `effects.fires` (solo su terreno libero, `drawFires` sotto i soldati).
- Caduti: `deathAngle` = verso chi ha colpito (la testa cade lontano), sprite `soldier_dead` con `sheetVariants`
  pose × `frames` fotogrammi di caduta (`DEAD_POSES`, `death.fallTime`, il corpo scivola da dov'era); pozza
  `blood_pool` a `sheetVariants` forme. `sprite.variants` (assets.js) = varianti in fila nel foglio.
- Luce dei soldati (`js/engine/lighting.js`, `game.json -> lighting`, `game.lighting`): direzione e colore dalle
  ombre del tileset (`tileset.shadow`), `shadow.length` = fattore su dx/dy. `drawShadows` = ombra portata di ogni
  soldato (sagoma intera tinta, prima dei soldati), `drawRim` = luce sul bordo dopo ogni soldato (sagoma meno sagoma
  spostata verso l'ombra; spenta con `rimOff`, qualità bassa). Entrambe composte da `_composite` su una tela 48x48
  per posa (frame ruotati di rotsprite + posizioni) e tenute in una cache LRU (`lighting.cache`): di solito un
  drawImage per soldato. Usano `unit.drawParts()` = [[sprite, frame, angolo, dx, dy]]. Gli sprite ruotano
  liberamente: la luce non è nello sprite.
- Morte e rientro: `Player.update`/`draw` non fanno nulla da morto. `Game._onPlayerDeath` crea un cadavere in
  `this.corpses` (corpo `deadSprite` + pozza, max `death.maxCorpses`, spariscono dopo `corpseTime` s con dissolvenza
  `corpseFade`; arma e granate diventano pickup), toglie i ticket e avvia
  `this.respawn`; dopo `death.respawnDelay` un nuovo Player rientra con `ctf.spawnPoint(team, puntoMorte)` (bandiera
  posseduta non contesa più vicina o base). HUD: ticket + bandiere in alto al centro, stato cattura, messaggi, scritta
  di rientro.
- Schermata di rientro (`js/deploy.js`, `#overlay-deploy`): alla morte del giocatore umano `Game._onPlayerDeath`
  crea `respawn = { ..., killer, how, choice, confirmed }` e chiama `onDeployOpen`; Menu (`_syncDeploy`: aperta solo
  con `mode === 'playing'` e giocatore morto, input del gioco spento, chiusa in pausa e riaperta alla ripresa)
  mostra `game.deployOptions()` (base, bandiere possedute non contese e senza nemici entro `spawnSafeRadius`,
  compagni di squadra vivi a piedi e non in combattimento) su una mappa tattica. `chooseDeploy(id, confirm)`;
  `_updateRespawn` aspetta la conferma (anche finito `respawnDelay`), poi `_deployPoint` (fallback
  `_defaultDeploy` = bandiera più vicina al punto della morte). Senza `onDeployOpen` (dimostrativa) rientro automatico.
- Squadra del giocatore (`game.json -> squad`, `size` lui compreso): `slot.playerSquad` / `unit.playerSquad` sui primi
  compagni bot. `game.squadOrder` = `{ type: 'auto' }` (iniziativa libera, ordine di partenza `squad.defaultOrder`:
  in `Squad.plan` i compagni sono bot liberi come gli altri, niente gruppo fisso) | `{ type: 'follow' }` |
  `{ type: 'flag', flag }` (azione `squadOrder`, T / pulsante touch: su desktop la bandiera sotto il mirino, altrimenti
  o di nuovo la stessa bandiera seguitemi <-> iniziativa libera; su touch giro auto -> bandiera più vicina -> follow
  -> auto) -> `Squad.plan` fa un gruppo fisso (`playerSquad`, `follow` = giocatore o `flag`), `squad.replan()`;
  `BotBrain._followTick` = formazione dietro al giocatore (`bots.ai.squadFollow`), chi segue non sale sui mezzi.
  Segni verdi sopra i compagni (`_drawSquadMarks`).
  `Game._orderKind` distingue `attack`, `defend`, `follow` e `auto` per il testo e il suono. La conferma
  usa `squad.orderSounds.<ordine>` con ripiego su `squad.orderSound`. Una bandiera alleata già assicurata
  dà l'ordine di difesa. Vedi `docs/suoni.md` per i nomi dei file.
- HUD del fronte: minimappa (`hud.minimap`, sotto l'arma: carta tattica `Hud._miniTexture` = colore medio per
  tile (dai pixel del tileset, `tileset._avgColor`; mai leggere i pixel del canvas della mappa) scurito, muri chiari in rilievo, acqua; rifatta quando cambia `map.version` (setTile/reset); bandierine,
  mezzi per tipo `vehicles.json -> minimapIcon`, compagni, squadra, nemici della lavagna di squadra entro
  `enemyMemory` s, ordine, freccia del giocatore, rettangolo della visuale), indicatori a bordo schermo
  (`hud.edge`, `Game._edgeHud`: bandiere e compagni di squadra fuori vista), numeri dei danni (`hud.damageNumbers`,
  opzione Settings `damageNumbers`, `game.setDamageNumbers`, `hud.damageNumber` da `_onPlayerHit`), mirino a scelta
  (`hud.crosshair.styles`, Settings `crosshair`, `game.setCrosshairStyle`, `_drawCrosshairShape` usata anche
  dall'anteprima del menu), icone a pixel `ICONS` in hud.js (granata, cartuccia della scorta), popup e fascia
  delle promozioni con rimbalzo; riga dell'ordine, elenco delle uccisioni
  (`Game.killFeed` da `_feedDeath` accanto a `scores.onDeath`, testo da `_killHow`; `hud.killFeed`, compatto su touch),
  barra del fiato, vignetta della soppressione (`hud.suppression`).
- Corsa: `player.sprint` { factor, drain, recover, minRestart } (anche i bot), `ctrl.sprint` (Maiusc, su touch stick
  sinistro oltre `input.touch.sprintThreshold`; bot: `_wantSprint` senza bersaglio e meta oltre `sprintMinDist`),
  correndo non si spara. Soppressione: `Game._suppress` (colpo nemico entro `combat.suppression.radius` px, una volta
  per colpo) -> `unit.suppress(amount, hold)`, cala di `player.suppressionDecay`/s; allarga la rosa di
  `combat.suppression.spreadDeg`; i bot allo scoperto oltre `suppressCover` vanno al riparo.
- Tempo limite: `ctf.timeLimit` (s, 0 = nessuno; default di game.json, override `game.setup({ timeLimit })` dal
  menu, stepper `timeLimit` in minuti in `menu.timeLimit`, salvato in Settings `newGame`). `ctf.timeLeft` (null senza
  limite) -> HUD mm:ss sotto le bandiere (`hud.ctf.timer*`); allo scadere `_timeUp`: vince chi ha più ticket, poi più
  bandiere, altrimenti pareggio. `ctf.result.reason` = `tickets` | `time` (sottotitoli `matchEnd.<esito>TimeSubtitle`).
- Rientro sicuro: `ctf.spawnPoint(..., { enemies })` scarta le bandiere con nemici vivi entro `ctf.spawnSafeRadius`
  (tutte minacciate: la base se sicura). Game passa `_enemiesOf(team)` per giocatore e bot (non al primo spawn).
- Fine partita: `ctf.result` -> `Game.ended` (`outcome` victory/defeat/draw), dopo `matchEnd.delay` chiama
  `onMatchEnd(outcome)` (Menu riempie `#overlay-matchend` e mette `body.match-over match-<outcome>` = filtro CSS).
  `restart()` (pulsante Rivincita o `confirm` = Invio) solo dopo `restartDelay`; `_reset()` azzera ctf, ricrea
  squadre, Player e Hud, svuota proiettili/effetti/cadaveri e chiama `onRestart`. Game resta senza DOM: l'HTML è in menu.js.
- Partita: `game.setup({ level, team, allies, enemies, tickets, attract })` (tickets = override di `ctf.tickets`, dal menu) (JSON del livello già caricato, bot per squadra in
  `botCounts`); il costruttore di Game non crea mappa né partita (`render` non disegna nulla finché `map` è null).
  `attract: true` = partita dimostrativa dietro al menu: anche il giocatore ha un `BotBrain` (`playerBrain`), niente
  HUD/mirino/stick, audio muto (`audio.setMuted`), a fine partita ricomincia da sola. `game.viewOffsetX` (px di gioco)
  sposta la visuale a destra del pannello (`menu.attract.panelOffset` × larghezza pannello). Pausa = `game.suspended`
  (niente update, scena disegnata), input disabilitato.
- Menu (`menu.js`, config `game.json -> menu`): schermate = `<section data-screen>` in index.html, pila `stack` con
  "Indietro"/Esc; `mode` = menu/playing/paused/ended. Livelli in `game.json -> levels` (`{ id, file }`, nomi/descrizioni
  in `levels.<id>.name/description` delle lingue), anteprime dal canvas pre-renderizzato del TileMap. Ogni mappa ha una breve storia
  (`levels.<id>.story`, per l'addestramento `training.story`; per le mappe dell'editor il campo `story` del livello,
  letto da `Menu._levelText`) mostrata nel briefing (`#briefing-story`); il test statico la pretende per ogni livello
  di `game.json -> levels`. Lingua a runtime: `i18n.setLanguage(lang)` (+ `applyToDOM`,
  supporta anche `data-i18n-title`). Tasti: `input.setBindings(custom)` sopra i default, azioni modificabili in
  `input.rebindable` (Canc = rimuovi, Esc = annulla; i tasti di azioni non modificabili non si assegnano). Input non
  fa `preventDefault` da disabilitato (i pulsanti HTML ricevono Invio/Spazio). Tasto `pause` (Esc/P) gestito dal Menu
  in capture; su touch `#pause-button` sotto l'HUD.
- Versione del gioco: `game.json -> version` (in basso a destra nel menu).
- Prestazioni (misure con Chrome headless e profiler CDP: tempo di update e render per fotogramma; "mobile" =
  `Emulation.setCPUThrottlingRate` 4 + schermo 844x390 a 3x, indicativo):
  - Mai leggere i pixel (`getImageData`) di un canvas che sta sulla scheda grafica durante la partita: costa
    decine o centinaia di ms. `TileMap._renderRegion` disegna su una tela in memoria condivisa (`regionContext`,
    `willReadFrequently`, getImageData/putImageData in coordinate della mappa) e la copia nella mappa; il tileset
    usato lì è la copia in memoria `_tilesetImage()` (costruita da `_tilesetPixels()`), le ombre una tela in
    memoria riusata. `map.warmRedraw()` in `Game.setup` prepara tutto (il primo cratere non scatta).
  - Non modificare a ogni tick un canvas grande (mappa, livelli grandi quanto la mappa): raccogliere e scrivere a
    blocchi (GroundMarks). Non creare canvas durante la partita: cache/atlanti (`Effects._discAtlas` = dischi
    delle particelle per colore, tutte le dimensioni su un canvas).
  - Canvas `ui` a densità massima `display.uiMaxDpr` (con un numero intero di pixel dell'HUD per pixel di gioco).
- Altezza della camera (Opzioni, Settings `cameraZoom`, default `game.json -> display.camera.default`, pulsanti
  `#camera-choice`): `display.setZoomOut(n)` = n passi di scala intera in meno rispetto a quella di base
  (`baseScale`, da `targetHeight`), quindi più mondo in vista. L'HUD usa `display.hudPerPixel` (scala di base) e
  non cambia dimensione; le posizioni sulla scena (px di gioco: `mode.screen`, numeri dei danni, indicatori a bordo)
  si portano in unità dell'HUD con `hud.k = cssPerPixel / hudPerPixel`. Mirino e segni sopra i soldati stanno sul
  canvas di gioco e rimpiccioliscono con la scena.
  - Qualità grafica (Opzioni, Settings `quality`, `game.setQuality`, `display.quality` = { default: "auto" =
    bassa su touch, low: { rim, gradeSelf, particles, weather } }).
  - `Nav.refresh` senza ricerche per cella (solidità per id di tile, vicini con indici).
- Caricamento e briefing: `#overlay-loading` (main.js `loadingStep(i18n, fase, 0..1)` con testi
  `loadingScreen.<fase>`, consiglio a caso da `tips`, `hideLoading()` a tendina; gli errori usano ancora
  `#overlay-message`). Pulsante "Inizia" -> `Menu.launch()`: `#overlay-briefing` (nome, etichette, obiettivo,
  consiglio), due fotogrammi e poi `startMatch()` (sincrona, la usano i test) con `game.suspended = true`;
  `_briefingMap` = `mapPicture` della partita che scorre (`menu.briefing`: minTime, scale, pan, panTime);
  in 2D illustrato disegna a densità doppia solo la fascia attraversata dalla camera, con i materiali e
  gli sprite illustrati. `briefingFocus` indica la bandiera di apertura (oasi, casale, mulino, isola del
  delta o ponte fortificato di Wadi). Le card usano i materiali illustrati a densità normale.
  `_endBriefing` (solo con un tasto/tocco, accettato a partita pronta e dopo `minTime`: mai da solo) fa partire
  il gioco. `menu.briefing` attivo =
  tasti fermati in `_onKey`, pulsante di pausa nascosto.
- Anteprime delle mappe: `_thumbnail` veloce (senza fusione), poi `_richThumbs` (`menu.previews`) una mappa alla
  volta: `TileMap.prewarm(level, tileset, block, onDone)` + `mapPicture` + `mapThumb` sul canvas della card
  (classe `rich`).
- Fine partita: `Game.battleArt()` = scena ridisegnata nel punto con più caduti (`game.deathSpots` da
  `_feedDeath`, `matchEnd.art.radius`) + croci a pixel, nel `#matchend-art` in testa al pannello con titolo e
  didascalia `matchEnd.place`; HUD nascosto con `body.match-over`. Transizioni in CSS a `steps()` (schermate,
  pannello, tendina `shutter-in/out`, righe `--i`, barra del grado `.career-bar.animated`), spente con
  `prefers-reduced-motion`.
- Sfondo del menu principale: `game.json -> menu.background` = `"scene"` (scena animata, `menu.scene` = file di
  config) o altro = partita dimostrativa (attract). Con la scena `Menu.showMain` chiama `game.unload()` (niente
  mappa né update) e `_updateScene()` la accende solo con `mode === 'menu'` e menu visibile (spenta in partita e
  in pausa); `setViewLeft(larghezza pannello)` la centra nella parte scoperta (non col pannello largo).
  Tutto procedurale in `menu_art.js`: ogni pezzo dipende solo dalle coordinate del mondo (`hash2`, isolato (i, j)
  con rng proprio), quindi i pezzi combaciano e il mondo è infinito; i punti in fiamme tornano come dati del pezzo.
  Si disegna in "calore" (grigio 0..1, `heat(v)`) sul canvas `heatLayer`, poi `_post` applica guadagno automatico
  (`flash`/`dip` dopo le esplosioni), grana, tavolozza del modo (`palettes`, `sensor.modes`: bianco/nero caldo, cambio
  con disturbo) retinata con Bayer e vignettatura. Mezzi/pattuglie/cani si muovono sulla griglia stradale
  (`_moveMover`, svolte agli incroci, corsia a destra); la camera segue il bersaglio agganciato (`track`).
  Testi dell'HUD in `menuScene.*` delle lingue (carattere 3x5 senza accenti).
- Soldato del giocatore (schermata "Soldato" del menu, `config/soldier.json`, game.json -> `soldier`): scelte in
  `options` (liste o mappe id -> colore), `defaults`, salvate in Settings (`storageKey`, default `soldier`) da
  `Menu._saveLook`. Arma = armi con `"loadout": true` in weapons.json (`portrait` = profilo disegnato nel ritratto:
  rifle/shotgun/pistol); `game.setLoadout({ weapon, name })` -> arma di partenza per Assalto in `_spawnPlayer` e nome in
  classifica (vuoto = `scoreboard.you`). `soldierSpriteStyle` usa le stesse scelte salvate per palette e
  dettagli visibili dall'alto. `Assets.soldierSprite` genera e riusa i fogli procedurali di busto, gambe e caduto
  per aspetto e squadra. `Player.equip` mantiene l'aspetto nei cambi arma e `Player.setTeam` aggiorna le fasce
  di riconoscimento. Bot e demo usano gli sprite di squadra.
  Nuove scelte: aggiungerle a `SOLDIER_FIELDS` (menu.js), a soldier.json e a `soldier.fields/values` delle lingue.
  Sblocchi: `soldier.json -> unlocks.<scelta>.<valore>` = id del grado (`Menu._locked`); i valori bloccati si vedono
  in anteprima (`Menu.view`) ma si salvano solo quelli sbloccati (`Menu.look`); a fine partita `_renderCareer` elenca
  quelli sbloccati dalla promozione (`_unlocksBetween`).
- Classi del giocatore (`game.json -> classes.default/roles`). Il selettore in **Nuova partita** (`js/menu.js`)
  e quello al rientro (`js/deploy.js`) condividono la preferenza `soldierClass` in Settings.
  `Game.setSoldierClass(id)` valida la scelta e `_spawnPlayer` applica la dotazione alla comparsa.
  Le classi si applicano al giocatore nelle partite standard.
  - **Assalto** (predefinita) — arma scelta in Soldato e una granata in più.
  - **Genio** — P90 automatica (meno danno al secondo e gittata più corta del fucile d'assalto),
    pistola e lanciarazzi con un razzo caricato e uno di riserva. `launcherLock` configura l'aggancio
    al primo mezzo nemico occupato nel cono di mira, visibile in camera e in linea di tiro per 3 s.
    Il rombo rosso si stringe e i bip `launcher_search` diventano più frequenti. Il tono prolungato
    `launcher_lock` conferma l'aggancio e il rombo resta fino allo sparo o alla perdita del bersaglio.
    I razzi guidati seguono il bersaglio finché valido. Quelli agganciati a un elicottero passano sopra
    gli ostacoli della mappa. Senza aggancio il lancio resta libero.
  - **Supporto** — fucile d'assalto con scorta iniziale e capacità aumentate del 50%.
    `Pickups.dropSupply` piazza una cassa per gli alleati vicini con quattro usi e durata di 20 s.
    Ricarica dell'abilità di 30 s.
  - **Ricognitore** — fucile di precisione semiautomatico (100 danni, 0,8 colpi/s, caricatore da 5) e pistola.
    L'abilità alza la camera con `Display.setFocusZoom` e porta la simulazione a ×0,5 per 5 s di gioco non
    in pausa. Alla scadenza, alla morte o quando sale su un mezzo torna l'altezza normale. Ricarica
    dell'abilità di 10 s di simulazione.
  - **Medico** — P90. Cura fino a 40 PV del compagno ferito più vicino entro 48 px e in linea di vista,
    tramite `Player.heal`. Il bersaglio deve essere vivo e a piedi. Ricarica dell'abilità di 12 s.
  L'azione `classAbility` (C rimappabile o pulsante touch contestuale) richiama `Game._useClassAbility`.
  La ricarica parte a uso riuscito ed è conservata per tipo di abilità durante la partita, anche dopo
  il rientro. Testi in `classes.*` e `options.actions.classAbility` nei file lingua.
- Medaglie (`config/medals.json`, game.json -> `medals`, `js/game/medals.js`, solo giocatore umano): `trigger` =
  `first` | `chain` (n uccisioni entro `chainWindow` s) | `streak` (senza morire) | `cause` (grenade/rocket/runover/
  vehicle/bullet, da `source.cause` di `Player.damage` -> `player.killCause`) | `distance` (px dal tiratore) |
  `revenge` | `vehicle` (mezzo distrutto) | `count` (+ `n`: tipi di punti della partita, es. defend/capture) | `end`
  (mvp/untouchable). `Game._medalsOnDeath` (prima di `scores.onDeath`), `_medalTrigger`, `_awardMedal`: collezione,
  fascia HUD (`hud.promote({ medal: true, title, sub, time })`), suono, punti in classifica e carriera
  (`_careerPoints`). `matchSummary.medals` -> fine partita; schermata "Medaglie" del menu (`_renderMedals`).
  Testi in `medals.<id>.name/desc`.
  Anteprima a scala intera nel riquadro, respiro = parte sopra `breathCut` spostata di 1 px.
- Addestramento (`config/training.json`, game.json -> `training`, `js/game/training.js`): voce `data-action="training"`
  del menu principale -> `Menu.launch({ training: true })` (stesso briefing, testi `training.*`) -> `startTraining()`
  -> `game.setup({ training: cfg })`: nessun bot, `training.ctf` sopra a game.json -> ctf (ticket infiniti, niente
  calo né tempo), `game.training` = Training. Esercizi in ordine (`steps`: reach [+ sprint px, vehicle], targets
  [group, point, grenades, weapon, time], reload, pickup, switch, flag, board, exit), stato active/done (pausa
  `stepPause`, lode a caso da `training.praise`)/failed (tempo scaduto: si ricomincia l'esercizio). Segni nel livello:
  legend `{ waypoint: id }` e `{ target: gruppo }` (tipo di sagoma da `groups.<g>.kind` = `targets.<man|tank>`,
  `cover` = al riparo dietro sacchi). Sagome (`Target`, disegnate di lato come i pennoni, ordinate per y con soldati
  e pennoni): proiettili in `_updateBullets` (`training.hitTest`/`damage`), esplosioni in `Game.explode`
  (`training.blast`, corazzate × vehicleFactor), razzi diretti in `rockets.js` (5° argomento di onHit); immuni ai
  proiettili se corazzate (carro) o al riparo (`bulletProof`). Le granate rimbalzano sui muri anche in volo: per
  questo l'esercizio granate usa sagome al riparo e non dietro un muro. HUD: `mode.training` = `Training.hud()` ->
  `Hud._drawTraining` (riquadro in alto al centro, `hud.training`; al posto dei ticket, i messaggi sotto), freccia
  `edge.goal` = `Training.goal()`, segnale a terra `drawGround`. Fine: `Game._endTraining` -> medaglia con trigger
  `{ training: true }` (`once`: punti solo la prima volta) e `onMatchEnd('training')` (titolo verde, tempo,
  classifica nascosta, "Ripeti l'addestramento" = `restart()`).
- Editor di mappe: salva livelli nel formato del gioco (`name`/`description` stringhe nel livello; il menu usa
  `levels.<id>.*` del file lingua se c'è, altrimenti quelli: `Menu._levelText`). Prova: main.js legge
  `?test=1` (`readTestLevel`), mette la mappa in testa a `levels` con `test: true` (id `editor.testLevelId`) e
  `menu.openNewGame(id)`; anche la partita dimostrativa la usa. Voce di menu `data-action="editor"` (`.desktop-only`).
  `window.BAF2D_EDITOR` = istanza dell'editor. Nuovi tile/decorazioni: aggiungere `editor.tileNames.<base>` /
  `editor.props.<tipo>` alle lingue (altrimenti si vede l'id).
- Controllo dei soldati: `Player.update(dt, game, ctrl)` con `ctrl = { move, aim(unit), firing, reload, grenade,
  repeat, faceMove }`: dall'umano (`Game._humanControl`) o dall'IA (`BotBrain.think`). `game.units` = giocatore + bot.
- Bot (`game.json` -> `bots`, IA in `bots.ai`): `Game.bots` = slot `{ team, weapon, unit, brain, respawn }`; rientro con
  `ctf.spawnPoint(team, near, hw, hh, { preferFlags, spread })` (bandiera posseduta, base solo se nessuna).
  Piano di squadra `Squad.plan` (chiamato da `Game._updateBots`, ogni `planInterval` s o quando cambiano le
  bandiere): gruppi per combattente (coppie stabili, il dispari fa un terzetto, `maxGroup`/`pairRadius`/
  `groupBreak`), una bandiera per gruppo con `spreadPenalty` per ogni gruppo già sulla stessa; difesa delle proprie
  con `defendCost` (meno `contestedBonus` se attaccate); una propria bandiera non minacciata (contesa o nemici in
  lavagna entro `defendThreatRadius`) costa `idleDefendPenalty` finché c'è una bandiera da prendere senza gruppo
  (evita lo stallo "tutti in difesa"). Orologio dei `BotBrain` = `game.time` (stesso della lavagna `Squad.contacts`,
  che `Squad.update` pulisce col tempo di gioco). Anticarro garantito: `bots.ensureAntiArmor` = { weapon, min } ->
  `Game._antiArmorFor(slot)` dà il lanciarazzi al bot che rientra se in squadra ce ne sono meno di `min` (solo
  mappe con mezzi usabili dal nemico). `_chooseObjective` usa `squad.groupOf(brain).flag`; in
  `_objectiveTick` chi è più avanti va incontro al compagno (`squad.straggler`, `pairLeash`, `pairWaitMax`).
  Piano anticarro `Squad.armor` (`bots.ai.antiArmor`): i bot senza anticarro segnalano i mezzi nemici
  (`squad.report`); se i portatori di anticarro sono meno di `perVehicle` per mezzo, i più vicini a un lanciarazzi
  a terra lo vanno a prendere ovunque sia (`brain.huntLauncher` -> `launcherHunt`, seguito anche combattendo in
  `_weaponTick`); chi ha l'anticarro ed è libero va verso il mezzo avvistato (`seekVehicle`); in `plan` i gruppi
  senza anticarro evitano le bandiere presidiate da un mezzo (`flagAvoid`). BotBrain:
  modo `objective` (bandiere da catturare, poi presidio) o `combat` con ruolo `fix`/`flank` e fasi
  `expose`/`cover`/`peek`; spara solo con bersaglio in vista (dopo `reactionTime`), poi fuoco di copertura
  su `suppressPoint` per `suppressTime`; avvisa i compagni liberi entro `commRadius` (`receive` -> aggiramento).
  Fuoco sul giocatore umano solo dalla sua visuale (`bots.ai.screenFire` = { enabled, margin, grace,
  suppressRadius }, `Game.screenFire(state, shooter, target, aimPt, want)`, chiamato da `BotBrain.think` e
  `VehicleBrain.think` anche per i razzi): fuori dalla camera niente colpi contro il giocatore (o il suo mezzo, o
  fuoco di copertura entro `suppressRadius` da lui); chi ha cominciato a sparargli in vista continua per `grace` s
  (`state.screenFire.until`, rinnovata mentre è in vista e mira a lui). Le granate non sono limitate. Niente
  effetto nella partita dimostrativa e contro i bot.
  Difficoltà (`bots.difficulty` = { default, levels: { easy, normal, hard } }, stepper `difficulty` del menu =
  indice, testi `newGame.difficulties.<id>`, `game.setup({ difficulty })` -> `game.difficulty`/`difficultyId`):
  vale solo per i bot che combattono contro il giocatore umano (`game.humanFoe(target)`: null contro i bot, in
  dimostrativa e col pilota automatico dei test). Fattori `reaction` (tempo di reazione), `aimError` (errore per
  raffica), `lead` (anticipo), `burstPause` (pause tra raffiche), `damage` (`_foeDamage`: colpi ed esplosioni dei
  bot sul giocatore) e `screenReaction` [min, max] s = niente colpi appena entrati nella visuale del giocatore
  (`screenFire`, `state.screenIn`). Applicati in `BotBrain._perceive/_onHurt/_aimPoint/_burst` e in `VehicleBrain`.
  `hard` = valori pieni di `bots.ai`. Misura: bot contro giocatore fermo a 80-140 px, morto in ~2,5-3,5 s
  (hard), ~5-7 s (normal), 8+ s (easy).
  Colpi dei bot: `unit.aimDistance` = distanza dal punto mirato -> gittata (+ `shotOvershoot`), quindi colpiscono
  o cadono vicino al bersaglio. Proiettili con `team`/`owner`: `_unitHit` (hitbox + `combat.hitPadding`, niente
  fuoco amico), a fine corsa `_hitJustBeyond` (`endHitReach`). Granate dei bot: `BotBrain._considerGrenade` ->
  `throwPlan` (mira al punto, poi `ctrl.grenade`), gittata in `unit.throwDistance` (letta da `Game.throwGrenade` per
  `isBot`); `_grenadeDanger` -> `evade` (fuga, ha la precedenza su combattimento/obiettivo, niente fuoco):
  punto d'arresto stimato con `_grenadeRest` (volo + rotolamento), distanza `_grenadeSafeRadius`, la fuga
  continua fino al punto scelto (ricalcolato ogni 0,25 s). `player.damage(n, { unit, x, y })` -> `hurtBy` letto
  dall'IA. Esplosioni feriscono tutte le unità. F3 disegna percorsi/coperture dei bot.
- Punteggi (`scores.js`, `game.json -> scoring`): `game.scores` ha un record per combattente (`unit.combatant`,
  persistente tra i rientri: `game.playerRecord`, `slot.record` dei bot, nomi da `i18n.list('scoreboard.botNames')`).
  `Player.damage` registra `damageLog` (assist) e `killer` (`source.by ?? source.unit`; le granate passano
  `by: owner` lasciando `unit: null` per l'IA). `scores.onDeath(unit, ctf)` va chiamato quando si rileva la morte
  (giocatore e bot), `onFlagEvent(e)` in `_onFlagEvent`, `endMatch(winner)` in `_endMatch`. Ogni assegnazione chiama
  `Game._onAward`: solo per il giocatore umano (non attract) popup HUD + `career.add(n)` (salvato subito) + promozioni.
- Gradi (`ranks.js`, `game.json -> ranks`): `Ranks.progress(xp)`, `insignia(i)` = canvas a 1 px/pixel di gioco con
  contorno (HUD lo scala di `u`, il menu lo copia in un `<canvas class="insignia">`). `Career` creata in main.js
  con Settings (chiave `career: { xp }`) e passata a Game (`game.career`, `game.ranks`). HUD: `hud.popup(text)`,
  `hud.promote({ name, insignia })`, blocco grado sotto le granate (`mode.rank`; `topHeight` ne tiene conto).
  Fine partita: `game.matchSummary` -> `Menu._renderScoreboard` / `_renderCareer` (anche nel menu principale).
  F9 = +`points.debug` punti. Soglie tarate con partite simulate (~4000-6000 punti a partita per soldato).
- Oggetti a terra (`pickups.js`, `game.json -> pickups`): `_makeCorpse` chiama `pickups.dropWeapon/dropGrenades`
  (il cadavere non ha più l'arma disegnata). Punti fissi da legend `{ "tile", "pickup": tipo }` (`TileMap.pickups`,
  tipi in `pickups.types`). `Game._updatePickups`: granate automatiche per tutte le unità, `pickupOffer` = arma
  raccoglibile dal giocatore umano -> azione `pickup` (E/F, pulsante touch con `hidden` gestito da `state.hidden`)
  -> `_swapWeapon` (equip + vecchia arma a terra). `keyName(code, i18n)` in input.js (usato da menu e HUD).
  Bot: `BotBrain._weaponTick` sceglie `weaponGoal` (valore `weaponValues` + `weaponBias` personale), ci va e
  imposta `pickupNow` (entro `pickups.radius`); entro `pickupDirectReach` px e in vista va dritto sull'arma, dopo
  `pickupGiveUp` s senza arrivarci la ignora per `pickupSkipTime` s (`_skipPickup`, `skipsPickup`, anche in
  `Squad.armor`); `Game._updatePickups` fa lo scambio per bot e `playerBrain` (dopo `_updateBots`).
- Mezzi (`vehicles.js`, `config/vehicles.json`, caricato da main.js -> `VehicleTypes`; `game.vehicles`,
  `game.vehicleSpawns` dalla legend `{ "tile", "vehicle", "team", "angleDeg" }` -> `TileMap.vehicles`). Un soldato a
  bordo ha `unit.vehicle` (posizione sincronizzata da `Game._syncDriver`, non disegnato, escluso da colpi/esplosioni/
  percezione IA/raccolta granate); il mezzo prende la squadra del pilota. Comandi del mezzo
  `{ move, drive, aim(v), firing, secondary, reload }`: umano `_humanVehicleControl`, bot `unit.vehicleBrain`
  (guida da tastiera: `drive = input.getDrive()` = { throttle, steer }, W/S acceleratore/retromarcia, A/D sterzo,
  `Vehicle._driveRelative`, in retromarcia le ruote sterzano al contrario; su touch e per i bot `move` = direzione
  sullo schermo)
  (`VehicleBrain`, cfg `bots.ai.vehicle`). Salita/discesa: azione `pickup` (precedenza sui mezzi) ->
  `_enterVehicle` / `_exitVehicle`; i bot impostano `brain.enterNow` (`BotBrain._boardTick`, cfg `bots.ai.vehicles`).
  Armi del mezzo = voci di weapons.json con `vehicleOnly` (stato in `vehicle.guns`), sparano con
  `Game.fireVehicle` -> `Game.fire(shooter)`: `shooter` = Player o oggetto `{ weapon, angle, muzzle, x, y, team,
  aimDistance, owner, fromVehicle }`. Suono dell'arma per mezzo: `vehicles.json -> weaponSounds.<arma>` (carro ed
  elicottero hanno la loro mitragliatrice, la jeep usa `shoot_mg` dell'arma). Corazza (`armor`): i proiettili fanno solo l'impatto `metal`; danni da
  `Game.explode` (× `vehicleFactor` del def: granate 0.4, razzi 1.2-1.5) e `directDamage` dei razzi; `v.lastHitBy`
  riceve il merito (`scoring.points.vehicle`). `_destroyVehicle`: esplosione `blast`, pilota ucciso, carcassa
  (`wreckTime`), rientro dopo `respawn` s; mezzo vuoto lontano dalla base per `abandonTime` s = rimosso e ricreato.
  `_vehicleContacts`: soldati spinti fuori (o investiti, `runover`), mezzi separati. `VehicleBrain`: una bandiera
  per mezzo se possibile (`crowdPenalty`, in difesa `defendCrowdPenalty`), punto nell'area lontano dagli altri mezzi
  (`_zonePoint`, `v.brainPoint`, `vehicleSpacing`), nell'area con un compagno addosso si ferma (`_mateTouching`),
  dopo `stuckLimit` blocchi evita la bandiera per `stuckAvoidTime` s; nell'area contesa solo da mezzi nemici che
  non può danneggiare, dopo `contestStallTime` s la evita per `contestAvoidTime` s (`_contestStall`).
  Jeep a corazza leggera (`bulletFactor` 0.15): i colpi la scalfiscono, ma la fanteria la attacca col fucile solo
  se `bulletFactor >= bots.ai.vehicles.fightBulletFactor` (elicottero sì, jeep no: ci si ripara).
  Elicottero (`flying: true` in vehicles.json, `Vehicle._fly`): quota `alt` 0..1 (decolla con un pilota, atterra
  senza pilota o con `landing` se sotto è libero), `airborne` = in volo (niente collisioni con la mappa, non urta né
  investe, esplosioni solo a contatto, colpi `fromAir` che passano sopra i muri, il pilota non conta per le
  bandiere), `high` = disegnato dopo le chiome (`drawShadow` sotto i soldati), `grounded` = si sale/scende.
  Movimento in spazio schermo con inerzia (anche da tastiera: niente `drive`), muso verso la mira (armi fisse).
  Azione `pickup` in volo = atterra e scendi (`exitOnLand`). Corazza leggera: `bulletFactor` (i proiettili fanno
  quella frazione del danno; `BotBrain.canHurt`: i bot ci sparano col fucile invece di ripararsi). IA:
  `VehicleBrain._flyTo` (dritto, giro sopra la bandiera, pattuglia `heliPatrolTime`). Percorsi dei mezzi:
  `nav.findPath(..., minClear = nav.clearanceFor(hw))` (`Nav.clear` = distanza dai solidi).
- Inventario armi. `player.stowedWeapons` contiene le armi riposte come `{ id, ammo }` e il getter `holster`
  restituisce la prossima arma del ciclo. `weaponIds` include l'arma in mano e quelle riposte.
  Il Genio può portare una principale, la pistola di dotazione e un'arma speciale.
  `player.reserve[id]` = scorta delle armi con
  `reserve` (munizioni contate; `startReload` la consuma). Le armi `special` (lanciarazzi) si aggiungono:
  `pickUp(id, ammo, reserve)` restituisce le armi da lasciare a terra; `switchWeapon()` (azione `switchWeapon`, Q,
  `switchTime`), `giveSpecial(id)` (bot "rifle+launcher"), `_discardEmptySpecial()`, getter `primaryId`/`specialId`/
  `hasAntiVehicle`. I caduti lasciano anche le armi riposte. IA: `BotBrain._wantSwitch` (anticarro solo contro
  i mezzi), in `_weaponTick` la speciale vale `specialValue` (+ bonus con mezzi nemici) solo se non ne ha già una.
- Munizioni contate: arma con `reserve` (scorta massima, senza = infinite) e `resupply` (colpi per rifornimento,
  default un caricatore). `player.reserve[id]`, `fillReserve(id)`, `addAmmo(id, n)` (fino a `reserveCapacity(id)`,
  che applica il moltiplicatore del Supporto),
  `ammoMissing`, `loadedOf`, `outOfAmmo`, `primaryAmmoRatio`. Passando sopra a un'arma a terra uguale a una delle
  proprie si prendono i colpi (`Pickups._scavenge`, `ammoIn`; l'oggetto si svuota o sparisce, popup `pickup.ammo`);
  lo scambio con E vale solo per armi diverse. Rifornimento (`game.json -> ammo`): `Game.resupplyPoints(team)` =
  base (`baseRadius`) + bandiere possedute non contese, `inResupply(u)`, `_updateResupply` ogni `interval` s
  (+ granata ogni `grenadeEvery`), `unit.resupplyFlash` = scorta verde nell'HUD (rossa a zero). A secco l'HUD dice
  dove rifornirsi (`hud.noAmmo*`). Bot (`bots.ai.ammo`): sotto `lowRatio` cercano più lontano armi uguali (per i
  colpi) o altre armi; a secco (o sotto `resupplyRatio` senza bersaglio) `BotBrain._ammoTick` li porta al punto
  di rifornimento più vicino (anche casse) finché non tornano a `resupplyUntil`.
  Casse di munizioni: tipo di pickup con `ammo` (`pickups.types.ammo` = { ammo: frazione della scorta per uso,
  grenades, uses, cooldown, respawn }), oggetto `kind: 'ammo'` (sprite procedurale `ammo_box`, forma `ammoBox`),
  si usano passandoci sopra (`Pickups.wantsBox`/`_useBox`, popup `pickup.ammo`/`boxBoth`); i bot le cercano in
  `_weaponTick` (sotto `lowRatio`) e in `_ammoTick`. Nelle mappe: 4 per livello (2 per metà, legend `pickup: 'ammo'`).
- Razzi (`rockets.js`): arma con `projectile: "rocket"` + `rocket` (tipo in weapons.json -> `rockets`); gittata come i
  proiettili (`Game._shotRange`), scia `effects.json -> trails`; IA: armi `antiVehicle` mirano ai mezzi, mai sotto
  `minSafeRange`; senza anticarro la fanteria si ripara (`BotBrain._vehicleDanger`).
- Suoni continui: `audio.loop(nome)` -> `{ set(rpm 0..1, pos), stop() }` (def.loop sintetizzato o src in loop;
  da file il regime cambia `playbackRate` entro `loop.fileRpm`, default `loop.rpm`),
  `audio.stopLoops()` (anche con `setMuted(true)`). Motori: `Game._updateEngines` (mezzi guidati e udibili,
  `vehicle.rpm`), `_silenceEngines` in pausa (ciclo di `start()`) e in `_reset`.
- Audio posizionale: `audio.play(nome, { x, y })` attenua con la distanza da `audio.listener` (centro visuale,
  `audio.hearing.near/far`).
- Suoni reali (solo CC0 / pubblico dominio) in `assets/sounds/` (committati, inclusi negli zip e nella build Windows),
  ognuno con la sua riga in `assets/sounds/CREDITS.md` (file | fonte | autore | licenza: lo controlla il test
  statico, che vieta anche `src` fuori da `assets/sounds/`). Voce di `assets.json -> sounds`: `src` = file o lista di
  varianti, ognuna percorso o `{ file, volume }` (volume della variante × `volume` del suono, per pareggiare file
  registrati a livelli diversi; `buffers` = nome -> [{ buffer, volume }]) (`_variant`: una a caso, mai la stessa due
  volte di fila; per i suoni continui una per tutta la durata; con `variantMode: "owner"` e `audio.play(nome, pos,
  owner)` ogni soldato o mezzo riceve una variante a turno e la tiene in `owner.soundVariants`, azzerata da
  `Player.equip`: così gli spari, `Game.fire` passa `shooter.fromVehicle || shooter`),
  `pitchJitter` (±tono), `maxVoices` (copie insieme, default 6: oltre si ferma la più vecchia), `placeholder`/`loop`
  = fallback sintetizzato obbligatorio (usato se nessuna variante si carica, con un avviso in console). Nomi dei
  file: `<suono>_<n>.mp3`. MP3 mono 44,1 kHz consigliato (OGG non va sui vecchi iPhone).
- Musica (`game.json -> music` = { defaultVolume, fadeIn, fadeOut, tracks: { id: { src, volume } } }, file CC0 in
  `assets/music/` con `CREDITS.md`, inclusi nelle build): `audio.playMusic(id)` / `stopMusic()` su un canale
  proprio (`musicBus`, volume dall'opzione "Volume musica" = Settings `musicVolume`, sotto quello generale; non
  toccato da `setMuted`), in loop con dissolvenze; senza audio sbloccato parte al primo gesto (`unlock` ->
  `_startMusic`); brano senza file = silenzio. `Menu.showMain` chiede `menu.music` (default "menu"), `launch`,
  `startMatch` e `startTraining` la fermano.
- Sprite con `extends`: ereditano tutto tranne `src`, `placeholder` fuso campo per campo.
- Movimento touch analogico: lunghezza vettore stick SX (dopo deadzone, elevata a `moveCurve`) × `speed`.
- `Animator.update(dt)` accetta dt negativo (animazione all'indietro).
- Spritesheet a griglia, frame numerati da sinistra a destra / dall'alto in basso; `origin` = punto di ancoraggio.
- Distruzione (`js/game/destruction.js`, `game.json -> destruction`): tile con `"material"` (assets.json) =
  voce di `destruction.materials` { hp, bullet, explosion, leaves, crack, debris } (wood, straw, foliage, sandbag,
  masonry, stone, rubble; `debris: "tile"` = colori del tile, crepe dal `dark`/`gap` del placeholder). Danni:
  proiettili in `_updateBullets` (`destruction.bullet`, × `material.bullet`; i tile `shootThrough` come le staccionate
  non vengono colpiti), esplosioni in `Game.explode` (`destruction.explosion`, × `tileFactor` del tipo: razzi 3,
  linea di vista sui tile calcolata prima dei crolli), mezzi con `crush` (vehicles.json, lista di materiali) in
  `Vehicle._move` -> `_crush`. Stadi di crepe (`stages`) -> `map.setCrack`; a zero `map.setTile(tx, ty, id, debris)`
  col tile `leaves` (nome, o `"floor"` = pavimento più comune attorno; override per tile `destroysTo`), effetto
  `effects.json -> breaks.<materiale>` (`Effects.breakTile`, `removeDecalsIn`), `nav.refresh()` una volta per
  tick (`destruction.flush()` in `Game.update`), `BotBrain.onMapChanged` (riparo vicino al crollo = da rifare).
  Bordo della mappa mai distruttibile; `level.destructible: false` la disattiva. `TileMap.reset()` in `Game._reset`
  (mappa intatta alla rivincita: `original`, `cracks`, `debris`); `TileMap._renderRegion` ridisegna solo le celle
  toccate (tile, macerie, bordi, ombre anche dai vicini, crepe) con clip.
- Tile: `id`, `name`, `solid`, `index` opzionale (posizione nello sheet). Fuori mappa = solido.
  `shootThrough` = solido per il movimento ma non per colpi/vista: per proiettili, linee di vista (IA, bandiere,
  esplosioni), granate, bossoli e particelle usare `map.blocksShotAt/blocksShotTile`, per il movimento
  `isSolidAt`/`rectHitsSolid`. Prerender del TileMap: tile, poi fusione dei terreni (`_drawBlend`), poi `edge`
  (vecchie fasce tra gruppi, `_drawEdges`, ora non usate dai tileset), poi ombre dei tile che bloccano i colpi
  (`tileset.shadow`, `_drawShadows`), poi altezza finta (`_drawHeight`, `tileset.height` = { face, shade, color,
  lip, rim, dark, ao }, `height` del tile = px della faccia sud, 0 = piatto; `_heightAt`): faccia sud in ombra,
  bordi della cima chiari/scuri secondo la luce di `tileset.shadow`, occlusione alla base. Collisioni invariate.
  Dettagli a terra (`scatter.js`, dopo la fusione, solo con `blend`): `tileset.scatter` = regole { paint, on, near,
  far, edge, chance, colors, alpha, ... } (paint: stain, crack, manhole, grate, cable, marking, tracks, footprints,
  bits, tuft; `on`/`near`/`far` = nomi di tile o `terrain:<t>`); stabili per cella, fusi a mano sui pixel della
  regione (interi: a pezzi = intera) e dipinti anche dalle celle a un passo (sbordano).
  Decorazioni automatiche: `tileset.autoProps` = [{ type, on, near, far, chance, clear, spacing, sameSpacing }]
  -> `TileMap._autoProps` (costruttore, `opts.autoProps: false` per non farlo) aggiunge a `map.props` (con
  `auto: true`) tipi di `game.json -> props.types`; un tipo con `light` (torcia, lampada) fa luce tremolante
  (`Game._addLights`). Nuovi sprite procedurali: log, branch, hay_bale, scarecrow, tarp, tire, torch, lamp;
  alberi e palme a 6 varianti di dimensioni diverse.
  Fusione dei terreni: tile con `"terrain"` + `tileset.terrains` { <terreno>: { amp, bias, spill, variants, rim:
  { <altro terreno | "*">: { colors, width, dither } } } } + `tileset.blend` { amp, scale, variants, variantScale }.
  Ogni pixel delle celle di confine sceglie il terreno con copertura (appartenenza ammorbidita 3x3 + smoothstep tra
  i centri) + rumore (`NoiseGrid`, nodi globali: regioni diverse combaciano) e copia la texture di un tile vicino di
  quel terreno; le varianti dello stesso terreno si mescolano a chiazze (`blend.variants`). Muri e pavimenti delle
  case senza `terrain` restano netti (collisioni invariate). Costo ~0,4 s per mappa 97x65 su desktop: cache per
  oggetto livello + tileset (`renderCache`, anche `pristine` per `reset()` alla rivincita), `TileMap.prewarm(level,
  tileset)` la disegna a pezzi da 8 ms (chiamato da `Menu._renderChoice` per la mappa scelta).
  `new TileMap(level, tileset, { blend: false })` per anteprime/controlli, `{ deferred: true }` = canvas vuoto. Ogni tile placeholder è ritagliato
  nel suo riquadro. Legend: liste di varianti (`cellRandom(x, y, salt)` stabile), `prop`, `pickup`.
- Livello: `weather` (tipo in effects.json -> weather; `game.weather`, `effects.wind` per il fumo) e `background`.
  Meteo dal menu: stepper `weather` = indice in `game.json -> menu.weathers` (`level` = quello della mappa, `clear`
  = sereno, altrimenti un tipo; testi `newGame.weathers.<id>`) -> `game.setup({ weather })`, `game.weatherId`.
  Tipi nuovi: `rain`, `fog` (testi anche in `editor.weather.<id>`). Campi del tipo: `clouds` (ombre che scorrono
  col vento, `Weather.drawShadows` prima delle luci, spariscono col buio), `fog` (lista di banchi in `drawAir`,
  `gustAlpha`), banchi = tessere di rumore ripetibili retinate in cache (`DriftLayer`: size, scale, octaves,
  threshold, soft, bands, color, alpha, speed); `rain` (gocce oblique col vento, spruzzi, cerchi su pozzanghere e
  acqua), `puddles` (`weather.attach(map)` le prepara: stabili per cella, mai sui solidi, `puddleAt(x, y)`,
  `drawPuddles` dopo l'acqua), `grade` (passaggi di colore aggiunti alla mappa), `sound` = { name, volume }
  (`Game._updateAmbience`, loop `rain` in assets.json, fermato con i motori), `tint.mode`.
- Atmosfera (`js/game/atmosphere.js`, `game.json -> atmosphere`, `game.atmosphere`): dopo la scena, prima del
  mirino: `drawGrade` (passaggi `{ op: "fill", color, alpha, mode }` o `{ op: "self", mode, alpha }` da
  `grades.<level.grade | tileset>` + `weather.grade`), tinte del meteo e dell'ora, `drawVignette` (gradini
  retinati in cache), `drawGrain` (opzione Settings `grain`, `game.setGrain`, pulsanti `#grain-choice`).
  Ciclo dell'ora: `lights.cycles.<id>` = { steps: [ore di times], duration (s per passo) } nello stepper
  `timeOfDay` dopo le ore; `Lights._applyCycle` mescola buio e tinta, `restartCycle()` in `_reset`, `cyclePhase`.
  Ordine di disegno: mappa, decal, props a terra (+ ombre), lingue di sabbia, ..., soldati, ..., esplosioni,
  props overhead, granelli/velature, poi tinta a schermo.
- Livelli: `legend` mappa caratteri a nome/id del tile o a `{ "tile", "spawn" }` / `{ "tile", "flag" }`
  (`TileMap.spawns`, `TileMap.flags`); `fill` completa righe corte.
- Collisioni: `moveAndCollide` presuppone spostamenti per tick < dimensione tile.
- Colpi: la gittata si fissa allo sparo. Desktop con mouse = distanza dal mirino (± `rangeJitter`, angolo ± `spreadDeg`);
  touch o senza mouse = fino al bordo schermo di quel momento (`screenMargin`). Fine corsa = impatto del tile a terra;
  tile solido prima = impatto muro (buco spostato di `WALL_DECAL_INSET` px dentro la faccia colpita, particelle lungo la normale).
  I proiettili avanzano a sotto-passi da 2px per non attraversare i muri.
- Bossoli: arma con `casing` (tipo in `effects.json` -> `casings`), `casingPort` = [avanti, lato] in px dello sprite
  (lato + = destra del soldato), `casingDelay` (pompa: espulsione dopo lo sparo, annullata da `equip`).
  Quota `z` simulata (gravità, rimbalzi, attrito, rimbalzo sui tile solidi), eredita parte della velocità del giocatore
  (`inherit`), suono al primo contatto col suolo, poi fermo e svanisce (`life`/`fade`). Disegno in due passate:
  a terra sotto il giocatore, in volo sopra (con ombra di 1 px). Sprite procedurali `casing` in `placeholders.js`.
  Stesso sistema per il caricatore che cade in ricarica: `reloadDrop` (tipo in `casings`, es. `mag_rifle`),
  `reloadDropAt` (frazione della ricarica; fucile 0.3 = quando sparisce dallo sprite), `reloadDropPort`.
  `Player._eject(game, type, port)` è il punto unico di uscita degli oggetti dall'arma.
- Rosa dei colpi: `Player.spreadDeg(extra)` = `spreadDeg` (× `stillSpread` da fermo) + `moveSpreadDeg` × velocità
  + `player.bloom` (rinculo: `recoilDeg` a colpo fino a `recoilMaxDeg`, cala di `recoilRecoverDeg`/s) + soppressione;
  usata da `_spawnBullet`/`_spawnRocket` per i soldati (le armi dei mezzi usano solo `spreadDeg`).
- Riscontro dei colpi (solo umano, non attract): `Player.damage`/`Vehicle.damage` chiamano `by.onDealt(target,
  danni, morto)` e `onHurt(danni, source)` del bersaglio, impostati in `_spawnPlayer` -> `Game._onPlayerHit`
  (`hitMarker` hit/armor/kill, suoni `hud.hitMarker.*`, niente sui compagni) e `_onPlayerHurt` -> `hud.hurtFrom`
  (archi a pixel attorno al giocatore, `hud.hurtIndicator`). Mirino dinamico `Game._drawCrosshair`
  (`hud.crosshair.dynamic`, apertura = rosa alla distanza del mirino; `false` = sprite `crosshair`); su touch il
  segno compare sul bersaglio.
- Vampata di volata: arma con `muzzleFlash` (tipo in `effects.json` -> `muzzles`): `sprite` (procedurale
  `muzzle_flash`, volata = bordo sinistro a metà altezza, 3 varianti), `life` (pochi centesimi di s), `glow`
  (alone additivo a `bands` dischi concentrici: `color`, `alpha`, `radius`, `offset`) ed `emitters` (fumo/scintille,
  diretti lungo la canna con `spreadDeg`). Creata in `Game.fire()` al `player.muzzle`, non se la canna è in un muro.
  Disegnata sopra proiettili, sotto le particelle.
- Granate: azione `grenade` (G / pulsante touch con `badge` = scorta e `disabled`), `player.grenades` (iniziale
  `player.grenades` = 2, `maxGrenades`, `addGrenades(n)`, F7 = +1 debug), niente lancio in ricarica né durante
  `throwCooldown`. `Game.throwGrenade()`: su desktop con mouse la velocità è calcolata perché il primo contatto col
  suolo sia sotto il mirino (`Grenades.flightTime`), su touch a `defaultRange`. Fisica come i bossoli (quota z,
  `bounce`/`friction` a terra, `wallBounce` sui tile solidi con `radius`), spia `blinkColor`. Allo scadere di `fuse`
  `Game.explode()`: `effects.explosion()`, scossa camera (`shake`, offset intero applicato in render), danno al
  giocatore con decadimento lineare in `blastRadius` e linea di vista (`_lineOfSight`, i muri riparano).
- Esplosioni (`effects.json` -> `explosions`): `decal` con `clipSolid` (bruciatura pre-ruotata su canvas proprio e
  cancellata sui tile solidi), `fireball` (sprite procedurale `explosion`, frame lungo `duration`), `glow`,
  `emitters` a 360° (particelle con `round`, `streak`, `collide`, `shade` = sbuffo a tre toni con luce in alto a
  sinistra), `debris` = tipi di `casings` lanciati a 360° (`ejectDeg`/`spreadDeg` 0), `shockwave` (anello di
  polvere retinato, `Effects.rings`, `drawRings` sotto le particelle), `dust` (emettitori coi colori del terreno),
  `embers` (braci che pulsano nella bruciatura, `Effects.embers`, `drawEmbers` dopo i decal, alone `light`).
  Colori del terreno: `effects.groundDust(x, y, map)` = `impacts.<impatto del tile>.dust`. Palla di fuoco
  procedurale (`explosion`): `frames` passi × `sheetVariants` forme, non ruotata (luce in alto a sinistra);
  bruciatura `scorch` retinata (nero -> marrone `brown`, zolle `clod`). Disegno: palle di fuoco sopra le particelle.
  Sbuffi `shade` in cache (`Effects._puffs`). Impatti: anche `drops` (gocce a terra lungo la normale,
  `Effects.drops`/`spots`, disegnate con i decal), `ring` (cerchi nell'acqua) e `debris` (foglie, schegge).
- Polvere e scie (`Game._kickUp`, `effects.json -> kickup`): `run` (chi corre, ogni `every` px), `vehicle` (ruote
  posteriori `rear`, più fitta con la velocità), `rotor` (elicottero sotto `maxAlt`), colori del terreno schiariti
  di `lighten`; `bleed` = gocce dei feriti sotto `ratio` della vita. Traccianti: arma con `tracer` (tipo in
  `effects.json -> tracers` = { every, length, colors, light }) -> `bullet.tracer`, `Game._drawTracer`.
  Rotore: frame 1 di `heli_rotor` = disco sfocato con le scie delle pale (alpha a gradini), ruotato con le pale.
- Aspetto dei mezzi: `vehicles.json` -> `animFrames` (passi di ruote/cingoli ogni `animStep` px, `trackPhase` con
  segno), `steerFrames` (jeep: 3 gruppi dritto/sinistra/destra da `steerLook` = velocità di rotazione), `wreckFrame`
  = ultimo fotogramma. Placeholder: `phases`, `camouflage` (`applyCamo`: macchie sui toni body/bodyLight/bodyDark,
  non `camo` che è dei soldati), `charFrame` (`applyChar`: ruggine, fuliggine, fori sulla carcassa). Danni
  (`damageLook`): segni sulla carrozzeria ogni `scarEvery` × vita (`Vehicle.scars`, `_scarSprite` mascherato sullo
  scafo), pezzi `debris_panel` sotto le soglie `piecesAt` (`_burn`), fiamme su `engine` (punti locali) sotto
  `fireBelow` e sulla carcassa per `wreckFireTime` s (`Vehicle.flames()`, luce in `Game._addLights`).
- Suoni: `placeholder` può essere una lista di strati (ognuno con `volume` relativo).
- `input.endFrame()` va chiamato a fine di ogni tick di update (azzera i `wasPressed`).
- Tasti di debug F4..F9 (arma, vita, granate, squadra, punti di carriera) attivi solo con `?debug=1` nell'URL o
  `game.json -> debug: true` (`game.debugTools`, passato da main.js); F3 (overlay) funziona sempre.
- Su touch in portrait il gioco è in pausa e compare l'overlay "ruota il dispositivo" (CSS + `Game.paused`).
- Si avvia dal pulsante "Inizia" (evento `click`, dopo il rilascio: non spara); i pulsanti sopra al gioco
  (pausa, fine partita) fermano il `pointerdown` per non sparare/aprire stick. Fullscreen + lock landscape solo su
  touch (primo tocco nel menu e "Inizia"). `window.BAF2D_MENU` = istanza del Menu.
- `window.BAF2D` espone l'istanza di `Game` per il debug da console.
- Commenti nel codice in italiano; messaggi di console per sviluppatori in inglese.

## Stato attuale

- Fatto: base rendering, movimento, collisioni, camera, controlli desktop/mobile, proiettili con gittata
  (mirino su desktop, bordo schermo su touch) e impatti (buchi con fade, fumo, scintille, schegge),
  placeholder grafici e sonori, localizzazione en/it, catalogo armi (pistola, fucile, pompa) con cambio arma,
  caricatore e ricarica (R / pulsante touch), bossoli espulsi e caricatori che cadono in ricarica, vampata di volata con fumo, danno per arma, vita del giocatore, HUD (vita, granate, arma, munizioni), granate (rimbalzi, esplosione con bruciatura, fumo, schegge, detriti, scossa, danno),
  modalità Capture The Flag (squadre blu/rossa con segni sui soldati, bandiere catturabili, ticket con calo per
  morti e bandiere, rientro alla bandiera più vicina o alla base, cadaveri che svaniscono dopo qualche secondo, vittoria/sconfitta e nuova partita),
  squadra avversaria IA (cattura bandiere, coperture, fuoco di copertura, aggiramento coordinato, ricarica, granate e fuga dalle granate),
  menu desktop/mobile (nuova partita con mappa/squadra/numero di bot, opzioni lingua/volume/tasti, pausa,
  rivincita), seconda mappa "Crocevia" (5 bandiere, simmetrica), terza mappa "Villaggio nel deserto" (97x65,
  tileset deserto procedurale, palme/cespugli, vento con sabbia che si muove, acqua, muretti, case in rovina,
  strade larghe per i futuri mezzi), quarta mappa "Campagna" (erba, trincee a zig-zag con sacchi di sabbia,
  siepi, frutteto, casale in mattoni al centro, stagno, crateri, alberi con chioma sopra i soldati; stili
  procedurali grass/mud/sandbags/hedge/planks/field/fence e sprite "tree"), punteggi con classifica di fine partita
  (nomi fittizi per i bot), 18 gradi con insegne a pixel, promozioni in partita e carriera salvata in localStorage.
- Fatto anche: raccolta di armi (scambio con E, anche i bot) e granate da terra, punti fissi con respawn sulle mappe.
- Fatto anche: editor di mappe (`editor.html`) con salvataggio/caricamento JSON, controllo e prova nel gioco.
- Fatto anche: atmosfera (correzione di colore per mappa, vignettatura, grana opzionale, nuvole, pioggia con
  pozzanghere, nebbia, ciclo dal giorno alla notte, meteo scelto dal menu).
- Fatto anche: menu rifinito (anteprime come in partita, caricamento e briefing stilizzati, transizioni,
  illustrazione della battaglia a fine partita).
- Fatto anche: addestramento guidato (13 esercizi sul campo d'addestramento, sergente istruttore, medaglia finale).
- Fatto anche: munizioni contate per tutte le armi dei soldati (scorta, raccolta da armi uguali a terra,
  rifornimento alle bandiere possedute e alla base, bot che vanno a rifornirsi).
- Fatto anche: classi Assalto, Genio, Supporto, Ricognitore e Medico, con scelta prima della partita e al rientro.
- Non ancora presenti: asset grafici reali. (La mappa procedurale è stata scartata: niente card nel menu.)
- Controlli touch (stick + pulsante ricarica) verificati dall'utente su un dispositivo reale (2026-11-02).
