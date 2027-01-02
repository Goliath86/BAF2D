# BAF2D — itch.io page (v1.7.0)

Copy each block into the matching field of the itch.io "Edit game" page.

---

## Title

BAF2D

## Short description or tagline

Top-down flag conquest in illustrated 2D or crisp pixel art, with destructible battlefields, five soldier classes, squad orders, vehicles and a map editor.

## Classification / Kind of project

- Classification: **Games**
- Kind of project: **HTML** (upload `dist/BAF2D-1.7.0-html5.zip`, tick "This file will be played in the browser")
- Second upload: `dist/BAF2D-1.7.0-windows.zip`, platform **Windows** (downloadable, not played in the browser).
  Name it "BAF2D for Windows (64-bit)".
- Release status: **Released**

## Embed options (Uploads → HTML)

- Viewport dimensions: **960 × 540** (16:9; the game scales to any size with crisp integer pixel scaling)
- **Mobile friendly**: on — Orientation: **Landscape**
- **Fullscreen button**: on
- Automatically start on page load: optional (the game opens on its own menu; audio starts after the first click/tap)

## Description

In the itch.io editor, switch the description field to **HTML** (the `<>` button) and paste the whole block below.

```html
<h2>Capture the flag. Hold the line. Bring a rocket launcher.</h2>

<p><strong>BAF2D</strong> is a fast top-down shooter with illustrated 2D and pixel-art modes. Take the flags, hold them, and drain the
enemy's tickets before they drain yours. Up to 8 vs 8 against smart bots that take cover, flank, throw grenades and
drive tanks.</p>

<ul>
  <li><strong>Five maps that break apart</strong>, from the fortified desert valley of Wadi al-Sahl to a huge river delta: walls crumble, tanks crush sandbags,
  craters stay.</li>
  <li><strong>Jeeps, tanks and attack helicopters</strong>, plus a rocket launcher to bring them down.</li>
  <li><strong>Your own squad</strong> to send after any flag with a single key.</li>
  <li><strong>Five soldier classes</strong> with distinct loadouts, including healing, ammo resupply and vehicle lock-on.</li>
  <li><strong>Day, night, rain or fog</strong>: at night only muzzle flashes and fires light the way.</li>
  <li><strong>18 ranks, 17 medals</strong> and gear to unlock for the soldier you dress yourself.</li>
  <li><strong>Training</strong> with a drill sergeant, three difficulty levels and a <strong>map editor</strong>.</li>
</ul>

<p>Plays in the browser on desktop and on phones (twin sticks, landscape), or download it for Windows.
English and Italian.</p>

<h3>Controls</h3>
<p><strong>WASD</strong> move · <strong>Mouse</strong> aim and fire · <strong>Shift</strong> sprint ·
<strong>R</strong> reload · <strong>G</strong> grenade · <strong>E</strong> pick up / get in a vehicle ·
<strong>Q</strong> switch weapon · <strong>T</strong> squad order · <strong>Esc</strong> pause.<br>
Keys can be changed in Options. First time? Start with <em>Training</em>.</p>

<p><em>Drawn in code and made in plain JavaScript,
no engine. Source code under GNU GPL v3.</em></p>
```

## Details (Metadata)

- Genre: **Shooter**
- Tags (up to 10): `top-down-shooter`, `pixel-art`, `capture-the-flag`, `2d`, `singleplayer`, `tactical`, `vehicles`,
  `bots`, `retro`, `mobile`
- Made with: **HTML5**
- Platforms: **HTML5** (browser) and **Windows**
- Inputs: **Keyboard**, **Mouse**, **Touchscreen**
- Languages: **English**, **Italian**
- Average session: **A few minutes** (a match lasts about 5–12 minutes)
- Accessibility: Configurable controls (key remapping)

## Cover image and screenshots

- Cover image: `arts/cover.png` (630 × 500, the size itch.io asks for).
- New in 1.7.0 (in `arts/screenshots/v1.7.0/`):
  1. `wadi-bridge.png` — Infantry and a tank push across the fortified river crossing at Wadi al-Sahl.
  2. `wadi-briefing.png` — The illustrated briefing opens over Wadi's central bridge.
  3. `countryside-illustrated.png` — Rain over the farm courtyard, with illustrated brick, timber and ground textures.
