import test from 'node:test';
import assert from 'node:assert/strict';
import { engine, board, playOut, freshSave } from './helpers.mjs';

test('every Iron Tide mission starts, ends and writes its result back to the save', () => {
  const c = engine();
  for (const code of ['m1', 'm2a', 'm2b', 'm3', 'm4', 'm5']) {
    for (let k = 0; k < 6; k++) {
      c.save = freshSave(); c.startMission(code);
      assert.equal(c.mission.code, code.toUpperCase());
      playOut(c, 40);
      assert.equal(c.g.phase, 'over', code + ' ended');
      const sv = c.save, d = sv.debrief;
      assert.ok(d && d.code === code.toUpperCase());
      assert.ok(sv.done[code] === 'won' || sv.done[code] === 'failed');
      assert.equal(sv.current, null);
      sv.fleet.forEach((f) => { assert.ok(f.hull >= 1 && f.crew >= 1); });
    }
  }
});

test('the M2 fork: flying one branch skips the other', () => {
  const c = engine(); c.save = freshSave(); c.startMission('m2b'); playOut(c, 40);
  assert.equal(c.save.done.m2a, 'skipped');
});

test('Operation board: drydock work orders, captains and hiring', () => {
  const o = board('operation.html');
  o.onSave(null);
  let sv = o.copy(); sv.done = { m1: 'won', m2a: 'won', m2b: 'skipped' }; sv.fleet[0].hull = 6; o.write(sv);
  o.setState({ ship: 'resolute' });
  for (let i = 0; i < 6; i++) o.setRep('resolute', 'hull', 1);
  o.setFit('resolute', 'engines', 'drives');
  assert.equal(o.spentOf(o.state), 6 * 40 + 200);
  o.confirmWork();
  assert.equal(o.state.sv.fleet[0].hull, 12); assert.equal(o.state.sv.fleet[0].sitsOut, true);
  o.assignCap('vigilant', 'varga');
  assert.equal(o.state.sv.fleet[0].cap, null); assert.equal(o.state.sv.fleet[1].cap, 'varga');
  o.leaveDock();
  assert.equal(o.progress(o.state.sv).st.m3, 'open');
});

test('every Black Meridian mission starts, ends and writes back; the B2 fork skips the other branch', () => {
  const c = engine();
  for (const code of ['b1', 'b2a', 'b2b', 'b3']) {
    for (let k = 0; k < 6; k++) {
      c.save = Object.assign(freshSave(), { op: 'black_meridian' }); c.startMission(code);
      assert.equal(c.mission.code, code.toUpperCase());
      playOut(c, 40);
      assert.equal(c.g.phase, 'over', code + ' ended');
      assert.ok(['won', 'failed'].includes(c.save.done[code]));
      if (code === 'b2a') assert.equal(c.save.done.b2b, 'skipped');
      if (code === 'b2a' && c.save.done.b2a === 'won') assert.ok(c.save.fleet.some((f) => f.id === 'halcyon'), 'Halcyon joins');
      if (code === 'b2b' && c.save.done.b2b === 'failed') assert.equal(c.save.mods.gravemindFuel, true);
    }
  }
  c.save = Object.assign(freshSave(), { op: 'black_meridian', mods: { gravemindFuel: true } }); c.startMission('b3');
  assert.equal(c.g.ships.e_grave.hull, 26); assert.equal(c.D.SHIPS.e_grave.shields.fore, 4);
});

test('veterancy: levels from battles, carried into battle, lost with half the crew', () => {
  const c = engine();
  assert.deepEqual([0, 1, 2, 3, 5, 6, 9].map((n) => c.vetLevel(n)), [0, 1, 1, 2, 2, 3, 3]);
  const sv = freshSave(); sv.fleet[0].battles = 6; c.save = sv; c.startMission('m1');
  assert.equal(c.D.SHIPS.resolute.vet, 3);
  c.g.ships.resolute.crew = 3; c.g.ships.e_maw.dead = true; c.g.ships.e_carrion.dead = true; c.finishTurn();
  assert.equal(c.save.fleet[0].battles, 3, 'elite drops to veteran');
  assert.ok(c.boardOdds(3, 2, false, true) > c.boardOdds(3, 2, true));
});

