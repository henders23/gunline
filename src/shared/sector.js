// Gunline · the sector maps flown between operations: star systems joined by lanes, a day per jump, supplies,
// roaming Reaver fleets that hunt the player, one-off events with choices, ports, colonies, salvage, Reaver bases,
// and a gate that starts the next operation. The longer the crossing, the stronger the Reavers at the other end.
// Shared by the Sector board (map and actions), the Operation board (ports open the drydock) and the battle board
// (sector battles are built from sv.encounter).
class GLSector {
  sectorsData() {
    if (this._sectors) return this._sectors;
    const S = (name, x, y, kind, extra) => Object.assign({ name: name, x: x, y: y, kind: kind }, extra || {});
    this._sectors = {
      varn: {
        id: 'varn', title: 'The Varn Frontier', after: 'iron_tide', next: 'black_meridian', start: 'aurel', gate: 'rift', par: 9,
        intro: 'Iron Tide broke the Reaver advance, but their packs still prowl the frontier between Station Aurel and the Meridian Rift. Cross it: resupply, repair, help the colonies, and reach the Rift Gate before the clans regroup. Every day you take makes the Rift harder.',
        systems: {
          aurel: S('Station Aurel', 12, 46, 'port', { desc: 'The station you held. Full drydock and shipyard.' }),
          varn: S('Varn Colony', 30, 20, 'colony', { desc: 'Ore miners. Grateful, and short of everything.' }),
          tess: S('Tessaly Belt', 32, 70, 'salvage', { desc: 'Asteroids full of wrecks from the first raids.' }),
          kell: S('Kell Relay', 52, 40, 'event', { event: 'distress', desc: 'A comms relay. Something is broadcasting on the distress band.' }),
          ostra: S('Ostra Moon', 56, 12, 'event', { event: 'cache', desc: 'A dead moon. Smugglers used it once.' }),
          bell: S("Bell's Landing", 58, 74, 'colony', { desc: 'A farming colony the convoys feed.' }),
          sela: S('Sela Yards', 78, 34, 'port', { desc: 'Forward Base Sela’s civilian yards: repairs, refits, new hulls.' }),
          drift: S('The Drift', 82, 60, 'event', { event: 'deserters', desc: 'A slow tumble of ice and hull plates.' }),
          hook: S('Hook Roost', 100, 16, 'base', { desc: 'A Reaver roost dug into a rock. Packs sortie from here.' }),
          lumen: S('Lumen Relay', 104, 48, 'event', { event: 'hermit', desc: 'An old Concord relay with one light still on.' }),
          kaye: S('Kaye Station', 110, 76, 'event', { event: 'refugees', desc: 'A trading post full of people trying to leave.' }),
          ash: S('Ashfall Wreck', 128, 30, 'event', { event: 'derelict', desc: 'A Concord cruiser, dead in space.' }),
          rift: S('Rift Gate', 146, 52, 'gate', { desc: 'The way into the Meridian Rift. Operation Black Meridian begins here.' })
        },
        lanes: [['aurel', 'varn'], ['aurel', 'tess'], ['varn', 'kell'], ['varn', 'ostra'], ['tess', 'kell'], ['tess', 'bell'], ['kell', 'sela'], ['ostra', 'sela'], ['ostra', 'hook'],
          ['bell', 'drift'], ['sela', 'lumen'], ['sela', 'hook'], ['drift', 'lumen'], ['drift', 'kaye'], ['hook', 'ash'], ['lumen', 'ash'], ['lumen', 'rift'], ['kaye', 'rift'], ['ash', 'rift']],
        fleets: [
          { id: 'f1', name: 'Bone Kite pack', at: 'hook', comp: ['carrion', 'carrion'], hunt: true },
          { id: 'f2', name: 'Sawtooth', at: 'bell', comp: ['carrion'], hunt: false },
          { id: 'f3', name: 'The Red Maw', at: 'ash', comp: ['maw', 'carrion'], hunt: true }
        ],
        spawn: ['carrion', 'carrion'], terrain: 'open'
      },
      reach: {
        id: 'reach', title: 'The Meridian Reach', after: 'black_meridian', next: 'hollow_crown', start: 'anchor', gate: 'crown', par: 9,
        intro: 'The Gravemind is gone. Its survivors are falling back through the Meridian Reach to the Hollow Crown, the clans’ last fortress. Follow them through the nebulae, keep the fleet fed and whole, and reach the Crown Approach before they can dig in.',
        systems: {
          anchor: S('Meridian Anchorage', 14, 46, 'port', { desc: 'Your anchorage. Full drydock and shipyard.', tavern: true }),
          veil: S('The Veil', 32, 22, 'nebula', { event: 'anomaly', desc: 'A nebula that eats sensor returns.' }),
          cinder: S('Cinder Field', 34, 70, 'salvage', { desc: 'The Gravemind’s fuel depots burned here.' }),
          halo: S('Halo Outpost', 54, 44, 'colony', { desc: 'A listening post that survived the clans.' }),
          spire: S('Glass Spire', 60, 14, 'event', { event: 'cache', desc: 'A crystal spire. Something is buried in it.' }),
          marrow: S('Marrow Nest', 62, 76, 'base', { desc: 'A Reaver nest in a hollowed asteroid.' }),
          sorrow: S("Sorrow's Reach", 82, 30, 'event', { event: 'refugees', desc: 'Freighters adrift, waiting for anyone.' }),
          quay: S('Free Quay', 84, 58, 'port', { desc: 'A free port. Repairs and refits for Concord credits.' }),
          thorn: S('Thorn Cloud', 104, 18, 'nebula', { event: 'deserters', desc: 'A thorny nebula where deserters hide.' }),
          widow: S("Widow's Rest", 108, 48, 'event', { event: 'hermit', desc: 'A lighthouse station on a dead world.' }),
          ember: S('Ember Hulk', 110, 78, 'event', { event: 'derelict', desc: 'A burned-out Concord hull.' }),
          lantern: S('Lantern Rock', 130, 32, 'event', { event: 'distress', desc: 'A beacon blinking on a lonely rock.' }),
          crown: S('Crown Approach', 148, 52, 'gate', { desc: 'The approach to the Hollow Crown. Operation Hollow Crown begins here.' })
        },
        lanes: [['anchor', 'veil'], ['anchor', 'cinder'], ['veil', 'halo'], ['veil', 'spire'], ['cinder', 'halo'], ['cinder', 'marrow'], ['halo', 'sorrow'], ['halo', 'quay'], ['spire', 'sorrow'],
          ['marrow', 'quay'], ['sorrow', 'thorn'], ['sorrow', 'widow'], ['quay', 'widow'], ['quay', 'ember'], ['thorn', 'lantern'], ['widow', 'lantern'], ['widow', 'crown'], ['ember', 'crown'], ['lantern', 'crown']],
        fleets: [
          { id: 'f1', name: 'Needle pack', at: 'marrow', comp: ['lancer', 'lancer'], hunt: true },
          { id: 'f2', name: 'Thornbacks', at: 'thorn', comp: ['lancer', 'scourge'], hunt: false },
          { id: 'f3', name: 'The Pale Tide', at: 'lantern', comp: ['scourge', 'scourge', 'lancer'], hunt: true }
        ],
        spawn: ['lancer', 'lancer'], terrain: 'open'
      }
    };
    return this._sectors;
  }