- Screenshots (1920 × 1080, in `arts/screenshots/`), suggested order and captions:
  1. `rain_countryside.png` — Rain over the countryside farm: craters, puddles and a firefight between the barns.
  2. `reedwater_delta.png` — Reedwater Delta from a high camera: a plank bridge over one of the river branches.
  3. `reedwater_squad.png` — Your squad clears a farmhouse in the delta while a jeep burns at the flag.
  4. `millstream_bridge.png` — Millstream Valley: the fight for the bridge to the mill island, wrecks in the river.
  5. `night_countryside.png` — Night battle in the countryside: a tank takes a flag by the light of a burning wreck.
  6. `desert_explosion.png` — A vehicle blows up at the desert oasis: fireball, shockwave and flying earth.
  7. `fog_countryside.png` — Morning fog rolls over the trenches.
  8. `training_range.png` — Boot camp: the drill sergeant walks you through the firing range.
  9. `briefing_story.png` — Every match opens with a briefing over the battlefield and the story of the place.
  10. `training_grenade.png` — Bullets won't reach dug-in targets: time for a grenade.
  11. `dusk_desert.png` — Dusk in the desert village: torches, craters and fires after the fight.
  12. `main_menu.png` — The main menu: a live thermal drone feed over a city at war.
  13. `new_game.png` — Pick the map, the difficulty, the teams, the time of day and the weather.
  14. `dusk_rain_crossroads.png` — Rain at dusk on Crossroads: a flag lights up while it's being captured.
  15. `match_end.png` — Victory: where the fighting was fiercest, leaderboard, medals, promotion and unlocks.
  16. `soldier_customization.png` — Build your soldier: call sign, starting weapon, camo, vest, gear.
  17. `apache_strike.png` — Attack helicopter run: rockets and cannon fire on the enemy trench line.
  18. `map_editor.png` — The map editor: paint tiles, place flags, bases, pickups and vehicles, then test the map.
  19. `training_complete.png` — Training complete: your first medal.
  20. `medal_ingame.png` — Medals in battle: 17 feats, each with its own pixel-art medal.
- Not in the list: `briefing.png` (superseded by `briefing_story.png`), `day_countryside.png`, `night_arena.png`,
  `vehicle_combat.png`, `medals.png`,
  `soldier_unlocks.png` (still valid, use them if you want more), `leaderboard.png` (superseded by `match_end.png`),
  `editor.png` (superseded by `map_editor.png`), and the pre-1.4 battle shots `oasis_battle.png`,
  `crossroads_firefight.png`, `promotion.png`, `apache_rocket.png` (older graphics).

## Release notes (devlog) — v1.7.0

**Title: BAF2D 1.7.0 — Wadi al-Sahl, illustrated battlefields and new combat audio**

- **Type:** Update
- **Suggested cover:** `arts/screenshots/v1.7.0/wadi-bridge.png`
- **More screenshots:** `wadi-briefing.png` and `countryside-illustrated.png` in the same folder.

---

BAF2D 1.7.0 brings a new desert battlefield, a softer illustrated look and new combat sounds. You can play the update in your browser or download it for Windows.

### Wadi al-Sahl

Three bridges cross a winding river between an expedition camp and a military garrison. Fight for seven flags across a fortified crossing, a turquoise-domed old quarter, a supply depot, a radio post and a pumping station. Both sides have jeeps, tanks and helicopters. The two sides of the valley have different terrain and routes, so the best approach depends on where you start.

### Illustrated 2D, across all five battlefields

Soldiers and vehicles have smoother outlines and softer shadows. Sandbags have visible seams, the concrete has hairline cracks, and rivers catch the light along their banks. Each map's briefing opens over a landmark, from the desert oasis to the mill island. Prefer the original look? Pixel art is still available under **Options → Art style**.

### New sounds for the things you need to hear

The tank and helicopter have dedicated engine loops, and **Attack**, **Defend**, **Follow me** and **Use your initiative** each have their own audio cue. There are also new sounds for capturing or losing a flag, scoring a kill, hitting armour, and breaking wooden cover. The Engineer's launcher gives increasingly rapid beeps and a sustained tone when it locks on.

