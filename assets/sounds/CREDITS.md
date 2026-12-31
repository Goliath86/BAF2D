# Sound credits

Real sound effects used by BAF2D. Every file in this folder must have a row in the table below (a test checks it).
Only **CC0 / public domain** sounds go here: they are committed to the repository and shipped with the game
(itch.io zip and Windows build). Sounds with other licences do not belong in this folder.

## How to add a sound

1. Prepare the file: **MP3** (or OGG), mono, 44.1 kHz, silence trimmed at the start and end, levels matched to
   the other sounds. Short effects should be a few KB; engine and rain loops must loop without a click.
2. Name it after the sound in `config/assets.json -> sounds`, with a number for variants:
   `shoot_rifle_1.mp3`, `shoot_rifle_2.mp3`, ...
3. Point the sound to it in `config/assets.json` (keep the `placeholder`: it is the fallback if the file can't
   be loaded):
   ```json
   "shoot_rifle": {
     "src": ["assets/sounds/shoot_rifle_1.mp3", "assets/sounds/shoot_rifle_2.mp3"],
     "volume": 0.25, "pitchJitter": 0.05, "maxVoices": 6,
     "placeholder": { "...": "..." }
   }
   ```
   - `src`: one file or a list of variants (one picked at random each time, never the same twice in a row).
     A variant can also be `{ "file": "assets/sounds/shoot_rifle_2.mp3", "volume": 1.8 }` to make a file
     that was recorded quieter (or louder) match the others: its volume multiplies the sound's `volume`.
   - `pitchJitter`: random pitch change (0.05 = ±5%), so the same shot repeated doesn't sound fake.
   - `maxVoices`: how many copies of the sound can play at once (default 6).
4. Add a row to the table below and run `node --test tests/static.test.mjs`.

## Files

| File | Source (URL) | Author | Licence |
|------|--------------|--------|---------|
| shoot_rifle_1.mp3 | TODO | TODO | CC0 |
| shoot_rifle_2.mp3 | TODO | TODO | CC0 |
| shoot_shotgun_1.mp3 | TODO | TODO | CC0 |
| shoot_launcher_1.mp3 | TODO | TODO | CC0 |
| explosion_grenade_1.mp3 | TODO | TODO | CC0 |
| reload_rifle_1.mp3 | TODO | TODO | CC0 |
| reload_shotgun_1.mp3 | TODO | TODO | CC0 |
| shoot_tank_mg_1.mp3 | TODO | TODO | CC0 |
| shoot_helicopter_mg_1.mp3 | TODO | TODO | CC0 |
| shoot_pistol_1.mp3 | TODO | TODO | CC0 |
| shoot_mg_1.mp3 | TODO | TODO | CC0 |
| shoot_rocket_1.mp3 | TODO | TODO | CC0 |
| dry_fire_1.mp3 | TODO | TODO | CC0 |
| reload_pistol_1.mp3 | TODO | TODO | CC0 |
| reload_launcher_1.mp3 | TODO | TODO | CC0 |
| reload_mg_1.mp3 | TODO | TODO | CC0 |
| reload_pods_1.mp3 | TODO | TODO | CC0 |
| casing_brass_1.mp3 | TODO | TODO | CC0 |
| casing_brass_2.mp3 | TODO | TODO | CC0 |
| casing_brass_3.mp3 | TODO | TODO | CC0 |
| casing_shell_1.mp3 | TODO | TODO | CC0 |
| mag_drop_1.mp3 | TODO | TODO | CC0 |
| grenade_throw_1.mp3 | TODO | TODO | CC0 |
| grenade_bounce_1.mp3 | TODO | TODO | CC0 |
| hit_ground_1.mp3 | TODO | TODO | CC0 |
| hit_ground_2.mp3 | TODO | TODO | CC0 |
| hit_metal_1.mp3 | TODO | TODO | CC0 |
| hit_wall_1.mp3 | TODO | TODO | CC0 |
| hit_wood_1.mp3 | TODO | TODO | CC0 |
| hit_flesh_1.mp3 | TODO | TODO | CC0 |
| engine_jeep_1.mp3 | TODO | TODO | CC0 |
| engine_tank_1.mp3 | To confirm | To confirm | To confirm |
| engine_heli_1.mp3 | To confirm | To confirm | To confirm |
| player_death_1.mp3 | To confirm | To confirm | To confirm |
| hit_marker_1.mp3 | To confirm | To confirm | To confirm |
| flag_captured_1.mp3 | To confirm | To confirm | To confirm |
| flag_lost_1.mp3 | To confirm | To confirm | To confirm |
| flag_lost_2.mp3 | To confirm | To confirm | To confirm |
| hit_armor_1.mp3 | To confirm | To confirm | To confirm |
| break_wood_1.mp3 | To confirm | To confirm | To confirm |
| hit_kill_1.mp3 | To confirm | To confirm | To confirm |
| score_kill_1.mp3 | To confirm | To confirm | To confirm |
| squad_order_1.mp3 | To confirm | To confirm | To confirm |
| squad_attack_1.mp3 | To confirm | To confirm | To confirm |
| squad_defend_1.mp3 | To confirm | To confirm | To confirm |
| squad_auto_1.mp3 | To confirm | To confirm | To confirm |
| vehicle_explosion_1.mp3 | TODO | TODO | CC0 |