  // Speeds (for evading) and bounty values (credits for destroying) of the ships that roam the sectors.
  sectorShipInfo() {
    return { speed: { resolute: 12, vigilant: 14, maw: 16, carrion: 18, lancer: 20, scourge: 16, dreadnought: 10, hydra: 0 },
      value: { carrion: 150, lancer: 120, maw: 400, scourge: 250, dreadnought: 600, lair: 500 } };
  }

  sectorEvents() {
    return {
      distress: { title: 'Distress call', text: 'A freighter is broadcasting on the distress band. Two Reaver raiders are stripping it.',
        choices: [{ id: 'fight', label: 'Intervene', note: 'Battle: 2 raiders. Win: +250 credits, +3 supplies' }, { id: 'leave', label: 'Leave them', note: '−1 renown' }] },
      cache: { title: 'Smuggler cache', text: 'Your scanners find a sealed cache. It could be credits. It could be a trap.',
        choices: [{ id: 'search', label: 'Send a party in', note: 'Roll a d6: 1–2 a booby trap damages a ship; 3–6 +300 credits' }, { id: 'leave', label: 'Leave it', note: 'Nothing happens' }] },
      deserters: { title: 'Reaver deserters', text: 'A battered Reaver raider hails you. Its crew want amnesty, and will hand over their ship for it.',
        choices: [{ id: 'accept', label: 'Grant amnesty', note: '−150 credits; a damaged Harrow raider joins your fleet as a prize' }, { id: 'refuse', label: 'Refuse', note: 'They slip away' }] },
      hermit: { title: 'The relay keeper', text: 'An old Concord engineer has kept this relay alive alone for years. She offers to help.',
        choices: [{ id: 'repair', label: 'Ask for repairs', note: 'Every ship regains up to 4 hull' }, { id: 'charts', label: 'Ask for her charts', note: 'See every Reaver fleet in the sector for 6 days' }] },
      refugees: { title: 'Refugees', text: 'Civilian ships are stranded here with empty tanks and hungry passengers.',
        choices: [{ id: 'escort', label: 'Share supplies', note: '−3 supplies, +2 renown' }, { id: 'credits', label: 'Pay for their passage', note: '−200 credits, +1 renown' }, { id: 'leave', label: 'Move on', note: 'Nothing happens' }] },
      derelict: { title: 'A derelict cruiser', text: 'A Concord Valiant-class cruiser drifts here, crew long gone, frame still sound.',
        choices: [{ id: 'strip', label: 'Strip it', note: '+200 credits, +2 supplies' }, { id: 'recommission', label: 'Recommission it', note: '−400 credits: it joins your fleet at 4 hull (if you have room)' }] },
      anomaly: { title: 'Nebula storm', text: 'A charge storm rolls through the cloud. Shields flicker; the navigators want to run.',
        choices: [{ id: 'ride', label: 'Ride it out', note: 'Roll a d6: 1–3 every ship takes 1 damage; 4–6 nothing' }, { id: 'burn', label: 'Burn through', note: '−2 supplies' }] }
    };
  }