### Pick your role before deploying

Choose **Assault**, **Engineer**, **Support**, **Recon** or **Medic** before the match or when you respawn. Drop an ammo crate for your squad, heal a nearby teammate, or use Recon's wider view and brief slow motion to read the fight. Your soldier's saved outfit is now visible in combat, too.

Pick **Wadi al-Sahl** in **New Game** and see which crossing your squad can hold.

---

## Release notes (devlog) — v1.6.0

Title: **BAF2D 1.6.0 — Reedwater Delta**

Type: Update. Attach `reedwater_delta.png` (cover of the post) and `reedwater_squad.png`.

The biggest battlefield yet, a squad that thinks for itself, a camera you can raise, and a lot more real sounds.

**New map: Reedwater Delta**
- A huge, flat river delta, about **ten times the size** of the other maps. In the middle, a lake with the mosque
  island; around it, three river branches running to the sea, reed marshes where a whole squad can vanish, mud flats,
  ponds and embankment roads with plank bridges.
- Blue starts in the coastal port in the south-west, red in the stilt village in the north-east. Between them there
  are **seven flags**, and both sides get jeeps, tanks and helicopters to cover the distance.
- It's the first map that **isn't symmetric**: instead of mirroring the two halves, the flags are balanced in pairs.
  As always, there are no dead ends.

**Your squad uses its initiative**
- Until now your squad started every match following you. That sounded nice, but with you busy in a firefight (or
  driving across the map) your mates took no flags at all, and the enemy took them all.
- Now they start with **"use your initiative"**: they pair up, take and defend flags and grab vehicles like every other
  bot. Point the crosshair at a flag and press **T** to send them there; press T anywhere else to switch between
  *follow me* and *use your initiative*. On phones the squad button cycles initiative → nearest flag → follow me.

**Camera height**
- New option in *Options*: **Close**, **Medium**, **High** or **Very high**. The higher the camera, the more of the
  battlefield you see, with the pixels still sharp. The HUD stays the same size.
- The default is now *Medium*, one step above the old camera. If you liked it closer, pick *Close*.

**More real sounds** (all public domain, CC0)
- Bullets now sound different depending on what they hit: dirt, walls, wood, metal or a soldier.
- Brass and shotgun shells clink on the ground, magazines drop when you reload, and grenades have a throw and a
  bounce of their own.
- The machine gun and the vehicle rocket pods have proper reload sounds, and the **jeep has a real engine** that
  revs up as it speeds up.

The browser download is about 5.3 MB (6 MB for Windows). Your rank, medals and soldier carry over as always. Try
the delta from the *Very high* camera, and let me know in
the comments how it plays!

## Release notes (devlog) — v1.5.7

Title: **BAF2D 1.5.7 — More real sounds**

Type: Update. Attach `desert_explosion.png` (cover of the post) and `apache_strike.png`.

A small update for your ears: seven more sounds have moved from synthesized beeps to real recordings (all public
domain, CC0).

**New sounds**
- The **pistol** finally sounds like a pistol, both when it fires and when you reload it.
- The **jeep's machine gun** has its own rattle, and the **rockets** fired by tanks and helicopters have a proper
  launch whoosh, different from the shoulder-fired rocket launcher.
- The **rocket launcher reload** has a sound of its own.
- Pull the trigger on an empty magazine and you'll hear a dry **click**.
- **Destroyed vehicles** now go up with a big, long explosion, much heavier than a grenade.

Like the other recordings, every shot gets a slight random pitch change so repeated sounds don't feel fake.
Impacts, engines, footsteps and grenade bounces are still synthesized for now: more are coming.

The browser download is about 5 MB. Your rank, medals and soldier carry over as always. Let me know in the
comments how the new sounds feel!

## Release notes (devlog) — v1.5.6

Title: **BAF2D 1.5.6 — Millstream Valley, real sounds and a Windows version**

Type: Update. Attach `millstream_bridge.png` (cover of the post), `briefing_story.png` and `new_game.png`.

A smaller update, but one you'll hear: BAF2D finally has real gunfire, a menu theme, a new map, and you can now
download it for Windows.