test('nebulae block fire beyond 12u into or out of a cloud', () => {
  const c = engine(); c.g.feat = { nebula: [{ x: 0, y: 0, r: 10 }] };
  assert.equal(c.blocked({ x: 0, y: 0 }, { x: 20, y: 0 }), true);
  assert.equal(c.blocked({ x: 0, y: 0 }, { x: 11, y: 0 }), false);
  assert.equal(c.blocked({ x: 30, y: 0 }, { x: 50, y: 0 }), false);
});

test('Operation board: shipyard, the next operation, hiring at Meridian Anchorage', () => {
  const o = board('operation.html');
  o.onSave(null);
  let sv = o.copy(); sv.credits = 2000; o.write(sv);
  o.buyHull('vigilant');
  assert.equal(o.state.sv.fleet.length, 3); assert.equal(o.state.sv.credits, 1350); assert.equal(o.state.sv.fleet[2].name, 'CNS Valour');
  sv = o.copy(); sv.done = { m1: 'won', m2a: 'won', m2b: 'skipped', m3: 'won', m4: 'won', m5: 'won' }; sv.dockLeft = { d1: true, d2: true }; o.write(sv);
  assert.equal(o.renderVals().canNextOp, true);
  o.nextOp();
  assert.equal(o.state.sv.phase, 'sector'); assert.equal(o.state.sv.sector.id, 'varn');
  // Docked at the sector's first port, the drydock is open.
  assert.equal(o.progress(o.state.sv).dock, 'port'); assert.equal(o.renderVals().yard.show, true); assert.equal(o.renderVals().inSector, true);
  sv = o.copy(); o.sectorLeave(sv); o.write(sv);
  assert.equal(o.state.sv.op, 'black_meridian');
  let P = o.progress(o.state.sv); assert.equal(P.st.b1, 'open'); assert.equal(P.dock, 'start');
  assert.equal(o.renderVals().opTitle, 'OPERATION BLACK MERIDIAN');
  sv = o.copy(); sv.done.b1 = 'won'; sv.done.b2b = 'won'; sv.done.b2a = 'skipped'; o.write(sv);
  P = o.progress(o.state.sv); assert.equal(P.dock, 'd3');
  const holt = o.renderVals().captains.find((c) => c.name.includes('Holt'));
  assert.equal(holt.canHire, true);
  o.leaveDock(); assert.equal(o.progress(o.state.sv).st.b3, 'open'); assert.equal(o.state.mission, 'b3');
});

test('every Hollow Crown mission starts, ends and writes back; the finale ends the campaign', () => {
  const c = engine();
  for (const code of ['c1', 'c2a', 'c2b', 'c3']) {
    for (let k = 0; k < 5; k++) {
      c.save = Object.assign(freshSave(), { op: 'hollow_crown' }); c.startMission(code);
      assert.equal(c.mission.code, code.toUpperCase());
      playOut(c, 40);
      assert.equal(c.g.phase, 'over', code + ' ended');
      assert.ok(['won', 'failed'].includes(c.save.done[code]));
      if (code === 'c2b' && c.save.done.c2b === 'won') assert.equal(c.save.tal, true);
      if (code === 'c3') assert.ok(c.save.campaignDone);
    }
  }
  c.save = Object.assign(freshSave(), { op: 'hollow_crown', mods: { crownGuns: true, threat: 2 } }); c.startMission('c3');
  assert.equal(c.D.SHIPS.e_crown.weapons[0].dice, 7);
  assert.ok(c.ids().includes('e_t0') && c.ids().includes('e_t1'), 'late arrivals from a slow crossing');
});