  secRand() { return (this.rand || Math.random)(); }
  sec(sv) { return sv && sv.sector ? this.sectorsData()[sv.sector.id] : null; }

  sectorAdj(sec, a) { const o = []; sec.lanes.forEach((l) => { if (l[0] === a) o.push(l[1]); else if (l[1] === a) o.push(l[0]); }); return o; }

  // Shortest route (in jumps) from a to b.
  sectorPath(sec, a, b) {
    const prev = { [a]: null }, q = [a];
    while (q.length) { const n = q.shift(); if (n === b) break; this.sectorAdj(sec, n).forEach((m) => { if (!(m in prev)) { prev[m] = n; q.push(m); } }); }
    if (!(b in prev)) return null;
    const path = []; for (let n = b; n !== null; n = prev[n]) path.unshift(n);
    return path;
  }

  sectorDist(sec, a, b) { const p = this.sectorPath(sec, a, b); return p ? p.length - 1 : 99; }

  // Begin a sector crossing (after an operation ends).
  sectorInit(sv, id) {
    const sec = this.sectorsData()[id];
    sv.phase = 'sector';
    sv.sector = { id: id, day: 0, supplies: 8, at: sec.start, prev: sec.start, visited: { [sec.start]: true }, done: {}, fleets: JSON.parse(JSON.stringify(sec.fleets)),
      pending: null, reveal: 0, spawned: 0, log: [{ day: 0, text: 'The fleet enters ' + sec.title + ' at ' + sec.systems[sec.start].name + '.' }] };
    sv.fleet.forEach((f) => { f.sitsOut = false; });
    return sv;
  }