**New map: Millstream Valley**
- A wooded valley cut in two by a winding river. Only two bridges can carry vehicles, so tanks and jeeps have to
  fight for them; infantry can also cross on two narrow footbridges.
- There's a village on each bank, a stone tower on each flank and, in the middle of the river, the ruined mill on
  its island: the flag everybody wants.
- Like every other map it's symmetric and has no dead ends.

**Every map has a story**
- The briefing now opens with a few lines about where you're fighting and why: the freight yard nobody demolished,
  the customs post at the crossroads, the only well for fifty kilometres, a farm where the front hasn't moved in three
  months, the bridges the engineers were supposed to blow up. Even the training ground has one.

**Real sounds**
- Until now every sound in BAF2D was synthesized in code. This update brings in real recordings (all public domain,
  CC0) for the assault rifle, the shotgun, the rocket launcher, the explosions, the rifle and shotgun reloads, and the
  machine guns of the tank and the helicopter.
- The rifle has two different shots and each soldier always uses the same one, so you can tell two rifles apart in
  a firefight. Every sound gets a slight random pitch change, and sounds that pile up are capped so big battles
  don't turn into noise.
- Sounds without a recording yet (pistol, impacts, engines...) keep their synthesized version for now. More are
  coming.

**Music**
- The main menu has a theme now. It fades out when the briefing starts, and there's a new **Music volume** option.

**Windows version**
- There's a new download, **BAF2D for Windows**: unzip it and run `BAF2D.exe`. The game opens in its own window
  (Windows 10/11, 64-bit), with no install and no browser needed.
- Your rank, medals and settings are saved on your PC. They're separate from the browser version, so you start a
  new career there.

The browser download is bigger now (about 4.7 MB instead of 0.75 MB) because of the music and sound files. Your
rank, medals and soldier carry over in the browser as always. Let me know in the comments how the new sounds feel!

## Release notes (devlog) — v1.5.5

Title: **BAF2D 1.5.5 — Boot camp and fair duels**

Type: Update. Attach `training_range.png` (cover of the post), `training_grenade.png`, `training_complete.png` and
`new_game.png`.

BAF2D could be hard to get into, and a one-on-one with a bot was almost impossible to win. This update fixes both:
a proper training course for new players, and bots that fight you fairly.

**Boot camp**
- There's a new **Training** entry in the main menu. A drill sergeant takes you through 13 exercises on a brand-new
  training ground:
  - moving and sprinting;
  - shooting at the firing range, then reloading;
  - grenades against targets dug in behind sandbags (bullets just hit the bags);
  - picking up the rocket launcher and knocking out a tank target;
  - switching weapons and capturing a flag;
  - getting in a jeep, driving it down the road and getting out;
  - a final assault course: six targets among the trenches in 60 seconds.
- The sergeant's orders show your own keys, or describe the sticks and buttons if you're on a phone. A yellow
  marker on the ground shows where to go next, and an arrow at the edge of the screen points to it when it's out of
  view.
- Run out of time on the final test and it starts over ("From the top, recruit!"). Pass it to earn the new
  **Basic training** medal and 250 career points.
- The targets are drawn in code like everything else: plywood men on posts that fall over when hit, a steel tank
  silhouette that shrugs off bullets, and sandbagged targets that only a grenade can reach.

**Fair duels**
- New **Difficulty** option in *New game*: **Recruit**, **Soldier** (the default) and **Veteran**.
- It changes how fast enemy bots react to you, how well they aim and lead their shots, how long they pause between
  bursts and how hard they hit you. *Veteran* is the old behaviour.
- I measured it: in a duel at medium range, a bot used to take you down in about 2.5–3.5 seconds. On *Soldier* it
  now takes about 5–7 seconds, which is enough time to fight back.
- Bots that spot you from off-screen no longer open fire the instant they come into view. They wait a moment, so
  you can react.
- This only applies to bots fighting **you**. Bots fight each other exactly as before, so the teams stay balanced.

**Smaller fixes**
- The briefing no longer starts the match by itself after a couple of seconds. Take your time, then press a key or
  tap.