test('sector battles: built from the encounter, bounty paid, beaten fleet removed', () => {
  const c = engine();
  let removed = 0, fellBack = 0;
  for (let k = 0; k < 12; k++) {
    const sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
    S.fleets = [{ id: 'h', name: 'Bone Kite pack', at: 'varn', comp: ['carrion', 'carrion'], hunt: true }];
    S.prev = 'aurel'; S.at = 'varn'; c.sectorMeet(sv); c.sectorBattle(sv, 'fleet');
    c.save = sv; c.startMission('sx');
    assert.equal(c.mission.code, 'SX'); assert.deepEqual(c.ids().filter((id) => id.startsWith('e_')).map((id) => c.D.SHIPS[id].cls), ['carrion', 'carrion']);
    playOut(c, 40);
    const s2 = c.save;
    assert.equal(s2.encounter, null); assert.equal(s2.current, null); assert.equal(s2.sector.pending, null);
    assert.equal(s2.done.sx, undefined, 'sector battles are not operation missions');
    if (s2.sector.fleets.length === 0) { removed++; assert.ok(s2.debrief.credits >= 300); } else { fellBack++; assert.equal(s2.sector.at, 'aurel'); }
  }
  assert.ok(removed > 0, 'some battles won');
});

test('Sector board: map, actions, encounters and the way into battle', () => {
  const b = board('sector.html');
  b.onSave(null); assert.equal(b.renderVals().inSector, false);
  const sv = engine().sectorInit(freshSave(), 'varn');
  sv.sector.fleets = [{ id: 'h', name: 'Hunters', at: 'kell', comp: ['carrion'], hunt: true }];
  b.onSave(sv); b.rand = () => 0;
  let v = b.renderVals();
  assert.equal(v.inSector, true); assert.equal(v.nodes.length, 13); assert.equal(v.legs.length, 19);
  assert.ok(v.panel.hasActs, 'port actions at Station Aurel');
  b.setState({ sel: 'varn' }); v = b.renderVals(); assert.equal(v.panel.canJump, true);
  b.jump('varn'); v = b.renderVals();
  assert.equal(v.enc.show, true, 'the hunters arrive'); assert.equal(v.panel.canJump, false);
  b.fight(); v = b.renderVals();
  assert.equal(v.battle.show, true); assert.equal(b.state.sv.current, 'sx');
});

test('prize hunts: below half hull the prize takes disabling fire (shields only) and no torpedoes', () => {
  const c = engine();
  c.save = freshSave(); c.startMission('m3');
  const fire = (hull) => {
    const A = c.g.ships.resolute, H = c.g.ships.e_hydra;
    Object.assign(A, { x: 0, y: 0, h: 0, torps: 2 }); Object.assign(H, { x: 0, y: -10, h: 0, hull: hull });
    c.g.orders = { resolute: { order: 'steady', target: 'e_hydra' } };
    const pend = c.perShip(() => ({ dmg: 0, crits: [], shield: { fore: 0, port: 0, stbd: 0, aft: 0 } }));
    const it = c.attackSeq(A, 'steady', pend);
    let r = it.next(); while (!r.done) { const q = r.value; r = it.next(q.type === 'roll' ? c.rollN(q.n) : q.auto); }
    return { dmg: pend.e_hydra.dmg, shield: Object.values(pend.e_hydra.shield).reduce((a, b) => a + b, 0) };
  };
  let dmgHigh = 0, dmgLow = 0, stripped = 0;
  for (let i = 0; i < 40; i++) { dmgHigh += fire(10).dmg; const lo = fire(6); dmgLow += lo.dmg; stripped += lo.shield; }
  assert.ok(dmgHigh > 0, 'at or above half hull she takes damage as normal');
  assert.equal(dmgLow, 0, 'below half hull Concord fire does no hull damage');
  assert.ok(stripped > 0, 'but it still knocks her shields down for the boarders');
  c.g.ships.e_hydra.hull = 6;
  assert.notEqual((c.torpTarget(c.g.ships.resolute, 'e_hydra') || {}).id, 'e_hydra', 'no torpedoes at a boardable prize');
  assert.equal((c.expectedVolley(c.g.ships.resolute, [c.g.ships.e_hydra], 'steady', 'e_hydra').e_hydra || { dmg: 0 }).dmg, 0, 'the firing preview shows no hull damage');
  c.save = freshSave(); c.startMission('m1');
  assert.equal(c.spared(c.g.ships.resolute, c.g.ships.e_maw), false, 'other missions are unaffected');
});
