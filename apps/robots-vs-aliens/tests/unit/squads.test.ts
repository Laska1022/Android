import { describe, expect, it } from 'vitest';
import {
  BOTS,
  Game,
  STARTER_SQUAD,
  missionThreats,
  type BotKind,
  type EnemyKind,
} from '../../src/game/engine';

const squad: BotKind[] = ['arc', 'fuse', 'mender', 'bastion', 'pulse'];
function field() {
  const game = new Game(0, false, 12, 'veteran', squad);
  game.intermission = 10_000;
  return game;
}
function advance(game: Game, seconds: number) {
  for (let tick = 0; tick < Math.ceil(60 * seconds); tick++) game.update(1 / 60);
}

describe('mission squads', () => {
  it('requires five valid, distinct models and freezes the chosen order for the mission', () => {
    for (const bad of [
      [],
      squad.slice(1),
      [...squad, 'nova'],
      [...squad.slice(1), 'pulse'],
      [...squad.slice(1), 'toString'],
    ])
      expect(() => new Game(0, false, 1, 'cadet', bad as BotKind[])).toThrow(RangeError);
    const picks = [...squad];
    const game = new Game(0, false, 1, 'cadet', picks);
    picks[0] = 'frost';
    expect(game.squad).toEqual(squad);
    expect(game.place('frost', 2, 0)).toBe(false);
    expect(game.energy).toBe(400);
    expect(game.place('arc', 2, 0)).toBe(true);
  });
  it('recharges only the deployed card in combat, freezes on pause and resets between waves', () => {
    const game = field();
    expect(game.place('fuse', 0, 2)).toBe(true);
    expect(game.place('fuse', 1, 2)).toBe(true);
    game.startWave();
    expect(game.place('fuse', 2, 2)).toBe(true);
    const energy = game.energy;
    expect(game.place('fuse', 3, 2)).toBe(false);
    expect(game.energy).toBe(energy);
    expect(game.place('mender', 0, 1)).toBe(true);
    game.phase = 'paused';
    advance(game, 5);
    expect(game.cardCooldown('fuse')).toBe(BOTS.fuse.recharge);
    game.phase = 'playing';
    advance(game, 5.1);
    expect(game.cardCooldown('mender')).toBe(0);
    expect(game.cardCooldown('fuse')).toBeGreaterThan(0);
    game.enemies = [];
    game.spawned = game.spawnTotal;
    advance(game, 0.1);
    expect(game.waveActive).toBe(false);
    expect(game.cardCooldown('fuse')).toBe(0);
  });
});

describe('specialist counters', () => {
  it('Arc bypasses a full shield and chains once to the nearest alien across lanes', () => {
    const game = field();
    game.place('arc', 2, 1);
    const front = game.spawn('shellback', 2, 4);
    const near = game.spawn('scout', 1, 4);
    const far = game.spawn('scout', 2, 5.5);
    advance(game, 0.3);
    expect([front.shield, front.hp, near.hp, far.hp]).toEqual([
      120,
      front.maxHp - 34,
      near.maxHp - 20,
      far.maxHp,
    ]);
    expect(game.links.map((link) => link.kind)).toEqual(['arc', 'arc']);
    const ordinary = field();
    ordinary.place('pulse', 0, 0);
    const target = ordinary.spawn('shellback', 0, 2);
    advance(ordinary, 1);
    expect([target.shield, target.hp]).toEqual([94, target.maxHp]);
    ordinary.beam(0);
    expect(target.shield).toBe(0);
    expect(ordinary.enemies).toHaveLength(0);
  });
  it('an armed Fuse spends itself on a local blast, including nearby rows', () => {
    const game = field();
    game.place('fuse', 2, 4);
    const target = game.spawn('brute', 2, 4.9);
    const adjacent = game.spawn('brute', 3, 4.9);
    const safe = game.spawn('brute', 4, 4.9);
    advance(game, 2.9);
    expect(game.bots).toHaveLength(1);
    expect(target.hp).toBe(target.maxHp);
    expect(target.x).toBeLessThan(4.9);
    advance(game, 0.2);
    expect(game.bots).toHaveLength(0);
    expect([target.hp, adjacent.hp, safe.hp]).toEqual([130, 130, 340]);
    advance(game, 3);
    expect(target.hp).toBe(130);
  });
  it('Mender repairs the most damaged live neighbor, caps health and excludes itself and diagonals', () => {
    const game = field();
    game.place('mender', 2, 2);
    game.place('bastion', 2, 3);
    game.place('bastion', 1, 2);
    game.place('bastion', 1, 3);
    const [mender, front, above, diagonal] = game.bots;
    mender.hp -= 50;
    front.hp -= 38;
    above.hp -= 3;
    diagonal.hp -= 100;
    advance(game, 3.1);
    expect([front.hp, above.hp, diagonal.hp, mender.hp]).toEqual([946, 947, 850, 100]);
    expect(game.links[0].kind).toBe('mender');
    advance(game, 6.1);
    expect([front.hp, above.hp]).toEqual([950, 950]);
  });
  it('Vaulter jumps the first wall once and is held by the next', () => {
    const game = field();
    game.place('bastion', 2, 4);
    game.place('bastion', 2, 3);
    const vaulter = game.spawn('vaulter', 2, 5);
    advance(game, 2);
    expect(vaulter.vaulted).toBe(true);
    expect(vaulter.x).toBeCloseTo(3.95);
    expect(game.bots[0].hp).toBe(BOTS.bastion.hp);
    expect(game.bots[1].hp).toBeLessThan(BOTS.bastion.hp);
    expect(game.recycle(2, 3)).toBe(true);
    advance(game, 1);
    expect(vaulter.x).toBeLessThan(3.95);
  });
  it('Broodpods split once on a kill and the wave waits for the two hatchlings', () => {
    const game = field();
    game.startWave();
    game.spawned = game.spawnTotal;
    game.spawn('broodpod', 2, 4);
    game.beam(2);
    advance(game, 0.1);
    expect(game.enemies).toHaveLength(2);
    expect(
      game.enemies.every((e) => e.kind === 'scout' && e.broodling && e.hp === 42 && e.row === 2),
    ).toBe(true);
    expect(game.waveActive).toBe(true);
    expect(game.kills).toBe(1);
    game.enemies.forEach((enemy) => (enemy.hp = 0));
    advance(game, 0.1);
    expect([game.enemies.length, game.kills, game.waveActive]).toEqual([0, 3, false]);
    const breach = field();
    breach.sweepers[2] = false;
    breach.spawn('broodpod', 2, -0.2);
    advance(breach, 0.1);
    expect([breach.lives, breach.kills, breach.enemies.length]).toEqual([4, 0, 0]);
  });
  it('each briefing matches the aliens that can arrive across seeded waves', () => {
    for (const [sector, endless] of [
      [0, false],
      [1, false],
      [2, false],
      [3, false],
      [4, false],
      [0, true],
    ] as const) {
      const seen = new Set<EnemyKind>();
      for (const seed of [2, 18, 71]) {
        const game = new Game(sector, endless, seed, 'cadet', STARTER_SQUAD);
        for (let wave = 0; wave < game.totalWaves + Number(endless); wave++) {
          game.startWave();
          while (game.phase === 'playing' && game.waveActive) {
            game.spawnTimer = 0;
            game.update(1 / 60);
            for (const e of game.enemies) seen.add(e.kind);
            game.enemies = [];
          }
        }
      }
      expect([...seen].sort()).toEqual(missionThreats(sector, endless).sort());
    }
  });
});