- On phones, the reload and switch-weapon buttons no longer hide under the minimap. They now sit in an arc on the
  left of the right stick, and the touch controls are always drawn on top of the HUD.
- The "Procedural map — coming soon" card is gone from *New game*: I don't plan to make it after all.

Your rank, medals and soldier carry over. New to BAF2D? Start with *Training*! And if *Soldier* feels too easy or
too hard, tell me in the comments.

## Release notes (devlog) — v1.5.0

Title: **BAF2D 1.5.0 — Rain, fog and fair fights**

Type: Major update. Attach `rain_countryside.png` (cover of the post), `desert_explosion.png`, `fog_countryside.png`
and `briefing.png`.

1.4.0 gave the battlefield light and depth. This update gives it weather, much bigger explosions and a smoother
ride. It also changes how the bots fight you, and you'll feel that one right away. As always, everything is drawn
in code.

**Weather**
- *New game* has a new **Weather** option: the map's own weather, Clear, **Rain** or **Morning fog**.
- Rain falls slanted with the wind and splashes on the ground. Puddles form on dirt, roads and floors, reflect the
  sky and ripple under the drops. The colours go grey and you hear it pouring.
- Fog rolls across the map in thick banks that drift with the wind.
- Clouds cast shadows that sweep across the countryside and the desert. In the desert the dust gets thicker during
  gusts.
- A new time of day, **Day to night**: the light slowly fades to dusk and then to darkness while you fight.
- Every map has its own colour grade now: the Arena is cold, the desert warm and washed out, the countryside lush.
  If you like a filmic look, turn on **film grain** in Options.

**Explosions and effects**
- Explosions throw up a shaded fireball that turns into smoke, a dust shockwave in the colour of the ground and
  chunks of earth. They leave a scorch mark with embers that keep glowing.
- Soldiers and vehicles kick up dust when they run and drive, and the helicopter raises dust when it flies low.
- Blood drips in the direction of the shot, and badly wounded soldiers leave a trail. Hedges shed leaves and wood
  throws splinters when hit. The vehicles' machine guns fire tracers.
- Jeeps and tanks are more detailed and camouflaged, their wheels and tracks turn as they move, and they show the
  damage they take: dents, panels coming off, an engine fire, then a rusty, burning wreck.

**Fair fights**
- **Bots only shoot at you when they're on your screen.** No more dying to a rifleman you couldn't see. A bot
  that was already firing at you keeps going for a moment after it drops out of view, so running away still
  isn't free. Grenades still fly, and bots fight each other just like before.

**Menus and HUD**
- Every match now opens with a **briefing**: the map scrolls by behind a card with your team, the odds, the time of
  day, the weather, the objective and a tip.
- Map previews in *New game* look like the real maps.
- At the end of the match, the result panel opens on the spot where the fighting was fiercest, with a marker where
  each soldier fell.
- The minimap is now a proper tactical map. Arrows at the screen edge point to flags and squadmates out of view.
  You can turn on damage numbers and pick one of five crosshairs in Options.

**Smoother on desktop and phones**
- Hitches are gone: collapsing walls, new craters and the first explosion of a match could freeze a frame for up
  to 0.75 s. Now they take a few milliseconds.
- Drawing a frame is much cheaper, and up to four times cheaper on some maps.
- A new **Graphics quality** option (High/Low). Low turns off the most expensive effects and is picked
  automatically on phones and tablets.
- On phones, the top of the main menu is no longer cut off.

Your rank, medals and soldier carry over. Try a rainy night on Countryside, and let me know in the comments if
the game runs better on your phone!

## Release notes (devlog) — v1.4.0

Title: **BAF2D 1.4.0 — Night battles and a battlefield that remembers**

Type: Major update. Attach `night_countryside.png` (cover of the post), `dusk_desert.png` and `night_arena.png`.

This is the biggest graphics update BAF2D has had so far. Soldiers are easier to read, walls have depth, light is
dynamic, and every match now starts with a new choice: day, dusk or night. Everything is still drawn in code, and
the whole game is still under 1 MB.

**Day, dusk or night**
- Pick **Day**, **Dusk** or **Night** in *New game*. At night the map goes dark, and your only light comes from
  muzzle flashes, explosions, burning wrecks, torches inside the houses and lamps along the Arena walls. Vehicles
  drive with their headlights on, and you can see a short way around your own soldier.
