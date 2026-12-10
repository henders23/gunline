// Plays every campaign battle (Iron Tide, Black Meridian, Hollow Crown and sector encounters) through the battle
// board's engine and reports how often each is won, checking the save write-back on the way.
// The Reaver side is the game's own AI. The Concord side is flown by a scripted objective pilot (below): the same
// one-turn look-ahead AI, told what each mission asks for (escort the freighters, pick up beacons and leave east,
// cripple then board the prize, run the gate, hold the station, burn the depots...). It is a fair stand-in for a
// careful player who knows the objective, not for a strong one: it never plans more than one turn ahead.
//
// Usage: node tools/campaign-sim.js [--games N] [--fleet base|grown|both] [--only m3,m4] [--pilot off] [--json out.json] [battle.html]
//   base:  the two starting ships, unrefitted (what a player brings to Iron Tide; the hardest case later on).
//   grown: a fleet a player is likely to have by then: a third hull for Black Meridian and the Reach,
//          a second battleship for the Hollow Crown, and a few refits.
//   --pilot off flies the Concord side with the plain fight-only AI, for comparison.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const file = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')))[0] || path.join(__dirname, '../public/battle.html');
const src = fs.readFileSync(file, 'utf8'), m = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
global.performance = global.performance || { now: () => Date.now() };
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { this.state = Object.assign({}, this.state, s); } }
const Component = new Function('DCLogic', m[1] + '\nreturn Component;')(DCLogic);
const c = new Component({ mode: 'Versus AI' }); c.autoAll = true;

const N = +opt('games', 100), ONLY = opt('only', ''), PILOT = opt('pilot', 'on') !== 'off', OUT = opt('json', '');
const FLEETS = opt('fleet', 'both') === 'both' ? ['base', 'grown'] : [opt('fleet')];

const ship = (id, cls, name, cap, fit) => ({ id: id, cls: cls, name: name, hull: cls === 'resolute' ? 14 : 8, crew: cls === 'resolute' ? 8 : 6, crits: [], fit: fit || {}, battles: 0, cap: cap });
function fleetFor(op, kind) {
  if (kind === 'base') return [ship('resolute', 'resolute', 'CNS Resolute', 'varga'), ship('vigilant', 'vigilant', 'CNS Vigilant', 'rheel')];
  if (op === 'iron_tide') return [ship('resolute', 'resolute', 'CNS Resolute', 'varga', { a: 'drives' }), ship('vigilant', 'vigilant', 'CNS Vigilant', 'rheel')];
  if (op === 'black_meridian') return [ship('resolute', 'resolute', 'CNS Resolute', 'varga', { a: 'shields', b: 'gunners' }), ship('vigilant', 'vigilant', 'CNS Vigilant', 'rheel', { a: 'drives' }),
    ship('valour', 'vigilant', 'CNS Valour', null)];
  return [ship('resolute', 'resolute', 'CNS Resolute', 'varga', { a: 'shields', b: 'gunners', c: 'heavy_bs' }), ship('dominion', 'resolute', 'CNS Dominion', null, { a: 'shields' }),
    ship('vigilant', 'vigilant', 'CNS Vigilant', 'rheel', { a: 'drives', b: 'torpedoes' })];
}
const save = (op, kind) => ({ v: 1, op: op, credits: 600, renown: 0, done: {}, dockLeft: {}, mods: {}, results: {}, current: null, fleet: fleetFor(op, kind) });

// ---- The objective pilot -----------------------------------------------------------------------------------
const W2 = () => c.D.W / 2;
const live = (side) => c.sideShips(side).map((id) => c.g.ships[id]).filter((s) => c.active(s));
const near = (p, list) => list.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
const weakest = (me, list) => list.filter((t) => Math.hypot(t.x - me.x, t.y - me.y) < 38).sort((a, b) => a.hull / a.def.hull - b.hull / b.def.hull)[0] || null;

// Where to stand to board a prize: within 6u of her centre and clear of her hull: abeam at 4.5u, or off the bow or
// stern if she is short enough. The ship's own guns then knock that facing's shield down before the boarders go.
// Prefers the side away from fixed guns (the Lair Station's turrets), then the nearest.
function boardingSpot(me, p) {
  const fa = p.def.len / 2 + 2 <= 6 ? p.def.len / 2 + 2 : null;
  const forts = live('reaver').filter((s) => s.def.static && s.def.weapons.length);
  const cost = (s) => Math.hypot(s.x - me.x, s.y - me.y) + forts.filter((f) => Math.hypot(f.x - s.x, f.y - s.y) <= Math.max.apply(null, f.def.weapons.map((w) => w.range))).length * 25;
  return [[0, fa], [Math.PI / 2, 4.5], [Math.PI, fa], [-Math.PI / 2, 4.5]].filter((a) => a[1]).map(([a, d]) => ({ x: p.x + Math.cos(p.h + a) * d, y: p.y + Math.sin(p.h + a) * d }))
    .sort((a, b) => cost(a) - cost(b))[0];
}

