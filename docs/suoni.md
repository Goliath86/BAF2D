# Suoni da aggiungere

Elenco dei suoni di `config/assets.json -> sounds` che oggi non hanno un file (`"src": null`) e usano solo il
suono sintetizzato di riserva. Per aggiungerne uno: file in `assets/sounds/<suono>_<n>.mp3` (MP3, 44,1 kHz,
mono consigliato, silenzio tagliato), `src` in `assets.json`, riga in `assets/sounds/CREDITS.md` (solo CC0 /
pubblico dominio). Vedi le istruzioni in testa a `CREDITS.md`.

Aggiornato al 2026-11-22.

## Già con un file

`shoot_rifle` (2 varianti), `shoot_pistol`, `shoot_shotgun`, `shoot_mg`, `shoot_rocket`, `shoot_launcher`, `shoot_tank_mg`, `shoot_helicopter_mg`, `dry_fire`, `reload_pistol`, `reload_launcher`,
`reload_rifle`, `reload_shotgun`, `reload_mg`, `reload_pods`, `casing_brass` (3 varianti), `casing_shell`, `mag_drop`, `grenade_throw`, `grenade_bounce`, `hit_ground` (2 varianti), `hit_metal`, `hit_wall`, `hit_wood`, `hit_flesh`, `engine_jeep`, `explosion_grenade` (granate e razzi), `vehicle_explosion`. Musica: `menu` (`assets/music/menu_intro.mp3`).

## Mancanti

Priorità: **A** = si sente di continuo, **B** = frequente, **C** = raro o di contorno.

### Distruzione della mappa

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
| `break_wood` | legno che si rompe (staccionate, assi) | | B |
| `break_masonry` | muro che crolla (anche pietra e macerie) | | B |
| `break_foliage` | siepe/cespuglio distrutto (anche paglia) | fruscio di rami | C |
| `break_sandbag` | sacchi di sabbia sventrati | | C |

### Mezzi (suoni continui: devono ripetersi senza clic)

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
| `vehicle_enter` | salita a bordo | portiera/botola | C |
| `vehicle_exit` | discesa | | C |

Il motore del carro (`engine_tank`) e il rotore dell'elicottero (`engine_heli`) usano i rispettivi MP3 in loop.

### Soldati

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
| `respawn` | rientro in campo | | C |

L'effetto di morte (`player_death`) usa `assets/sounds/player_death_1.mp3`.

### Interfaccia e riscontri

La conferma del colpo a segno (`hit_marker`) usa `assets/sounds/hit_marker_1.mp3`.
La conquista di una bandiera (`flag_captured`) usa `assets/sounds/flag_captured_1.mp3`.
La perdita di una bandiera (`flag_lost`) usa `assets/sounds/flag_lost_1.mp3`.
La conferma degli ordini di squadra (`squad_order`) usa `assets/sounds/squad_order_1.mp3`.
Il Genio usa due suoni generati da Web Audio. Il bip breve (`launcher_search`) accelera durante
l'acquisizione e il tono prolungato (`launcher_lock`) conferma l'aggancio.

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
| `hit_armor` | colpo su un mezzo corazzato | | C |
| `hit_kill` | uccisione | | B |
| `score_kill` | punti per un'uccisione | | C |
| `flag_neutralized` | bandiera neutralizzata | | C |
| `pickup_weapon` | arma raccolta | | C |
| `pickup_ammo` | munizioni prese (anche dalle casse) | | C |
| `pickup_grenade` | granate raccolte | | C |
| `promotion` | promozione di grado | fanfara corta | C |
| `medal` | medaglia ottenuta | | C |

### Ambiente

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
| `rain` | pioggia (meteo `rain`) | in loop | B |

## Musica

Oggi c'è solo il brano del menu. Brani possibili (vanno aggiunti a `game.json -> music.tracks` e collegati nel
codice): briefing, partita, vittoria, sconfitta, addestramento.

## Suoni che non esistono ancora (servono modifiche al codice)

- passi dei soldati (per terreno: sabbia, erba, pietra, legno, acqua)
- fischio dei proiettili vicini (con la soppressione)
- vento del deserto, uccelli/grilli della campagna (ambiente per mappa)
- crepitio dei fuochi rimasti dopo le esplosioni
- acqua attraversata (guado)
- clic e conferme del menu