- Explosions light up the ground, walls, soldiers and smoke around them for a moment. They also leave small
  **fires** that keep burning with smoke and sparks. A destroyed vehicle burns for a while.
- Rockets glow in flight. A light blinks on top of a flag while it's being captured, in the colour of the team
  taking it, or amber when the flag is contested.

**Soldiers you can read at a glance**
- Each soldier has a light edge on the sunny side and a cast shadow that falls the same way as the walls' shadows,
  so they stand out on sand, grass or concrete.
- Their gear is more detailed (pouches, canteen, radio), weapons are sharper and the head is bigger, so you can
  tell where a soldier is looking.
- **Each team has its own silhouette**: Blue wears helmets with netting and carries radio packs, Red wears boonie
  hats and carries packs with a bedroll. You can tell friend from foe even without looking at the colours.
- Soldiers now rotate smoothly and keep clean outlines at any angle.
- **New animations**: recoil kicks the body back, hit soldiers flash and flinch, grenade throws twist the torso,
  and sprinters carry their rifle across the chest. Soldiers fall away from the shot that killed them, in four
  different poses.

**Maps with depth and detail**
- Walls, rocks, crates, sandbags and hedges have a shaded front face, lit top edges and a darker strip of ground
  at their base. The maps finally look three-dimensional.
- Terrains now blend into each other with natural edges: sand into road, grass into mud, foam along the shore.
  The water is animated, with glints and ripples.
- There is a lot more small detail:
  - **Arena**: worn floor markings, oil stains, manholes and cables.
  - **Desert**: tyre tracks, footprints, tarps and litter.
  - **Countryside**: grass tufts, wild flowers, fallen logs, hay bales and scarecrows.
  - Trees and palms come in more sizes.
- **Battle scars** stay until the end of the match: craters where the grenades landed, tank tracks across the
  roads, and spent casings piling up wherever the fighting was hardest.

**Gameplay: counted ammunition**
- Ammo is no longer infinite. You can take rounds from dropped weapons of the same kind, resupply at your base and
  at the flags you hold, or use one of the **ammo crates** placed on every map. When you run dry, the HUD tells you
  where to resupply. Bots manage their ammo too.

Your rank, medals and soldier carry over from previous versions.

Next up are richer explosions, dust kicked up by vehicles and running soldiers, and bullet impacts that look
different for each material. Try a night match on Countryside and tell me in the comments how it looks!

## Release notes (devlog) — v1.3.5

Title: **BAF2D 1.3.5 — Hit markers and recoil**

A small update focused on how shooting feels: you now always know when you hit, and where you're being hit from.

**Hit feedback**
- **Hit markers**: a tick flashes around the crosshair with a short sound whenever you hurt an enemy, with bullets,
  grenades, rockets or by running them over. White on soldiers, orange on vehicles, longer and red on a kill. On
  mobile it appears right on the target.
- **Damage direction**: a red arc around your soldier points to where the shot came from; stronger hits are
  brighter.
- **Dynamic crosshair**: it opens up and closes with your weapon's current spread, so you can see how accurate your
  next shot will be.

**Recoil and movement**
- Sustained automatic fire now spreads your shots wider, while short bursts stay accurate.
- Standing still tightens your aim, moving loosens it. Bots play by the same rules.

Have fun, and let me know in the comments how the shooting feels now!

## Release notes (devlog) — v1.3.0

Title: **BAF2D 1.3.0 — Destructible maps and your own squad**

This is the biggest update since launch. The battlefield now breaks apart under fire, and you no longer fight
alone: you get a squad of your own, a deploy screen and a minimap.

**Destructible maps**
- Crates, fences, hay bales, hedges, sandbags and walls can now be destroyed. Damage shows as growing cracks; when a
  tile gives way it bursts into dust and debris and opens new lines of fire and new paths.
- Bullets splinter wood and slowly rip sandbags apart, grenades blow light cover away, rockets and tank shells
  breach brick, adobe and stone. Tanks drive straight through fences, hedges, crates and sandbags; jeeps through
  fences and crates.