// What each Concord ship should do this turn: { foe (ship to plan around), target, guard, goal, exit }.
function intent(code, me) {
  const foes = live('reaver'), g = c.g;
  if (!foes.length) return null;
  const def = { foe: near(me, foes), target: (weakest(me, foes) || {}).id || 'auto' };
  if (code === 'm2a') {
    const fr = c.ids().map((id) => g.ships[id]).filter((s) => s.def.cls === 'freighter' && c.active(s));
    if (!fr.length) return def;
    // Screen the convoy: stand between where it will be next turn and the raider closest to it.
    const mid = fr.reduce((a, s) => ({ x: a.x + (s.x + Math.cos(s.h) * s.def.speed) / fr.length, y: a.y + (s.y + Math.sin(s.h) * s.def.speed) / fr.length }), { x: 0, y: 0 });
    const threat = near(mid, foes), d = Math.hypot(threat.x - mid.x, threat.y - mid.y) || 1, k = Math.min(10, d / 2);
    return { foe: threat, target: threat.id, guard: { x: mid.x + (threat.x - mid.x) / d * k, y: mid.y + (threat.y - mid.y) / d * k, r: 6 } };
  }
  if (code === 'm2b') {
    const bs = (g.feat.beacons || []).filter((b) => !b.got), got = (g.feat.beacons || []).length - bs.length;
    if (got >= 2 || g.turn >= 9) return Object.assign(def, { exit: 'east', goal: { x: W2() + 8, y: me.y, w: 1 } });
    // Split the beacons between ships: each goes for the one nearest it that no closer friend is after.
    const friends = live('concord').filter((s) => c.ctrl('concord').indexOf(s.id) >= 0);
    const mine = bs.filter((b) => near(b, friends) === me), b = near(me, mine.length ? mine : bs);
    return Object.assign(def, { goal: { x: b.x, y: b.y, w: 1.2 } });
  }
  if (code === 'm3' || code === 'c2b') {
    const p = g.ships[code === 'm3' ? 'e_hydra' : 'e_chain'];
    if (!p || !c.active(p)) return def;
    const others = foes.filter((s) => s !== p);
    // Never ram her, never torpedo her (a torpedo can take half her hull) and never run into her.
    const keepOff = { x: p.x, y: p.y, r: 3 };
    if (p.hull >= p.def.hull / 2) return { foe: p, target: p.id, noRam: true, noTorp: p.id, avoid: keepOff };
    // Below half, fire on her only strips shields (the disabling-fire rule): close alongside and keep shooting her.
    const spot = boardingSpot(me, p);
    return { foe: p, target: p.id, noRam: true, noTorp: p.id, avoid: keepOff, goal: { x: spot.x, y: spot.y, w: 1.5 } };
  }
  // Kessel Gate: split up and run round the gravity well along the north and south edges, then break east.
  if (code === 'm4') return Object.assign(def, { evade: true, exit: 'east', goal: { x: me.x < -10 ? -10 : W2() + 8, y: me.y < 0 ? -40 : 40, w: 1 } });
  if (code === 'm5' || code === 'b2a') {
    const st = g.ships[code === 'm5' ? 'aurel' : 'halcyon'];
    if (!st || st.dead) return def;
    const threat = near(st, foes);
    return { foe: threat, target: threat.id, guard: { x: st.x, y: st.y, r: 14 } };
  }
  if (code === 'b2b' || code === 'c2a') {
    const objs = foes.filter((s) => s.def.cls === (code === 'b2b' ? 'depot' : 'platform'));
    if (!objs.length) return def;
    const o = near(me, objs);
    return { foe: o, target: o.id, goal: { x: o.x, y: o.y, w: 0.25 } };
  }
  if (code === 'b3' || code === 'c3') {
    const boss = g.ships[code === 'b3' ? 'e_grave' : 'e_crown'];
    if (boss && c.active(boss)) return { foe: boss, target: boss.id };
  }
  return def;
}

function pilotOrders(code) {
  const g = c.g;
  c.ctrl('concord').forEach((id) => {
    const me = g.ships[id];
    if (!c.active(me)) return;
    const I = intent(code, me);
    if (!I || !I.foe) { const e = c.env(me, 'steady'); g.orders[id] = { order: 'steady', dest: { x: me.x + Math.cos(me.h) * e.speed, y: me.y + Math.sin(me.h) * e.speed } }; return; }
    const plan = c.aiPlan(me, I.foe, I.guard || null, { goal: I.goal, exit: I.exit, evade: I.evade, noRam: I.noRam, avoid: I.avoid });
    const tgt = I.target || 'auto', tt = me.torps > 0 && tgt !== 'none' ? c.torpTarget(me, tgt) : null;
    const torp = !!tt && tt.id !== I.noTorp && Math.hypot(tt.x - me.x, tt.y - me.y) <= (tt.def.speed < c.D.TORP.speed ? 40 : 30);
    g.orders[id] = { order: plan.order, dest: plan.dest, target: tgt === 'none' ? 'auto' : tgt, torp: torp };
  });
}

