// Gunline · Sector board: the star map flown between operations. The rules live in src/shared/sector.js.
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { sv: null, mode: 'loading', sel: null, ev: false, msg: '' };
    this.storeInit((sv) => this.onSave(sv));
  }

  onSave(sv) { this.setState({ sv: sv, mode: this.store ? this.store.mode : 'memory' }); }
  onStoreMode(mode) { this.setState({ mode: mode }); }
  write(sv, extra) { this.storeSave(sv); this.setState(Object.assign({ sv: sv }, extra || {})); }
  copy() { return JSON.parse(JSON.stringify(this.state.sv)); }

  jump(k) { const sv = this.copy(); if (this.sectorJump(sv, k)) this.write(sv, { sel: k, ev: false, msg: '' }); }
  wait() { const sv = this.copy(); if (this.sectorWait(sv)) this.write(sv, { ev: false, msg: '' }); }
  evade() { const sv = this.copy(), ok = this.sectorEvade(sv); this.write(sv, { msg: ok ? 'You slipped away.' : 'They caught you: you must fight.', sel: sv.sector.at }); }
  fight() { const sv = this.copy(); this.sectorBattle(sv, 'fleet'); this.write(sv, { msg: '' }); }
  act(id, choice) {
    if (id === 'event' && !choice) { this.setState({ ev: true }); return; }
    const sv = this.copy(), out = this.sectorAct(sv, id, choice);
    this.write(sv, { ev: false, msg: out || 'You cannot do that right now.' });
  }
  standDown() { const sv = this.copy(); if (sv.encounter && sv.encounter.kind !== 'fleet') { sv.encounter = null; sv.current = null; } else sv.current = null; this.write(sv, { msg: '' }); }

  renderVals() {
    const sv = this.state.sv, st = this.state, fmt = (n) => Math.round(n).toLocaleString('en-GB');
    const none = { inSector: false, outText: '', outLink: true, title: 'SECTOR MAP', kicker: 'GUNLINE · CAMPAIGN · SECTOR MAP', intro: '', tiles: [], legs: [], nodes: [], marks: [], panel: { show: false }, enc: { show: false }, battle: { show: false }, fleet: [], log: [], storage: '', msg: '' };
    if (!sv || sv.phase !== 'sector' || !sv.sector) {
      none.outText = !sv ? (st.mode === 'loading' ? 'Loading your campaign…' : 'No campaign started yet. Begin one on the Operation board; crossings open between operations.') : sv.campaignDone ? 'The campaign is over. See the Operation board for your final reckoning.'
        : 'No sector crossing under way. Crossings open between operations: finish the current operation on the Operation board, then choose to move on.';
      return none;
    }
    const sec = this.sec(sv), S = sv.sector, SYS = sec.systems, adj = this.sectorAdj(sec, S.at), vis = this.sectorVisible(sv);
    const sel = st.sel && SYS[st.sel] ? st.sel : S.at, sys = SYS[sel];
    const KIND = { port: ['PORT', '#5aa9ff', '◆'], colony: ['COLONY', '#7be3a4', '●'], salvage: ['SALVAGE', '#c5d1e6', '✦'], event: ['POINT OF INTEREST', '#ffc94d', '?'], base: ['REAVER BASE', '#ff6a3d', '✕'], gate: ['GATE', '#d7b8ff', '»'], nebula: ['NEBULA', '#9a7bff', '≈'] };
    const legs = sec.lanes.map((l) => { const a = SYS[l[0]], b = SYS[l[1]], hot = (l[0] === S.at || l[1] === S.at); return { d: 'M' + a.x + ',' + a.y + ' L' + b.x + ',' + b.y, style: hot ? 'stroke: #ffc94d; stroke-opacity: 0.8' : 'stroke: #33425f' }; });
    const nodes = Object.keys(SYS).map((k) => {
      const s = SYS[k], K = KIND[s.kind], here = k === S.at, near = adj.indexOf(k) >= 0, on = k === sel, gone = s.kind === 'base' && S.done[k];
      const col = gone ? '#5a6a86' : K[1];
      return { name: s.name, sub: here ? 'your fleet' : near ? '1 jump' : (S.visited[k] ? 'visited' : ''), aria: s.name + ', ' + K[0].toLowerCase() + (here ? ', your fleet is here' : near ? ', one jump away' : ''), pressed: on ? 'true' : 'false',
        pick: () => this.setState({ sel: k, ev: false, msg: '' }), glyph: gone ? '✓' : K[2],
        style: 'position: absolute; left: ' + (s.x / 1.6).toFixed(2) + '%; top: ' + (s.y / 0.9).toFixed(2) + '%; transform: translate(-50%, -20px); display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 0; background: transparent; border: 0; cursor: pointer; min-width: 44px; min-height: 44px;',
        dotStyle: 'display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 50%; font-size: 14px; font-weight: 700; background: ' + (on ? col : '#0d1220') + '; color: ' + (on ? '#070a12' : col) + '; box-shadow: 0 0 0 2px ' + col + (here ? ', 0 0 0 5px rgba(90,169,255,0.55)' : near ? ', 0 0 0 5px rgba(255,201,77,0.35)' : '') + ';',
        subCol: here ? '#8cc4ff' : near ? '#ffc94d' : '#6f7f9c' };
    });
    // Fleet markers: yours above the node, Reaver fleets you can see below it.
    const marks = [{ text: '▲ Fleet', style: 'position: absolute; left: ' + (SYS[S.at].x / 1.6).toFixed(2) + '%; top: ' + (SYS[S.at].y / 0.9).toFixed(2) + '%; transform: translate(-50%, -46px); padding: 1px 6px; border-radius: 4px; background: #5aa9ff; color: #070a12; font-size: 10px; font-weight: 700; pointer-events: none; white-space: nowrap;' }];
    const stack = {};
    vis.forEach((f) => {
      const s = SYS[f.at], n = stack[f.at] = (stack[f.at] || 0) + 1;
      marks.push({ text: '◆ ' + f.comp.length, style: 'position: absolute; left: ' + (s.x / 1.6).toFixed(2) + '%; top: ' + (s.y / 0.9).toFixed(2) + '%; transform: translate(' + (-50 + (n - 1) * 70) + '%, 40px); padding: 1px 6px; border-radius: 4px; background: #3a0f12; color: #ff8a8a; border: 1px solid #ff4d4d; font-size: 10px; font-weight: 700; pointer-events: none; white-space: nowrap;' });
    });
    const I = this.sectorShipInfo(), cname = { carrion: 'Harrow raider', maw: 'Ravager battleship', lancer: 'Lancer', scourge: 'Scourge heavy raider', dreadnought: 'Dreadnought' };
    // Panel for the selected system.
    const here = sel === S.at, there = vis.filter((f) => f.at === sel);
    const acts = here && !sv.current ? this.sectorActions(sv).map((a) => ({ label: a.label + (a.cost ? ' · ' + a.cost + ' cr' : ''), note: a.note, off: a.cost > sv.credits, act: () => this.act(a.id),
      style: 'min-height: 44px; padding: 6px 12px; border-radius: 6px; text-align: left; cursor: pointer; font-size: 13px; font-weight: 700; ' + (a.id === 'gate' ? 'background: #ffc94d; color: #1a1204; border: 0;' : 'background: #16243d; color: #e6edf8; border: 1px solid #33425f;') })) : [];
    const route = this.sectorPath(sec, S.at, sel);
    const evDef = here && sys.event && st.ev ? this.sectorEvents()[sys.event] : null;
    const panel = {
      show: true, name: sys.name, kind: KIND[sys.kind][0], kindCol: KIND[sys.kind][1], desc: sys.desc + (sys.kind === 'base' && S.done[sel] ? ' Destroyed: no more packs will come from here.' : ''),
      fleets: there.map((f) => f.name + ': ' + f.comp.map((c) => cname[c] || c).join(', ')), hasFleets: there.length > 0,
      canJump: !here && adj.indexOf(sel) >= 0 && !S.pending && !sv.current, jumpLabel: 'Jump to ' + sys.name + ' · 1 day, 1 supply', jump: () => this.jump(sel),
      routeText: !here && adj.indexOf(sel) < 0 && route ? (route.length - 1) + ' jumps away: ' + route.slice(1).map((k) => SYS[k].name).join(' → ') : '',
      here: here, acts: acts, hasActs: acts.length > 0, canWait: here && !S.pending && !sv.current, wait: () => this.wait(),
      portNote: here && sys.kind === 'port' && !sv.current ? 'Docked: the Operation board’s drydock is open for repairs, refits, recruits and new hulls.' : '',
      ev: evDef ? { title: evDef.title, text: evDef.text, choices: evDef.choices.map((c) => { const ok = this.sectorChoiceOk(sv, sys.event, c.id); return { label: c.label, note: ok.ok ? c.note : ok.why, off: !ok.ok, act: () => this.act('event', c.id) }; }) } : null,
      hasEv: !!evDef, hasRoute: false, hasPort: false
    };
    panel.hasRoute = !!panel.routeText; panel.hasPort = !!panel.portNote;
    if (!panel.ev) panel.ev = { title: '', text: '', choices: [] };
    // Encounter with a Reaver fleet in your system.
    const pf = S.pending ? S.fleets.filter((f) => f.id === S.pending.fleet)[0] : null;
    const enc = { show: !!pf && !sv.current, name: pf ? pf.name : '', comp: pf ? pf.comp.map((c) => cname[c] || c).join(' · ') : '', bounty: pf ? fmt(pf.comp.reduce((a, c) => a + (I.value[c] || 100), 0)) : '0',
      forced: !!(S.pending && S.pending.forced), canEvade: !!(S.pending && !S.pending.forced), evadeLabel: 'Evade · ' + Math.round(this.sectorEvadeChance(sv) * 100) + '%', evade: () => this.evade(), fight: () => this.fight() };
    const battle = { show: sv.current === 'sx' && !!sv.encounter, title: sv.encounter ? sv.encounter.title : '', standDown: () => this.standDown(), canStandDown: !!(sv.encounter && sv.encounter.kind !== 'fleet') };
    const fleet = sv.fleet.map((f) => { const mx = this.secMaxHull(f); return { name: f.name, hull: f.hull + '/' + mx, pct: Math.round(f.hull / mx * 100), col: f.hull / mx > 0.6 ? '#7be3a4' : f.hull / mx > 0.3 ? '#ffc94d' : '#ff8a8a', barStyle: 'height: 6px; border-radius: 3px; background: #1a2335; overflow: hidden', fillStyle: 'height: 100%; width: ' + Math.round(f.hull / mx * 100) + '%; background: ' + (f.hull / mx > 0.6 ? '#7be3a4' : f.hull / mx > 0.3 ? '#ffc94d' : '#ff8a8a') }; });
    const late = Math.max(0, S.day - sec.par);
    return {
      inSector: true, outText: '', outLink: false, kicker: 'GUNLINE · CAMPAIGN · SECTOR CROSSING', title: sec.title.toUpperCase(), intro: sec.intro,
      tiles: [['DAY', S.day + ' / par ' + sec.par, late ? '#ff8a8a' : '#eef3fb'], ['SUPPLIES', S.supplies + ' / 12', S.supplies <= 2 ? '#ff8a8a' : '#eef3fb'], ['CREDITS', fmt(sv.credits), '#ffc94d'], ['RENOWN', String(sv.renown || 0), '#eef3fb'], ['FLEET', sv.fleet.length + ' hulls', '#eef3fb']].map((t) => ({ label: t[0], value: t[1], style: 'font-family: JetBrains Mono, monospace; font-size: 20px; font-weight: 700; color: ' + t[2] })),
      threat: late ? 'Behind schedule by ' + late + ' day' + (late > 1 ? 's' : '') + ': ' + (late >= 5 ? 'two extra Reaver ships' : late >= 2 ? 'an extra Reaver ship' : 'no penalty yet (from 2 days late)') + ' will join the next operation’s battles.' : 'On schedule: reach ' + SYS[sec.gate].name + ' by day ' + sec.par + ' and the Reavers have no time to reinforce.',
      legs: legs, nodes: nodes, marks: marks, panel: panel, enc: enc, battle: battle, fleet: fleet,
      log: S.log.slice(0, 12).map((l) => ({ day: 'Day ' + l.day, text: l.text })),
      msg: st.msg, hasMsg: !!st.msg,
      storage: st.mode === 'db' ? 'Saved in the canvas.' : st.mode === 'local' ? 'Saved in this browser.' : 'This view cannot save.'
    };
  }
}