- That sandbag wall you're hiding behind won't last for ever. Bots know it too: they look for new cover when theirs
  is blown away.
- Maps are restored to their original state for the rematch, and the outer edge of every map stays intact.

**Your squad**
- Three bot teammates follow you in formation and fight alongside you, marked in green.
- Press **T** with the crosshair on a flag to send them to attack or defend it, and press it again to have them
  follow you. On mobile, the order button sends them to the nearest flag.

**Deploy screen**
- When you die, a tactical map opens over the battle and shows who killed you and with what.
- Choose where to respawn: your base, a flag you hold that isn't under attack, or a squadmate who isn't in a
  firefight. Press *Deploy* (or 1–9 / Enter, or tap the map twice).

**Battlefield awareness**
- **Minimap** under the weapon panel: flags, teammates, your squad, enemies your team has spotted and vehicles.
- **Kill feed**: who killed whom, and with what.
- **Sprint** with Shift (or push the left stick all the way on mobile): you move faster, but you can't shoot and
  it drains your stamina. Bots sprint too.
- **Suppression**: bullets whizzing past darken the edges of the screen and throw your aim off. Suppressed bots
  dive for cover, so keeping their heads down is now a real tactic.

Sprint and squad orders can be remapped in *Options* like every other key. Have fun, and let me know in the
comments how the new squads play!

## Release notes (devlog) — v1.2.0

Title: **BAF2D 1.2.0 — Time limit and smarter squads**

**Time limit**
- New option in *New game*: a time limit from 5 to 60 minutes (or none; 20 by default). The countdown sits under
  the flags and turns red in the last minute. When time runs out, the team with more tickets wins.

**Smarter squads**
- Bots no longer sit on their own quiet flags while there are flags left to take: matches keep moving and never
  stall (Crossroads could get stuck for good before).
- Squads now really share what they spot, so they react faster to attacks and to enemy vehicles.
- On maps with vehicles every bot team always carries at least one rocket launcher.
- Bots no longer freeze next to a weapon they can't quite reach.

**Vehicles**
- Jeeps have light armour: rifles and machine guns wear them down slowly, so jeep against jeep is now a real fight.
- Two enemy vehicles no longer hold the same flag contested for ever.

**Respawn**
- You no longer respawn on a flag with enemies right next to it: you get a safer flag, or the base.

**Results**
- Across dozens of simulated bot matches: no more stalemates, more close finishes, and far fewer soldiers shot
  right after respawning.

## Release notes (devlog) — v1.1.2

Title: **BAF2D 1.1.2 — Bug fixes and performance**

**Fixes**
- Bot vehicles spread across the flags properly: an empty vehicle no longer keeps a flag "reserved".
- Goggles now show on your soldier's portrait when worn with a cap or boonie hat.
- Grenade scorch marks no longer bleed into the wrong shape.
- Main menu: burning city blocks no longer stack up duplicate fires and smoke.
- Map editor: typing a map name or description is now a single undo step.
- Debug keys are disabled in normal play.

**Performance**
- Smoother play on slower devices: faster AI pathfinding, particles, HUD and map rendering, and a lighter main menu
  scene. The map editor's check runs about twice as fast.

## Release notes (devlog) — v1.1.0

Title: **BAF2D 1.1.0 — Your soldier, medals, unlocks and a map editor**

**Your soldier**
- New *Soldier* screen: choose your call sign (shown in the leaderboard) and your starting weapon (with damage,
  rate of fire, magazine, range and reload at a glance).
- Dress your soldier on a full-body pixel-art portrait: camo (8 patterns), tactical vest (plate carrier, chest rig,
  standard, heavy), vest colour, headgear (helmet, helmet with night vision, boonie hat, cap), eyewear, beard and
  beard colour, skin tone, gloves, boots, headset, shemagh and knee pads. Feeling lucky? Hit *Random*.

**Unlocks**
- Many weapons and looks now unlock as you rank up: the shotgun after your first promotion, then new camos, vests,
  night vision, the shemagh... Locked items can be previewed with a padlock and the rank they need, and the
  end-of-match screen tells you what your promotion just unlocked.