  secLog(sv, text) { sv.sector.log = [{ day: sv.sector.day, text: text }].concat(sv.sector.log).slice(0, 40); }

  // Fleets the player can see: within 2 jumps, or all of them while the keeper's charts last.
  sectorVisible(sv) {
    const sec = this.sec(sv), S = sv.sector;
    return S.fleets.filter((f) => S.reveal > S.day || this.sectorDist(sec, S.at, f.at) <= 2);
  }

  // Jump to a neighbouring system: a day passes, a supply is used, the Reavers move.
  sectorJump(sv, to) {
    const sec = this.sec(sv), S = sv.sector;
    if (S.pending || this.sectorAdj(sec, S.at).indexOf(to) < 0) return false;
    S.prev = S.at; S.at = to; S.day += 1;
    if (S.supplies > 0) S.supplies -= 1;
    else { sv.fleet.forEach((f) => { f.hull = Math.max(1, f.hull - 1); }); this.secLog(sv, 'Out of supplies: every ship loses 1 hull to short rations and failing systems.'); }
    const first = !S.visited[to]; S.visited[to] = true;
    this.secLog(sv, 'Jumped to ' + sec.systems[to].name + '.');
    if (!this.sectorMeet(sv)) { this.sectorMoveFleets(sv); this.sectorMeet(sv); }
    if (first && sec.systems[to].kind === 'colony' && !S.pending) this.secLog(sv, sec.systems[to].name + ' welcomes the fleet.');
    return true;
  }

  // Wait a day where you are (Reavers still move).
  sectorWait(sv) {
    const S = sv.sector; if (S.pending) return false;
    S.day += 1; if (S.supplies > 0) S.supplies -= 1;
    this.secLog(sv, 'The fleet holds position for a day.');
    this.sectorMoveFleets(sv); this.sectorMeet(sv);
    return true;
  }

  sectorMeet(sv) {
    const S = sv.sector, f = S.fleets.filter((x) => x.at === S.at)[0];
    if (!f) return false;
    S.pending = { fleet: f.id, forced: false };
    this.secLog(sv, f.name + ' (' + f.comp.length + ' ship' + (f.comp.length > 1 ? 's' : '') + ') is in the system.');
    return true;
  }

  // Reaver fleets move one lane a day: hunters chase the player when within 3 jumps, the rest wander (never into ports or the gate).
  sectorMoveFleets(sv) {
    const sec = this.sec(sv), S = sv.sector;
    S.fleets.forEach((f) => {
      const d = this.sectorDist(sec, f.at, S.at);
      let next = null;
      if (f.hunt && d <= 3) { const p = this.sectorPath(sec, f.at, S.at); next = p && p.length > 1 ? p[1] : null; }
      else {
        const opts = this.sectorAdj(sec, f.at).filter((n) => ['port', 'gate'].indexOf(sec.systems[n].kind) < 0);
        if (opts.length && this.secRand() < 0.7) next = opts[Math.floor(this.secRand() * opts.length)];
      }
      // Ports are defended: no Reaver fleet enters one, so a docked fleet is safe.
      if (next && sec.systems[next].kind !== 'port') f.at = next;
    });
    // Living bases send out a new pack every 4 days (at most 4 packs abroad).
    Object.keys(sec.systems).forEach((k) => {
      if (sec.systems[k].kind !== 'base' || S.done[k] || S.fleets.length >= 4 || S.day % 4 !== 0) return;
      S.spawned += 1;
      S.fleets.push({ id: 's' + S.spawned, name: 'Raiders from ' + sec.systems[k].name, at: k, comp: sec.spawn.slice(), hunt: true });
      this.secLog(sv, 'A new Reaver pack sorties from ' + sec.systems[k].name + '.');
    });
  }

