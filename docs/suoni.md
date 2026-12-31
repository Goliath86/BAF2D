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

Il legno che si spezza (`break_wood`) usa `assets/sounds/break_wood_1.mp3`.

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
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
Il riscontro dei colpi sulla corazza (`hit_armor`) usa `assets/sounds/hit_armor_1.mp3`.
La conferma dell'uccisione (`hit_kill`) usa `assets/sounds/hit_kill_1.mp3`.
L'assegnazione dei punti per un'uccisione (`score_kill`) usa `assets/sounds/score_kill_1.mp3`.
La conquista di una bandiera (`flag_captured`) usa `assets/sounds/flag_captured_1.mp3`.
La perdita di una bandiera (`flag_lost`) ha due varianti, `flag_lost_1.mp3` e `flag_lost_2.mp3`.
Gli ordini di squadra hanno conferme distinte. `config/game.json -> squad.orderSounds` associa
ogni ordine a una voce di `config/assets.json -> sounds`. Per usare un MP3, aggiungi il file
in `assets/sounds/`, impostane il percorso in `src` nella voce indicata e registra i crediti.

| Ordine | Voce audio | File |
|---|---|---|
| Attaccate | `squad_attack` | `squad_attack_1.mp3` |
| Difendete | `squad_defend` | `squad_defend_1.mp3` |
| Seguitemi | `squad_order` | `squad_order_1.mp3` |
| Iniziativa libera | `squad_auto` | `squad_auto_1.mp3` |

Il Genio usa due suoni generati da Web Audio. Il bip breve (`launcher_search`) accelera durante
l'acquisizione e il tono prolungato (`launcher_lock`) conferma l'aggancio.

| Suono | Cosa è | Note | Pr. |
|-------|--------|------|-----|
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