**Medals**
- 16 medals to earn in battle: First blood, Double kill, Triple kill, Rampage, Killing spree, Unstoppable,
  Grenadier, Bazooka, Tank buster, Roadkill, Long shot, Revenge, Guardian, Flag runner, MVP and Untouchable.
- Each one pops up with its own pixel-art medal and a jingle and gives bonus points; the end-of-match screen shows
  the medals of the match and the new *Medals* screen keeps your whole collection.

**Map editor** (desktop)
- Build your own maps: size, name, description, tiles with random variants, flags, team bases, weapon and grenade
  pickups, vehicles, decorations and weather, with mirror symmetry and a check for unreachable areas and dead ends.
- Save and open maps as JSON (an automatic draft keeps your work between sessions) and press *Test map* to play it
  right away.

**New main menu**
- The menu now opens on a live thermal camera feed from a drone over a city at war: convoys, patrols, firefights,
  explosions that blind the sensor, a helicopter dropping flares and a drone HUD that locks on to targets.

**Other**
- Solid rubble is now drawn as raised piles that clearly stand out from walkable sand.
- Mobile: the *Start* / *Back* buttons in *New game* now always sit at the bottom of the screen.

## Release notes (devlog) — v1.0.2

Title: **BAF2D 1.0.2 — Attack helicopters and a new Countryside map**

**Attack helicopters**
- New vehicle: an attack helicopter with a chin cannon and two rocket pods, one per team on Desert Village and
  Countryside.
- It takes off when you get in and flies over walls, water and trees; its shots and rockets pass over walls too.
  WASD flies in any direction, the nose follows your aim. Press E to land and get out (only over open ground).
- Rockets hit it hard, rifles and machine guns only scratch it. Grenades and ground explosions can't reach it in
  the air, and a pilot in flight doesn't count towards capturing flags.
- Bots fly it too: they patrol the flags and strafe enemies from above. On foot they shoot back at it instead of
  running for cover, and jeeps engage it with their machine guns.

**New map: Countryside**
- Green farmland between two zig-zag trench lines with sandbag parapets and plenty of exits, a command post on
  each base flag, a brick farmhouse to fight over in the middle, orchards, a pond, wheat fields, hedgerows, shell
  craters and woods all around. Trees spread their canopy above the soldiers, and a light breeze carries seeds
  and pollen.
- Like the other maps it is symmetric and has no dead ends.

**Reloading**
- A flashing "RELOAD!" prompt appears when your magazine is empty.
- New option: auto reload, which starts reloading as soon as the magazine runs dry (off by default).

**Other**
- Updated Test Arena description in the menu.

## Release notes (devlog) — v1.0.1

Title: **BAF2D 1.0.1 — Bigger maps, smarter squads, car-style driving**

**Maps**
- Test Arena and Crossroads are now as big as Desert Village, and redesigned from scratch.
- All maps are symmetric, so both teams start on equal terms.
- No more dead ends: every building and alley has at least two ways out, on every map.
- Test Arena now has a jeep for each team.

**Driving**
- New keyboard controls for vehicles: W accelerates, S brakes and reverses, A/D steer, whichever way the vehicle
  is facing on screen. Jeeps steer like a car, tanks can turn on the spot. Touch controls are unchanged.

**AI**
- Bots now move in pairs and spread across the flags instead of all rushing the same one, both when attacking and
  when defending.
- When an enemy vehicle shows up, bots go and fetch a rocket launcher from anywhere on the map, then hunt the
  vehicle down. Squads without anti-tank weapons stop walking into a flag held by a vehicle.
- Vehicles driven by bots no longer get stuck pushing against each other on the same flag.

**Other**
- Fallen soldiers' bodies now fade after 3 seconds instead of 12.

## Release notes (devlog) — v1.0.0

First public release.

- Capture the Flag with tickets, 3 maps (Test Arena, Crossroads, Desert Village)
- Jeeps and rocket tanks, rocket launcher, frag grenades, weapon and grenade pickups
- Squad AI: cover, flanking, grenades, vehicles
- Scoring, 18 ranks saved between matches, end-of-match leaderboard
- Desktop (keyboard/mouse) and mobile (twin sticks, landscape), English and Italian
