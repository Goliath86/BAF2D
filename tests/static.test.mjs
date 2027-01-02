// Test statici (solo Node, niente browser): configurazione JSON coerente, lingue complete, livelli validi,
// generatori che riproducono i livelli committati, algoritmo dei vicoli ciechi, import/export dell'editor.
// Uso: node --test tests/        (oppure: node --test tests/static.test.mjs)

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT } from './lib/browser.mjs';
import { checkGrid } from '../js/engine/levelcheck.js';
import { walkGrid } from '../tools/check_level.mjs';
import { EditorMap, objectKey } from '../js/editor/model.js';
import { asarBuffer, unasarBuffer, unzipBuffer, zipBuffer } from '../tools/ziplib.mjs';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
const lookup = (obj, key) => key.split('.').reduce((n, k) => (n && typeof n === 'object' ? n[k] : undefined), obj);

const game = json('config/game.json');
const assets = json('config/assets.json');
const weaponsCfg = json('config/weapons.json');
const effects = json('config/effects.json');
const vehiclesCfg = json('config/vehicles.json');
const langs = Object.fromEntries((game.i18n.available || ['en']).map((l) => [l, json(`config/lang/${l}.json`)]));
const en = langs[game.i18n.default || 'en'];

/** Tutti i file sotto dir (relativi a ROOT) con una delle estensioni. */
function files(dir, exts) {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (exts.some((x) => e.name.endsWith(x))) out.push(p);
    }
  };
  walk(dir);
  return out;
}

/** Chiavi "a.b.c" delle foglie di un oggetto lingua, con il tipo (string/array). */
function leaves(obj, prefix = '', out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) out.set(key, 'array');
    else if (v && typeof v === 'object') leaves(v, key, out);
    else out.set(key, typeof v);
  }
  return out;
}

const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