  // Evading: better odds the faster your slowest ship is than their slowest.
  sectorEvadeChance(sv) {
    const S = sv.sector, f = S.fleets.filter((x) => x.id === (S.pending || {}).fleet)[0], I = this.sectorShipInfo();
    if (!f) return 0;
    const mine = sv.fleet.filter((x) => !x.reserve).map((x) => I.speed[x.cls] || 12), theirs = f.comp.map((c) => I.speed[c] || 14);
    const d = Math.min.apply(null, mine.length ? mine : [12]) - Math.min.apply(null, theirs);
    return Math.max(0.15, Math.min(0.85, 0.5 + d * 0.05));
  }

  sectorEvade(sv) {
    const S = sv.sector; if (!S.pending || S.pending.forced) return null;
    const ok = this.secRand() < this.sectorEvadeChance(sv);
    if (ok) {
      const f = S.fleets.filter((x) => x.id === S.pending.fleet)[0];
      // Slip back to where you came from; the Reavers keep the system.
      S.at = S.prev; S.pending = null; this.secLog(sv, 'The fleet slips away from ' + (f ? f.name : 'the Reavers') + ' and falls back.');
    } else { S.pending.forced = true; this.secLog(sv, 'They have your scent: no way out but to fight.'); }
    return ok;
  }

  // Set up a battle for the battle board (fleet encounter, a base assault or an event fight).
  sectorBattle(sv, kind, extra) {
    const sec = this.sec(sv), S = sv.sector, sys = sec.systems[S.at];
    let comp = [], names = [], fleetId = null, title = '';
    if (kind === 'fleet') { const f = S.fleets.filter((x) => x.id === S.pending.fleet)[0]; comp = f.comp.slice(); fleetId = f.id; title = f.name; }
    else if (kind === 'base') { comp = ['lair'].concat(sec.spawn); title = 'Assault on ' + sys.name; }
    else { comp = extra.comp; title = extra.title; }
    sv.encounter = { kind: kind, fleet: fleetId, system: S.at, systemName: sys.name, terrain: sys.kind === 'salvage' ? 'rocks' : sys.kind === 'nebula' || sec.id === 'reach' ? 'nebula' : 'open', comp: comp, title: title, reward: extra && extra.reward ? extra.reward : null };
    sv.current = 'sx';
    return sv;
  }

  // What the player can do at the current system.
  sectorActions(sv) {
    const sec = this.sec(sv), S = sv.sector, sys = sec.systems[S.at], acts = [];
    if (S.pending) return acts;
    const once = (k) => !S.done[S.at + ':' + k];
    if (sys.kind === 'port') acts.push({ id: 'buy', label: 'Buy 3 supplies', cost: 75, note: 'Repairs, refits and new hulls are on the Operation board’s drydock while you are docked here' });
    if (sys.kind === 'colony') {
      if (once('tribute')) acts.push({ id: 'tribute', label: 'Resupply at the colony', cost: 0, note: '+3 supplies and +150 credits in thanks (once)' });
      acts.push({ id: 'buy', label: 'Buy 3 supplies', cost: 60, note: '' });
    }
    if (sys.kind === 'salvage' && once('search')) acts.push({ id: 'salvage', label: 'Search the wrecks', cost: 0, note: 'Roll a d6: 1 asteroid strike (a ship takes 2 damage); 2–5 +200 credits; 6 +450 credits (once)' });
    if (sys.event && once('event')) acts.push({ id: 'event', label: this.sectorEvents()[sys.event].title, cost: 0, note: 'Investigate (once)' });
    if (sys.kind === 'base' && !S.done[S.at]) acts.push({ id: 'assault', label: 'Assault the base', cost: 0, note: 'Battle: the roost and two raiders. Win: +500 credits, +1 renown, no more packs from here' });
    if (sys.kind === 'gate') acts.push({ id: 'gate', label: 'Begin the next operation', cost: 0, note: 'Leave the sector. Days taken: ' + S.day + ' (par ' + sec.par + ')' });
    return acts;
  }

