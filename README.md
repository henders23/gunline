# Gunline

A 3D, top-down capital-ship battle game for the browser: simultaneous secret orders, free movement to plotted
destinations, broadside arcs, directional shields, armour saves and critical hits, all on d6s you roll yourself.

**Play it: https://gunline.vercel.app**

- **Skirmish** (`battle.html`): a 2v2 squadron battle against the AI or hot-seat, with a three.js scene, a manual dice
  tray, a firing preview and threat display while plotting, a guided first battle, turn replay, touch controls,
  ramming, torpedoes, tractor beams, captain traits and boarding.
- **Campaign** (`operation.html`, `sector.html`): three operations (Iron Tide, Black Meridian and Hollow Crown) with
  mission maps, briefings, drydock refits and repairs, captains, a shipyard and a final score. A sector map is flown
  between operations, with travel, supplies, roaming Reaver fleets, events and ports.
- **Rules** (`rules.html`, and [`docs/rules.md`](docs/rules.md)): the core rules, v0.9.

## Play it locally

The game is a static site in `public/`. It loads its models, sprites and sounds over HTTP, so serve the folder rather
than opening the files directly:

```bash
npm start            # serves public/ at http://localhost:8080 (no dependencies)
```

Any static server works too, for example `python3 -m http.server -d public 8080`.

## How the campaign works

On the Operation board, pick a mission, press **Ready the fleet**, then **Launch**. The battle board loads your saved
ships (damage, crew, refits, captains, veterancy) and the mission. The debrief writes losses, prizes, credits and
renown back. After an operation, cross the sector map to the next one. The Hollow Crown ends the campaign.

All three boards share one campaign save in the browser's local storage (`gunline.campaign.v1`), so the campaign stays
on that device and browser. Clearing site data erases it.

## Source layout

The board pages in `public/` are build outputs. Edit `src/` and run the build:

```
src/engine/     rules engine (plain classes, no rendering): core, preview, threats, ai, turn, combat, missions, hooks
src/shared/     shared by the boards: operations (maps, forks, docks, score), sector (sector maps), store (campaign save), install (module merge)
src/board/      battle, Operation and Sector boards: markup (.html) and rendering/UI (.js); rules.html (static)
src/site/       the title page (index.html)
tools/build.mjs inlines the modules into public/battle.html, public/operation.html and public/sector.html,
                and copies the title page and rules
tests/          node:test suites (npm test)
public/         the playable site: built pages, assets/ and vendor/
```

```bash
npm run build      # rebuild public/*.html from src/
npm test           # rules, preview maths, odds, missions, Operation and Sector board logic
```

The board templates (`{{value}}` bindings, `<sc-if>`, `<sc-for>`) and the `DCLogic` base class come from the Claude
Design canvas, where Gunline was first built. `public/vendor/dc-runtime.js` is that runtime, so the pages run on their
own with no canvas host.

## Assets

- **Ship models**: `public/assets/ships/*.glb`. Two battleships and two cruisers from the asset pack, reduced from
  ~70 MB (1.9M triangles, 4K textures) to ~1.1 MB each (≈38k triangles, 1K WebP textures), plus `station.glb` (Lair
  Station, Station Aurel) and `freighter.glb` (freighters, Mother Hydra) for the campaign missions (~5 MB each; these
  two would not simplify further).
- **Title screen art**: `public/assets/title/*.webp`, renders of the four skirmish ships (Resolute, Vigilant, Maw of Ruin, Carrion Wing) made from their `.glb` models with the battle board's materials and lighting, on transparent backgrounds.
- **Settings** (title screen, key 4): music and sound effects on/off, saved as `gunline.music` / `gunline.sound` in localStorage and honoured by the battle board; "Replay" clears `gunline.tutorial.v1` so the guided first battle runs again.
- **Music**: `public/assets/music/`. `title.mp3` ("Sealed Orders", the start page, starts on the first click, MUSIC toggle top right) and `battle.mp3` ("Plotting Room", a low tense loop under the battle board, muted by its sound toggle). Generated with Suno, loudness-normalised (−18 / −20 LUFS) with short fades.
- **Sound effects**: `public/assets/sfx/*.mp4`. 15 sounds from the supplied weapon sound pack, trimmed,
  loudness-normalised and converted to mono AAC.
- **Projectile and explosion art**: `public/assets/fx/*.webp`. 13 sprites and 4 explosion sprite sheets built from the
  supplied projectiles/explosions pack (frames packed into grids for animation).
- **Libraries**: see [`public/vendor/README.md`](public/vendor/README.md).

## Tools

```bash
npm start                                                              # local server for public/
tools/optimize-model.sh "<pack model>.glb" public/assets/ships/<name>.glb  # shrink a pack model
node tools/split-model.mjs public/assets/ships/<name>.glb out/<name>       # mesh JSON + texture files
node tools/preview-check.js                                            # firing preview vs simulated volleys
node tools/balance-sim.js                                              # 1,500 AI-vs-AI 2v2 battles through the rules engine
node tools/campaign-sim.js                                             # every campaign mission AI-vs-AI, with save write-back
```

`tools/split-model.mjs` and the optimizer need `@gltf-transform/core`, `@gltf-transform/extensions` and
`@gltf-transform/cli` (4.1.x).

## Deploying

`public/` is the whole site. The built pages are committed, so deploying needs no build step. `vercel.json` points
Vercel at `public/`; for GitHub Pages or any other static host, publish `public/`.

## History

Gunline began in the `henders23/spacewar` repo as a Claude Design canvas mockup (boards in `design/*.dc.html`, assets
behind the canvas's `/_blob/` URLs). This repo carries that history and turns it into a standalone site.