describe('configurazione', () => {
  test('tutti i JSON di config/ si leggono', () => {
    for (const f of files('config', ['.json'])) {
      assert.doesNotThrow(() => JSON.parse(read(f)), `${f} non è JSON valido`);
    }
    JSON.parse(read('manifest.webmanifest'));
  });

  test('sprite: "extends" punta a sprite esistenti', () => {
    for (const [id, s] of Object.entries(assets.sprites)) {
      if (s.extends) assert.ok(assets.sprites[s.extends], `sprite ${id}: extends "${s.extends}" non esiste`);
    }
  });

  test('armi: sprite, suoni, effetti, razzi e nomi esistono', () => {
    const d = weaponsCfg.defaults;
    for (const [id, own] of Object.entries(weaponsCfg.weapons)) {
      const w = { ...d, ...own };
      for (const k of ['bodySprite', 'pickupSprite', 'bulletSprite']) {
        if (w[k]) assert.ok(assets.sprites[w[k]], `${id}.${k} = "${w[k]}" non è in assets.json -> sprites`);
      }
      for (const k of ['sound', 'reloadSound', 'emptySound']) {
        if (w[k]) assert.ok(assets.sounds[w[k]], `${id}.${k} = "${w[k]}" non è in assets.json -> sounds`);
      }
      if (w.muzzleFlash) assert.ok(effects.muzzles[w.muzzleFlash], `${id}.muzzleFlash "${w.muzzleFlash}"`);
      if (w.casing) assert.ok(effects.casings[w.casing], `${id}.casing "${w.casing}"`);
      if (w.reloadDrop) assert.ok(effects.casings[w.reloadDrop], `${id}.reloadDrop "${w.reloadDrop}"`);
      if (w.rocket) assert.ok(weaponsCfg.rockets[w.rocket], `${id}.rocket "${w.rocket}"`);
      if (w.loadout) assert.ok(w.portrait, `${id}: arma "loadout" senza "portrait"`);
      if (w.reserve !== undefined) assert.ok(Number.isInteger(w.reserve) && w.reserve >= 0, `${id}.reserve`);
      assert.equal(typeof lookup(en, w.name), 'string', `${id}: nome "${w.name}" mancante nella lingua`);
    }
    for (const [id, own] of Object.entries(weaponsCfg.rockets)) {
      const r = { ...weaponsCfg.rocketDefaults, ...own };
      if (r.explosion) assert.ok(effects.explosions[r.explosion], `razzo ${id}: explosion "${r.explosion}"`);
      if (r.trail) assert.ok(effects.trails[r.trail], `razzo ${id}: trail "${r.trail}"`);
      if (r.sprite) assert.ok(assets.sprites[r.sprite], `razzo ${id}: sprite "${r.sprite}"`);
    }
    for (const [id, own] of Object.entries(weaponsCfg.grenades)) {
      const g = { ...weaponsCfg.grenadeDefaults, ...own };
      if (g.explosion) assert.ok(effects.explosions[g.explosion], `granata ${id}: explosion "${g.explosion}"`);
      if (g.sprite) assert.ok(assets.sprites[g.sprite], `granata ${id}: sprite "${g.sprite}"`);
    }
  });

  test('mezzi: sprite, suoni e armi esistono', () => {
    for (const [id, own] of Object.entries(vehiclesCfg.vehicles)) {
      const v = { ...vehiclesCfg.defaults, ...own };
      for (const k of ['sprite', 'turretSprite']) if (v[k]) assert.ok(assets.sprites[v[k]], `${id}.${k} "${v[k]}"`);
      if (v.engineSound) assert.ok(assets.sounds[v.engineSound], `${id}.engineSound "${v.engineSound}"`);
      for (const w of v.weapons || []) assert.ok(weaponsCfg.weapons[w] && (v.fixed || weaponsCfg.weapons[w].vehicleOnly), `${id}: arma "${w}" non è "vehicleOnly"`);
      for (const [w, s] of Object.entries(v.weaponSounds || {})) {
        assert.ok((v.weapons || []).includes(w), `${id}.weaponSounds: arma "${w}" non è tra le armi del mezzo`);
        assert.ok(assets.sounds[s], `${id}.weaponSounds.${w}: suono "${s}"`);
      }
      assert.equal(typeof lookup(en, v.name), 'string', `${id}: nome "${v.name}" mancante nella lingua`);
    }
  });

  test('oggetti a terra, bot e munizioni puntano a cose esistenti', () => {
    const p = game.pickups;
    for (const [type, def] of Object.entries(p.types)) {
      if (def.weapon) assert.ok(weaponsCfg.weapons[def.weapon], `pickups.types.${type}: arma "${def.weapon}"`);
      else assert.ok(def.ammo > 0 || def.grenades > 0, `pickups.types.${type}: né arma né munizioni né granate`);
    }
    for (const k of ['grenadeSprite', 'ammoSprite']) if (p[k]) assert.ok(assets.sprites[p[k]], `pickups.${k}`);
    for (const k of ['weaponSound', 'grenadeSound']) if (p[k]) assert.ok(assets.sounds[p[k]], `pickups.${k}`);
    if (game.ammo?.sound) assert.ok(assets.sounds[game.ammo.sound], 'ammo.sound');
    for (const id of game.bots.weapons) {
      for (const w of id.split('+')) assert.ok(weaponsCfg.weapons[w], `bots.weapons: "${w}"`);
    }
    assert.ok(weaponsCfg.weapons[game.player.weapon], 'player.weapon');
  });

  test('fusione dei terreni: i terreni nominati da tile e fasce di confine esistono', () => {
    for (const [ts, def] of Object.entries(assets.tilesets)) {
      const terrains = def.terrains || {};
      for (const t of def.tiles) {
        if (t.terrain) assert.ok(terrains[t.terrain], `tileset ${ts}, tile ${t.name}: terrain "${t.terrain}" non è in "terrains"`);
        if (t.terrain) assert.ok(!t.solid || t.shootThrough, `tileset ${ts}, tile ${t.name}: un muro non deve fondersi (bordo diverso dalla collisione)`);
      }
      for (const [name, tr] of Object.entries(terrains)) {
        assert.ok(def.tiles.some((t) => t.terrain === name), `tileset ${ts}: terreno "${name}" senza tile`);
        for (const [other, rim] of Object.entries(tr.rim || {})) {
          assert.ok(other === '*' || terrains[other], `tileset ${ts}: ${name}.rim.${other} non è un terreno`);
          assert.ok(Array.isArray(rim.colors) && rim.colors.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `tileset ${ts}: ${name}.rim.${other}.colors (#rrggbb)`);
        }
      }
    }
  });

  test('dettagli a terra e decorazioni automatiche: disegni, tile, terreni e tipi esistono', () => {
    const paints = ['stain', 'crack', 'manhole', 'grate', 'cable', 'marking', 'tracks', 'footprints', 'bits', 'tuft'];
    for (const [ts, def] of Object.entries(assets.tilesets)) {
      const names = new Set(def.tiles.map((t) => t.name));
      const terrains = def.terrains || {};
      const refs = (list, where) => {
        for (const s of [].concat(list || [])) {
          if (s.startsWith('terrain:')) assert.ok(terrains[s.slice(8)], `tileset ${ts}, ${where}: terreno "${s}"`);
          else assert.ok(names.has(s), `tileset ${ts}, ${where}: tile "${s}"`);
        }
      };
      (def.scatter || []).forEach((r, i) => {
        assert.ok(paints.includes(r.paint), `tileset ${ts}, scatter[${i}]: disegno "${r.paint}"`);
        for (const k of ['on', 'near', 'far']) refs(r[k], `scatter[${i}].${k}`);
      });
      (def.autoProps || []).forEach((r, i) => {
        const type = game.props.types[r.type];
        assert.ok(type, `tileset ${ts}, autoProps[${i}]: tipo "${r.type}" non è in game.json -> props.types`);
        assert.ok(assets.sprites[type.sprite], `props.types.${r.type}: sprite "${type.sprite}"`);
        for (const k of ['on', 'near', 'far']) refs(r[k], `autoProps[${i}].${k}`);
      });
    }
  });

  test('atmosfera: correzioni di colore, meteo del menu, cicli del giorno, suoni del meteo', () => {
    const atm = game.atmosphere;
    const ops = (list, where) => list.forEach((o, i) => {
      assert.ok(['fill', 'self'].includes(o.op), `${where}[${i}]: op "${o.op}"`);
      if (o.op === 'fill') assert.match(o.color, /^#[0-9a-f]{6}$/i, `${where}[${i}]: colore`);
    });
    for (const [id, list] of Object.entries(atm.grades)) {
      assert.ok(assets.tilesets[id], `atmosphere.grades.${id}: non è un tileset (o usare level.grade)`);
      ops(list, `atmosphere.grades.${id}`);
    }
    for (const [id, w] of Object.entries(effects.weather)) {
      if (w.grade) ops(w.grade, `weather.${id}.grade`);
      if (w.sound) assert.ok(assets.sounds[w.sound.name]?.loop, `weather.${id}.sound: "${w.sound.name}" senza loop in assets.json`);
      if (w.rain) assert.ok(w.wind, `weather.${id}: la pioggia vuole un vento`);
    }
    for (const id of game.menu.weathers) {
      assert.ok(id === 'level' || id === 'clear' || effects.weather[id], `menu.weathers: "${id}" non è in effects.json -> weather`);
      assert.ok(lookup(en, `newGame.weathers.${id}`), `lingua: newGame.weathers.${id}`);
    }
    for (const [id, c] of Object.entries(game.lights.cycles)) {
      for (const s of c.steps) assert.ok(s in game.lights.times, `lights.cycles.${id}: ora "${s}" non è in lights.times`);
      assert.ok(lookup(en, `newGame.times.${id}`), `lingua: newGame.times.${id}`);
    }
    for (const id of Object.keys(effects.weather)) assert.ok(lookup(en, `editor.weather.${id}`), `lingua: editor.weather.${id}`);
  });

  test('difficoltà: livelli completi, default esistente, testi nelle lingue', () => {
    const dc = game.bots.difficulty;
    assert.ok(dc.levels[dc.default], `bots.difficulty.default "${dc.default}" non è in levels`);
    for (const [id, d] of Object.entries(dc.levels)) {
      for (const k of ['reaction', 'aimError', 'lead', 'burstPause', 'damage']) {
        assert.ok(typeof d[k] === 'number' && d[k] >= 0, `bots.difficulty.levels.${id}.${k}`);
      }
      assert.ok(Array.isArray(d.screenReaction) && d.screenReaction[0] <= d.screenReaction[1], `bots.difficulty.levels.${id}.screenReaction`);
      assert.ok(lookup(en, `newGame.difficulties.${id}`), `lingua: newGame.difficulties.${id}`);
    }
  });

  test('addestramento: esercizi validi, punti e sagome nel livello, testi, medaglia', () => {
    const tr = json(game.training);
    const level = json(tr.level);
    const tileset = assets.tilesets[level.tileset];
    const tileNames = new Set(tileset.tiles.flatMap((t) => [t.name, t.id]));
    const points = new Set();
    const groups = new Set();
    for (const [ch, e] of Object.entries(level.legend)) {
      const obj = e && typeof e === 'object' && !Array.isArray(e) ? e : { tile: e };
      for (const t of Array.isArray(obj.tile) ? obj.tile : [obj.tile]) assert.ok(tileNames.has(t), `legend "${ch}": tile "${t}"`);
      if (obj.pickup) assert.ok(game.pickups.types[obj.pickup], `legend "${ch}": pickup "${obj.pickup}"`);
      if (obj.vehicle) assert.ok(vehiclesCfg.vehicles[obj.vehicle], `legend "${ch}": vehicle "${obj.vehicle}"`);
      if (!level.map.some((r) => r.includes(ch))) continue;
      if (obj.waypoint) points.add(obj.waypoint);
      if (obj.target) groups.add(obj.target);
    }
    for (const t of Object.keys(game.teams)) assert.ok(level.map.some((r, y) => [...r].some((c) => level.legend[c]?.spawn === t)), `spawn "${t}"`);
    const types = ['reach', 'targets', 'reload', 'pickup', 'switch', 'flag', 'board', 'exit'];
    const ids = new Set();
    for (const s of tr.steps) {
      assert.ok(!ids.has(s.id), `esercizio "${s.id}" ripetuto`);
      ids.add(s.id);
      assert.ok(types.includes(s.type), `esercizio "${s.id}": tipo "${s.type}"`);
      if (s.point) assert.ok(points.has(s.point), `esercizio "${s.id}": waypoint "${s.point}" non è nel livello`);
      if (s.type === 'reach') assert.ok(s.point, `esercizio "${s.id}": manca "point"`);
      if (s.type === 'targets') {
        assert.ok(groups.has(s.group), `esercizio "${s.id}": nessuna sagoma del gruppo "${s.group}"`);
        assert.ok(tr.targets[tr.groups[s.group]?.kind || 'man'], `gruppo "${s.group}": tipo di sagoma`);
      }
      if (s.weapon) assert.ok(weaponsCfg.weapons[s.weapon], `esercizio "${s.id}": arma "${s.weapon}"`);
      if (s.type === 'flag') assert.ok(level.map.some((r) => [...r].some((c) => level.legend[c]?.flag === s.flag)), `bandiera "${s.flag}"`);
      for (const [lang, L] of Object.entries(langs)) {
        assert.equal(typeof lookup(L, `training.steps.${s.id}.title`), 'string', `${lang}: training.steps.${s.id}.title`);
        assert.equal(typeof lookup(L, `training.steps.${s.id}.text`), 'string', `${lang}: training.steps.${s.id}.text`);
      }
    }
    for (const snd of Object.values(tr.sounds || {})) assert.ok(assets.sounds[snd], `training.sounds: "${snd}"`);
    const medals = json('config/medals.json');
    assert.ok(medals.list.some((m) => m.id === tr.medal && m.trigger?.training), `medaglia "${tr.medal}" con trigger { training: true }`);
    const walk = walkGrid(level, assets);
    const res = checkGrid(walk);
    assert.equal(res.unreachable, 0, 'celle percorribili irraggiungibili');
    assert.deepEqual(res.deadEnds.length, 0, 'vicoli ciechi');
  });

  /** Ogni file audio di "dir" ha la sua riga in dir/CREDITS.md (fonte, autore, CC0) e viceversa. */
  const checkCredits = (dir) => {
    const rows = read(`${dir}/CREDITS.md`).split('\n').filter((l) => /^\|\s*[^|\s-][^|]*\.(mp3|ogg|wav|m4a)\s*\|/i.test(l));
    const credited = new Map(rows.map((l) => {
      const cells = l.split('|').map((c) => c.trim());
      return [cells[1], cells];
    }));
    const filesHere = fs.readdirSync(path.join(ROOT, dir)).filter((f) => /\.(mp3|ogg|wav|m4a)$/i.test(f));
    for (const f of filesHere) {
      const row = credited.get(f);
      assert.ok(row, `${dir}/${f}: manca la riga nei crediti (${dir}/CREDITS.md)`);
      assert.match(row[4] || '', /cc0|public domain/i, `${dir}/${f}: licenza "${row[4]}" (solo CC0 / pubblico dominio)`);
      assert.ok(row[2] && row[3], `${dir}/${f}: fonte e autore nei crediti`);
    }
    for (const f of credited.keys()) assert.ok(filesHere.includes(f), `crediti: "${f}" non è in ${dir}/`);
  };

  test('musica: brani in assets/music/ con i crediti, menu configurato', () => {
    const m = game.music;
    assert.ok(m?.tracks?.menu, 'game.json -> music.tracks.menu');
    for (const [id, t] of Object.entries(m.tracks)) {
      if (t.volume !== undefined) assert.ok(t.volume > 0 && t.volume <= 2, `music.tracks.${id}.volume`);
      if (!t.src) continue;
      assert.match(t.src, /^assets\/music\/[\w.-]+\.(mp3|ogg|wav|m4a)$/i, `music.tracks.${id}: "${t.src}" deve stare in assets/music/`);
      assert.ok(fs.existsSync(path.join(ROOT, t.src)), `music.tracks.${id}: "${t.src}" non esiste`);
    }
    checkCredits('assets/music');
  });

  test('suoni: i file indicati esistono, sono pubblicabili e hanno i crediti; ogni suono ha un fallback', () => {
    for (const [name, def] of Object.entries(assets.sounds)) {
      assert.ok(def.placeholder || def.loop, `suono "${name}": manca il fallback sintetizzato (placeholder o loop)`);
      if (def.pitchJitter !== undefined) assert.ok(def.pitchJitter >= 0 && def.pitchJitter <= 0.5, `suono "${name}": pitchJitter`);
      if (def.variantMode !== undefined) assert.ok(['random', 'owner'].includes(def.variantMode), `suono "${name}": variantMode "${def.variantMode}"`);
      if (def.maxVoices !== undefined) assert.ok(Number.isInteger(def.maxVoices) && def.maxVoices >= 1, `suono "${name}": maxVoices`);
      if (!def.src) continue;
      for (const v of Array.isArray(def.src) ? def.src : [def.src]) {
        // variante = percorso oppure { file, volume }
        const src = typeof v === 'string' ? v : v?.file;
        if (typeof v === 'object') assert.ok(v.volume === undefined || (v.volume > 0 && v.volume <= 8), `suono "${name}": volume della variante "${src}"`);
        assert.match(src || '', /^assets\/sounds\/[\w.-]+\.(mp3|ogg|wav|m4a)$/i, `suono "${name}": "${src}" deve stare in assets/sounds/ (mp3/ogg/wav/m4a)`);
        assert.ok(fs.existsSync(path.join(ROOT, src)), `suono "${name}": "${src}" non esiste`);
      }
    }
    checkCredits('assets/sounds');
  });

  test('effetti: i tipi di impatto dei tile esistono', () => {
    for (const [ts, def] of Object.entries(assets.tilesets)) {
      for (const t of def.tiles) {
        if (t.impact) assert.ok(effects.impacts[t.impact], `tileset ${ts}, tile ${t.name}: impact "${t.impact}"`);
        if (t.material) assert.ok(game.destruction.materials[t.material], `tileset ${ts}, tile ${t.name}: material "${t.material}"`);
      }
    }
  });
});

describe('lingue', () => {
  test('tutti i file lingua hanno le stesse chiavi (e gli stessi segnaposto)', () => {
    const ref = leaves(en);
    for (const [lang, dict] of Object.entries(langs)) {
      const keys = leaves(dict);
      const missing = [...ref.keys()].filter((k) => !keys.has(k));
      const extra = [...keys.keys()].filter((k) => !ref.has(k));
      assert.deepEqual(missing, [], `${lang}: chiavi mancanti`);
      assert.deepEqual(extra, [], `${lang}: chiavi in più rispetto a ${game.i18n.default}`);
      const wrongType = [...ref].filter(([k, t]) => keys.get(k) !== t).map(([k]) => k);
      assert.deepEqual(wrongType, [], `${lang}: tipo diverso (testo/lista)`);
      const wrongParams = [...ref]
        .filter(([k, t]) => t === 'string' && placeholders(lookup(en, k)) !== placeholders(lookup(dict, k)))
        .map(([k]) => `${k}: {${placeholders(lookup(en, k))}} != {${placeholders(lookup(dict, k))}}`);
      assert.deepEqual(wrongParams, [], `${lang}: segnaposto diversi`);
    }
  });

  test('le chiavi usate nel codice e nell\'HTML esistono', () => {
    const used = new Map(); // chiave -> file
    for (const f of [...files('js', ['.js']), 'index.html', 'editor.html']) {
      // senza commenti (gli esempi nei commenti non sono chiavi vere)
      const src = read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
      for (const m of src.matchAll(/\b(?:t|list|has)\(\s*'([a-zA-Z][\w]*(?:\.[\w]+)+)'/g)) used.set(m[1], f);
      for (const m of src.matchAll(/data-i18n(?:-title)?="([\w.]+)"/g)) used.set(m[1], f);
    }
    assert.ok(used.size > 50, `troppe poche chiavi trovate (${used.size}): espressione regolare da rivedere`);
    const missing = [...used].filter(([k]) => lookup(en, k) === undefined).map(([k, f]) => `${k} (${f})`);
    assert.deepEqual(missing, [], 'chiavi senza testo');
  });

  test('livelli, squadre e medaglie hanno i loro testi', () => {
    for (const l of game.levels) {
      for (const f of ['name', 'description', 'story']) assert.equal(typeof lookup(en, `levels.${l.id}.${f}`), 'string', `levels.${l.id}.${f}`);
    }
    assert.equal(typeof lookup(en, 'training.story'), 'string', 'training.story');
    for (const t of Object.keys(game.teams)) assert.equal(typeof lookup(en, `teams.${t}`), 'string', `teams.${t}`);
    const medals = json('config/medals.json');
    for (const m of medals.list) assert.equal(typeof lookup(en, `medals.${m.id}.name`), 'string', `medals.${m.id}.name`);
  });
});

describe('livelli', () => {
  const props = game.props?.types || {};
  for (const entry of game.levels) {
    test(`${entry.id}: legend, oggetti, simmetria e percorribilità`, () => {
      const level = json(entry.file);
      const tileset = assets.tilesets[level.tileset];
      assert.ok(tileset, `tileset "${level.tileset}"`);
      const tileNames = new Set(tileset.tiles.flatMap((t) => [t.name, t.id]));
      const tiles = (ref) => (Array.isArray(ref) ? ref : [ref]);
      for (const t of tiles(level.fill)) assert.ok(tileNames.has(t), `fill "${t}"`);
      if (level.weather) assert.ok(effects.weather[level.weather], `weather "${level.weather}"`);
      const spawns = new Set();
      const flagIds = new Set();
      for (const [ch, e] of Object.entries(level.legend)) {
        const obj = e && typeof e === 'object' && !Array.isArray(e) ? e : { tile: e };
        for (const t of tiles(obj.tile)) assert.ok(tileNames.has(t), `legend "${ch}": tile "${t}" non è nel tileset`);
        if (obj.variantWeights) assert.equal(obj.variantWeights.length, tiles(obj.tile).length, `legend "${ch}": variantWeights`);
        if (obj.pickup) assert.ok(game.pickups.types[obj.pickup], `legend "${ch}": pickup "${obj.pickup}"`);
        if (obj.vehicle) assert.ok(vehiclesCfg.vehicles[obj.vehicle], `legend "${ch}": vehicle "${obj.vehicle}"`);
        if (obj.prop) assert.ok(props[obj.prop], `legend "${ch}": prop "${obj.prop}"`);
        if (obj.team) assert.ok(game.teams[obj.team], `legend "${ch}": team "${obj.team}"`);
        if (obj.spawn) spawns.add(obj.spawn);
        if (obj.flag) flagIds.add(obj.flag);
      }
      for (const t of Object.keys(game.teams)) assert.ok(spawns.has(t), `nessuno spawn per "${t}"`);
      assert.ok(flagIds.size > 0, 'nessuna bandiera');
      for (const id of Object.keys(level.flags || {})) assert.ok(flagIds.has(id), `flags.${id} senza cella nella mappa`);

      const W = level.map[0].length;
      const H = level.map.length;
      level.map.forEach((r, y) => assert.equal(r.length, W, `riga ${y} lunga ${r.length} invece di ${W}`));
      const unknown = new Set([...level.map.join('')].filter((c) => !(c in level.legend)));
      assert.deepEqual([...unknown], [], 'caratteri della mappa senza voce nella legend');

      const walk = walkGrid(level, assets);
      const asym = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (walk[y][x] !== walk[H - 1 - y][W - 1 - x]) asym.push(`${x},${y}`);
      // `asymmetric: true` nel livello = mappa volutamente non simmetrica (es. il delta), bilanciata a mano
      if (!level.asymmetric) assert.deepEqual(asym.slice(0, 5), [], 'mappa non simmetrica (rotazione di 180°)');
      const res = checkGrid(walk);
      assert.equal(res.unreachable, 0, 'celle percorribili irraggiungibili');
      assert.deepEqual(res.deadEnds.map((d) => `${d.x},${d.y} (largo ${d.scale}, profondo ${d.depth})`), [], 'vicoli ciechi');
    });
  }

  test('i generatori riproducono esattamente i livelli committati', () => {
    // copia temporanea di tools/, config/ e levelcheck.js: i generatori scrivono lì, non nel repo
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'baf2d-gen-'));
    try {
      fs.cpSync(path.join(ROOT, 'tools'), path.join(tmp, 'tools'), { recursive: true });
      fs.cpSync(path.join(ROOT, 'config'), path.join(tmp, 'config'), { recursive: true });
      fs.mkdirSync(path.join(tmp, 'js', 'engine'), { recursive: true });
      fs.copyFileSync(path.join(ROOT, 'js/engine/levelcheck.js'), path.join(tmp, 'js/engine/levelcheck.js'));
      const gens = fs.readdirSync(path.join(ROOT, 'tools')).filter((f) => /^gen_.*\.mjs$/.test(f));
      assert.ok(gens.length >= 4, 'generatori non trovati');
      for (const g of gens) {
        const src = read(`tools/${g}`);
        const out = src.match(/config\/levels\/([\w-]+\.json)/)?.[1];
        assert.ok(out, `${g}: file di uscita non trovato`);
        execFileSync(process.execPath, [path.join('tools', g)], { cwd: tmp, stdio: 'pipe' });
        const want = read(`config/levels/${out}`).replace(/\r\n/g, '\n');
        const got = fs.readFileSync(path.join(tmp, 'config/levels', out), 'utf8').replace(/\r\n/g, '\n');
        assert.ok(got === want, `${g} produce un ${out} diverso da quello nel repo: rigenerare o aggiornare il generatore`);
      }
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('algoritmi', () => {
  const grid = (rows) => rows.map((r) => [...r].map((c) => c !== '#'));

  test('archivi delle build: zip e ASAR (resources.neu) restituiscono gli stessi file', () => {
    const files = [
      { name: 'index.html', data: Buffer.from('<!DOCTYPE html>àèì') },
      { name: 'config/game.json', data: Buffer.from(read('config/game.json')) },
      { name: 'arts/icons/icon-32.png', data: fs.readFileSync(path.join(ROOT, 'arts/icons/icon-32.png')) },
      { name: 'a/b/c.txt', data: Buffer.from('x'.repeat(1000)) },
      { name: 'odd.txt', data: Buffer.from('123') }, // lunghezze non multiple di 4
    ];
    const z = unzipBuffer(zipBuffer(files.map((f) => ({ ...f, mtime: new Date(2026, 10, 15) }))));
    const a = unasarBuffer(asarBuffer(files));
    for (const f of files) {
      assert.ok(z.get(f.name)?.equals(f.data), `zip: ${f.name}`);
      assert.ok(a.get(f.name)?.equals(f.data), `asar: ${f.name}`);
    }
    assert.equal(z.size, files.length);
    assert.equal(a.size, files.length);
  });

  test('build Windows: configurazione di Neutralino (porta fissa = progressi salvati tra un avvio e l\'altro)', () => {
    const neu = json('tools/neutralino.json');
    assert.match(neu.neutralinoVersion, /^\d+\.\d+\.\d+$/);
    assert.ok(neu.config.port > 1024, 'porta fissa: con la porta casuale localStorage cambia a ogni avvio');
    assert.equal(neu.config.documentRoot, '/resources/');
    assert.equal(neu.config.enableServer, true);
    assert.ok(neu.config.modes.window.title);
    assert.ok(fs.existsSync(path.join(ROOT, neu.config.modes.window.icon.replace(/^\/resources\//, ''))), 'icona della finestra');
  });

  test('checkGrid: stanza aperta da due lati = nessun vicolo cieco', () => {
    const res = checkGrid(grid([
      '##############',
      '#............#',
      '#............#',
      '#....####....#',
      '#....#..#....#',
      '#.......#....#',
      '#....#..#....#',
      '#....##.#....#',
      '#............#',
      '##############',
    ]));
    assert.equal(res.unreachable, 0);
    assert.equal(res.deadEnds.length, 0);
  });

  test('checkGrid: corridoio chiuso profondo = vicolo cieco; zona isolata = irraggiungibile', () => {
    const res = checkGrid(grid([
      '##############',
      '#............#',
      '#............#',
      '#............#',
      '######.#######',
      '######.#######',
      '######.#######',
      '######.#######',
      '######.###..##',
      '##############',
    ]));
    assert.ok(res.deadEnds.length > 0, 'il corridoio senza uscita deve essere un vicolo cieco');
    assert.equal(res.unreachable, 2);
  });

  test('editor: importare ed esportare un livello non cambia celle, oggetti e bandiere', () => {
    for (const entry of game.levels) {
      const level = json(entry.file);
      const a = new EditorMap({ tilesetDefs: assets.tilesets, teams: Object.keys(game.teams) });
      const { warnings } = a.fromLevel(level);
      assert.deepEqual(warnings, [], `${entry.id}: avvisi dell'editor`);
      const out = a.toLevel(game.editor?.legendChars);
      const b = new EditorMap({ tilesetDefs: assets.tilesets, teams: Object.keys(game.teams) });
      b.fromLevel(out);
      assert.equal(b.cols, a.cols);
      assert.equal(b.rows, a.rows);
      let diff = 0;
      for (let i = 0; i < a.tiles.length; i++) {
        if (a.brushes[a.tiles[i]].key !== b.brushes[b.tiles[i]].key || objectKey(a.objects.get(i)) !== objectKey(b.objects.get(i))) diff++;
      }
      assert.equal(diff, 0, `${entry.id}: ${diff} celle diverse dopo import/export`);
      assert.deepEqual(Object.keys(out.flags).sort(), Object.keys(level.flags).sort(), `${entry.id}: bandiere`);
      for (const [id, f] of Object.entries(level.flags)) assert.deepEqual(out.flags[id], { owner: null, ...f }, `${entry.id}: bandiera ${id}`);
    }
  });
});
