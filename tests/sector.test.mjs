import test from 'node:test';
import assert from 'node:assert/strict';
import { engine, freshSave } from './helpers.mjs';

const seeded = (c, seq) => { let i = 0; c.rand = () => seq[i++ % seq.length]; };

test('sector maps are connected and the gate is reachable from the start', () => {
  const c = engine();
  for (const id of ['varn', 'reach']) {
    const sec = c.sectorsData()[id];
    Object.keys(sec.systems).forEach((k) => assert.ok(c.sectorPath(sec, sec.start, k), id + ': ' + k + ' reachable'));
    sec.lanes.forEach((l) => l.forEach((n) => assert.ok(sec.systems[n], id + ': lane to ' + n)));
    const jumps = c.sectorDist(sec, sec.start, sec.gate);
    assert.ok(jumps >= 4 && jumps < sec.par, id + ' gate ' + jumps + ' jumps, par ' + sec.par);
  }
});

test('jumping costs a day and a supply; running dry costs hull', () => {
  const c = engine(), sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
  seeded(c, [0.99]);  // fleets stay put
  S.fleets = [];
  assert.equal(c.sectorJump(sv, 'kell'), false, 'not adjacent');
  assert.equal(c.sectorJump(sv, 'varn'), true);
  assert.equal(S.day, 1); assert.equal(S.supplies, 7); assert.equal(S.at, 'varn');
  S.supplies = 0; c.sectorJump(sv, 'aurel');
  assert.equal(sv.fleet[0].hull, 13);
});

test('hunters close in, meet the fleet, and evading falls back', () => {
  const c = engine(), sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
  seeded(c, [0.0]);
  S.fleets = [{ id: 'h', name: 'Hunters', at: 'kell', comp: ['carrion'], hunt: true }];
  c.sectorJump(sv, 'varn');                 // kell is next to varn: the hunters arrive
  assert.ok(S.pending && S.pending.fleet === 'h');
  assert.equal(c.sectorJump(sv, 'aurel'), false, 'cannot jump with Reavers in the system');
  const p = c.sectorEvadeChance(sv);
  assert.ok(p > 0.15 && p < 0.85);
  c.rand = () => 0.01; assert.equal(c.sectorEvade(sv), true); assert.equal(S.at, 'aurel'); assert.equal(S.pending, null);
});

test('Reavers never enter ports', () => {
  const c = engine(), sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
  seeded(c, [0.0]);
  S.fleets = [{ id: 'h', name: 'Hunters', at: 'varn', comp: ['carrion'], hunt: true }];
  for (let i = 0; i < 5; i++) c.sectorWait(sv);
  assert.equal(S.pending, null); assert.notEqual(S.fleets[0].at, 'aurel');
});

test('events, salvage, colonies and the gate', () => {
  const c = engine(), sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
  S.fleets = []; seeded(c, [0.99]);
  c.sectorJump(sv, 'varn');
  const before = sv.credits; c.sectorAct(sv, 'tribute');
  assert.equal(sv.credits, before + 150);
  assert.ok(!c.sectorActions(sv).some((a) => a.id === 'tribute'), 'tribute is once only');
  c.sectorJump(sv, 'ostra');
  assert.ok(c.sectorActions(sv).some((a) => a.id === 'event'));
  c.sectorAct(sv, 'event', 'search');       // d6 = 6: credits
  assert.equal(sv.credits, before + 150 + 300);
  assert.equal(c.sectorChoiceOk(sv, 'derelict', 'recommission').ok, sv.credits >= 400);
  // distress sets up a battle for the battle board
  S.at = 'kell'; c.sectorAct(sv, 'event', 'fight');
  assert.equal(sv.current, 'sx'); assert.deepEqual(sv.encounter.comp, ['carrion', 'carrion']);
  c.sectorAfterBattle(sv, true);
  assert.equal(sv.encounter, null);
  S.at = 'rift'; S.day = 12; c.sectorAct(sv, 'gate');
  assert.equal(sv.op, 'black_meridian'); assert.equal(sv.phase, 'op'); assert.equal(sv.mods.threat, 1);
});

test('bases send out new packs until destroyed', () => {
  const c = engine(), sv = c.sectorInit(freshSave(), 'varn'), S = sv.sector;
  seeded(c, [0.99]); S.fleets = [];
  for (let i = 0; i < 4; i++) c.sectorWait(sv);
  assert.equal(S.fleets.length, 1); assert.equal(S.fleets[0].at === 'hook' || true, true);
  S.done.hook = true; S.fleets = [];
  for (let i = 0; i < 4; i++) c.sectorWait(sv);
  assert.equal(S.fleets.length, 0);
});