// ---- Battles ----------------------------------------------------------------------------------------------
const BATTLES = [
  ['iron_tide', ['m1', 'm2a', 'm2b', 'm3', 'm4', 'm5']],
  ['black_meridian', ['b1', 'b2a', 'b2b', 'b3']],
  ['hollow_crown', ['c1', 'c2a', 'c2b', 'c3']]
];
// Sector encounters: the roaming fleets and the base assault of each sector, fought with the fleet that crosses it.
const SECTOR = [
  ['varn', 'black_meridian', [['sx:Bone Kite pack', 'fleet', ['carrion', 'carrion']], ['sx:Sawtooth', 'fleet', ['carrion']], ['sx:The Red Maw', 'fleet', ['maw', 'carrion']], ['sx:Varn base', 'base', ['lair', 'carrion', 'carrion']]]],
  ['reach', 'hollow_crown', [['sx:Needle pack', 'fleet', ['lancer', 'lancer']], ['sx:Thornbacks', 'fleet', ['lancer', 'scourge']], ['sx:The Pale Tide', 'fleet', ['scourge', 'scourge', 'lancer']], ['sx:Reach base', 'base', ['lair', 'lancer', 'lancer']]]]
];

function play(op, code, kind, enc) {
  c.save = save(op, kind);
  if (enc) c.save.encounter = { kind: enc.kind, comp: enc.comp, terrain: enc.terrain, title: enc.title };
  c.startMission(code);
  let turns = 0;
  while (c.g.phase !== 'over' && turns++ < 40) {
    if (PILOT) pilotOrders(code); else c.aiOrders('concord');
    c.aiOrders('reaver'); c.beginMovement(); c.afterMove();
  }
  const d = c.save.debrief;
  if (c.g.phase !== 'over' || !d) return { noEnd: true };
  return { won: d.won, turn: c.g.turn, lost: d.lost.length, credits: d.credits, secondary: d.lines.length > 1 && d.won && d.lines.slice(1).every((l) => l.ok) };
}

function run(label, op, code, kind, enc) {
  const st = { won: 0, games: 0, turns: 0, lost: 0, secondary: 0, noEnd: 0, err: 0 };
  for (let k = 0; k < N; k++) {
    let r;
    try { r = play(op, code, kind, enc); } catch (x) { st.err++; if (st.err < 2) console.error(label, x.stack.split('\n').slice(0, 4).join('\n')); continue; }
    if (r.noEnd) { st.noEnd++; continue; }
    st.games++; st.turns += r.turn; st.lost += r.lost; if (r.won) st.won++; if (r.secondary) st.secondary++;
  }
  return { battle: label, fleet: kind, games: st.games, winPct: Math.round(100 * st.won / Math.max(1, st.games)), secondaryPct: Math.round(100 * st.secondary / Math.max(1, st.games)),
    avgTurns: +(st.turns / Math.max(1, st.games)).toFixed(1), shipsLostPerGame: +(st.lost / Math.max(1, st.games)).toFixed(2), noEnd: st.noEnd, errors: st.err };
}

const rows = [], want = (k) => !ONLY || ONLY.split(',').indexOf(k) >= 0 || ONLY.split(',').indexOf(k.split(':')[0]) >= 0;
for (const kind of FLEETS) {
  for (const [op, codes] of BATTLES) for (const code of codes) if (want(code)) rows.push(run(code.toUpperCase(), op, code, kind));
  for (const [sec, op, encs] of SECTOR) for (const [title, k, comp] of encs) if (want(title)) {
    rows.push(run(sec + ' · ' + title.slice(3), op, 'sx', kind, { kind: k, comp: comp, terrain: sec === 'reach' ? 'nebula' : 'open', title: title.slice(3) }));
  }
}
console.log('pilot ' + (PILOT ? 'objective' : 'fight-only') + ', ' + N + ' games per battle');
console.log('battle'.padEnd(26) + 'fleet'.padEnd(7) + 'win%'.padStart(5) + '  2nd%' + '  turns' + '  lost/game' + '  noEnd' + '  err');
rows.forEach((r) => console.log(r.battle.padEnd(26) + r.fleet.padEnd(7) + String(r.winPct).padStart(5) + String(r.secondaryPct).padStart(6) + String(r.avgTurns).padStart(7) + String(r.shipsLostPerGame).padStart(11) + String(r.noEnd).padStart(7) + String(r.errors).padStart(5)));
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ pilot: PILOT ? 'objective' : 'fight-only', games: N, rows: rows }, null, 1));