  // Do one of sectorActions(); returns a short result text.
  sectorAct(sv, id, choice) {
    const sec = this.sec(sv), S = sv.sector, sys = sec.systems[S.at], mark = (k) => { S.done[S.at + ':' + k] = true; }, d6 = () => 1 + Math.floor(this.secRand() * 6);
    let out = '';
    if (id === 'buy') { const c = sys.kind === 'port' ? 75 : 60; if (sv.credits < c) return 'Not enough credits.'; sv.credits -= c; S.supplies = Math.min(12, S.supplies + 3); out = 'Bought 3 supplies.'; }
    else if (id === 'tribute') { mark('tribute'); S.supplies = Math.min(12, S.supplies + 3); sv.credits += 150; out = sys.name + ' gives what it can: +3 supplies, +150 credits.'; }
    else if (id === 'salvage') {
      mark('search'); const r = d6();
      if (r === 1) { const f = sv.fleet[Math.floor(this.secRand() * sv.fleet.length)]; f.hull = Math.max(1, f.hull - 2); out = 'Rolled 1: an asteroid strike. ' + f.name + ' takes 2 damage.'; }
      else { const c = r === 6 ? 450 : 200; sv.credits += c; out = 'Rolled ' + r + ': +' + c + ' credits of salvage.'; }
    } else if (id === 'assault') { this.sectorBattle(sv, 'base'); out = 'Battle stations.'; }
    else if (id === 'gate') { this.sectorLeave(sv); out = 'The fleet leaves ' + sec.title + '.'; }
    else if (id === 'event') { out = this.sectorEvent(sv, sys.event, choice); if (out) mark('event'); }
    if (out && sv.sector) this.secLog(sv, out);
    return out;
  }

  sectorEvent(sv, ev, choice) {
    const S = sv.sector, d6 = () => 1 + Math.floor(this.secRand() * 6), room = sv.fleet.length < 4;
    switch (ev + ':' + choice) {
      case 'distress:fight': this.sectorBattle(sv, 'event', { comp: S.id === 'reach' ? ['lancer', 'lancer'] : ['carrion', 'carrion'], title: 'Distress call at ' + this.sec(sv).systems[S.at].name, reward: { credits: 250, supplies: 3 } }); return 'The fleet answers the distress call.';
      case 'distress:leave': sv.renown = Math.max(0, (sv.renown || 0) - 1); return 'You leave the freighter to its fate. −1 renown.';
      case 'cache:search': { const r = d6(); if (r <= 2) { const f = sv.fleet[0]; f.hull = Math.max(1, f.hull - 3); return 'Rolled ' + r + ': booby-trapped. ' + f.name + ' takes 3 damage.'; } sv.credits += 300; return 'Rolled ' + r + ': +300 credits.'; }
      case 'cache:leave': return 'You leave the cache sealed.';
      case 'deserters:accept': if (sv.credits < 150) return ''; if (!room) return ''; sv.credits -= 150; sv.fleet.push({ id: 'p_desert_' + S.day + '_' + S.at, cls: S.id === 'reach' ? 'lancer' : 'carrion', name: S.id === 'reach' ? 'Turncoat' : 'Amnesty', hull: 5, crew: 2, crits: [], fit: {}, battles: 0, cap: null, prize: true }); return 'Amnesty granted: a Reaver ship joins the fleet as a prize. −150 credits.';
      case 'deserters:refuse': return 'The deserters slip away into the dark.';
      case 'hermit:repair': sv.fleet.forEach((f) => { f.hull = Math.min(this.secMaxHull(f), f.hull + 4); }); return 'The keeper patches every hull (+4 each).';
      case 'hermit:charts': S.reveal = S.day + 6; return 'Her charts show every Reaver fleet in the sector for 6 days.';
      case 'refugees:escort': if (S.supplies < 3) return ''; S.supplies -= 3; sv.renown = (sv.renown || 0) + 2; return 'You share your stores. −3 supplies, +2 renown.';
      case 'refugees:credits': if (sv.credits < 200) return ''; sv.credits -= 200; sv.renown = (sv.renown || 0) + 1; return 'You buy them passage on a convoy. −200 credits, +1 renown.';
      case 'refugees:leave': return 'You move on.';
      case 'derelict:strip': sv.credits += 200; S.supplies = Math.min(12, S.supplies + 2); return 'Stripped: +200 credits, +2 supplies.';
      case 'derelict:recommission': if (sv.credits < 400 || !room) return ''; sv.credits -= 400; sv.fleet.push({ id: 'n_derelict_' + S.id, cls: 'vigilant', name: S.id === 'reach' ? 'CNS Ember' : 'CNS Ashfall', hull: 4, crew: 6, crits: [], fit: {}, battles: 0, cap: null }); return 'Recommissioned: a Valiant-class cruiser joins at 4 hull. −400 credits.';
      case 'anomaly:ride': { const r = d6(); if (r <= 3) { sv.fleet.forEach((f) => { f.hull = Math.max(1, f.hull - 1); }); return 'Rolled ' + r + ': the storm scorches every ship (−1 hull each).'; } return 'Rolled ' + r + ': the storm passes harmlessly.'; }
      case 'anomaly:burn': if (S.supplies < 2) return ''; S.supplies -= 2; return 'You burn through the storm. −2 supplies.';
    }
    return '';
  }

  // Whether an event choice can be taken now, and why not.
  sectorChoiceOk(sv, ev, choice) {
    const S = sv.sector, room = sv.fleet.length < 4;
    const need = { 'deserters:accept': [sv.credits >= 150 && room, room ? 'Needs 150 credits' : 'No room: your fleet is at 4 hulls'], 'refugees:escort': [S.supplies >= 3, 'Needs 3 supplies'],
      'refugees:credits': [sv.credits >= 200, 'Needs 200 credits'], 'derelict:recommission': [sv.credits >= 400 && room, room ? 'Needs 400 credits' : 'No room: your fleet is at 4 hulls'], 'anomaly:burn': [S.supplies >= 2, 'Needs 2 supplies'] }[ev + ':' + choice];
    return need ? { ok: need[0], why: need[0] ? '' : need[1] } : { ok: true, why: '' };
  }

  secMaxHull(f) { return ({ resolute: 14, vigilant: 8, maw: 13, carrion: 10, lancer: 6, scourge: 12, dreadnought: 22, hydra: 14 })[f.cls] || 10; }

  // Leave through the gate: the next operation starts, harder the longer the crossing took.
  sectorLeave(sv) {
    const sec = this.sec(sv), S = sv.sector, late = Math.max(0, S.day - sec.par);
    sv.mods = sv.mods || {};
    sv.mods.threat = late >= 5 ? 2 : late >= 2 ? 1 : 0;
    sv.sectorsDone = (sv.sectorsDone || []).concat([{ id: sec.id, days: S.day, par: sec.par }]);
    sv.op = sec.next; sv.phase = 'op'; sv.sector = null; sv.encounter = null; sv.current = null;
    sv.fleet.forEach((f) => { f.sitsOut = false; });
  }

  // After a sector battle (written by the battle board): remove beaten fleets, pay bounties, fall back after a loss.
  sectorAfterBattle(sv, won, res) {
    const S = sv.sector, enc = sv.encounter; if (!S || !enc) return;
    if (won) {
      if (enc.kind === 'fleet') S.fleets = S.fleets.filter((f) => f.id !== enc.fleet);
      if (enc.kind === 'base') S.done[enc.system] = true;
      if (enc.reward) { sv.credits += enc.reward.credits || 0; S.supplies = Math.min(12, S.supplies + (enc.reward.supplies || 0)); }
      S.pending = null;
      this.secLog(sv, 'Victory: ' + enc.title + '.');
    } else {
      S.pending = null; S.at = S.prev;
      this.secLog(sv, 'The fleet breaks off and falls back to ' + this.sec(sv).systems[S.at].name + '.');
    }
    sv.encounter = null;
  }
}
