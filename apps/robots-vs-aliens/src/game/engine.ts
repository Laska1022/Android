export const ROWS = 5;
export const COLS = 9;
const ENEMY_HIT_RADIUS = 0.3;
const BOT_HIT_INSET = 0.2;
export type BotKind = 'pulse' | 'spark' | 'frost' | 'nova' | 'bastion' | 'arc' | 'fuse' | 'mender';
export type EnemyKind =
  'scout' | 'runner' | 'brute' | 'spitter' | 'overlord' | 'vaulter' | 'shellback' | 'broodpod';
export const SQUAD_SIZE = 5;
export const STARTER_SQUAD: readonly BotKind[] = ['pulse', 'spark', 'frost', 'nova', 'bastion'];
export type Phase = 'playing' | 'paused' | 'won' | 'lost';
export type CampaignDifficulty = 'cadet' | 'veteran';
const FIRST_PATROL = [2, 2, 1, 3, 2];
export const FIRST_PATROL_LANE = FIRST_PATROL[0] + 1;

function cadetAllowance(sector: number, difficulty: CampaignDifficulty) {
  return difficulty === 'cadet' ? Math.max(0, 2 - sector) : 0;
}

export function startingEnergy(sector: number, difficulty: CampaignDifficulty) {
  return [325, 375, 400][cadetAllowance(sector, difficulty)];
}
export const BOTS: Record<
  BotKind,
  {
    name: string;
    role: string;
    cost: number;
    hp: number;
    damage: number;
    rate: number;
    recharge: number;
    color: string;
    description: string;
  }
> = {
  pulse: {
    name: 'Pulse',
    role: 'BLASTER',
    cost: 100,
    hp: 180,
    damage: 26,
    rate: 1.1,
    recharge: 3,
    color: '#a8f570',
    description: 'Reliable plasma fire. Your first line of offense.',
  },
  spark: {
    name: 'Spark',
    role: 'GENERATOR',
    cost: 60,
    hp: 130,
    damage: 0,
    rate: 8,
    recharge: 6,
    color: '#ffcc66',
    description: 'Produces 25 energy every 8 seconds. Protect it in the back.',
  },
  frost: {
    name: 'Frost',
    role: 'DISRUPTOR',
    cost: 125,
    hp: 170,
    damage: 13,
    rate: 1.4,
    recharge: 4,
    color: '#72dfff',
    description: 'Slows enemies by 55%. Pair with a damage dealer.',
  },
  nova: {
    name: 'Nova',
    role: 'ARTILLERY',
    cost: 175,
    hp: 160,
    damage: 68,
    rate: 2.8,
    recharge: 7,
    color: '#c6a0ff',
    description: 'Explosive rounds damage enemies in nearby lanes.',
  },
  bastion: {
    name: 'Bastion',
    role: 'DEFENDER',
    cost: 75,
    hp: 950,
    damage: 0,
    rate: 0,
    recharge: 5,
    color: '#ff9378',
    description: 'Heavy armor buys your squad time. Place it out front.',
  },
  arc: {
    name: 'Arc',
    role: 'COIL GUNNER',
    cost: 150,
    hp: 165,
    damage: 34,
    rate: 1.55,
    recharge: 5,
    color: '#77e7ef',
    description:
      'Lightning bypasses shields and jumps to a second nearby alien, even across lanes.',
  },
  fuse: {
    name: 'Fuse',
    role: 'PROXIMITY MINE',
    cost: 50,
    hp: 70,
    damage: 210,
    rate: 3,
    recharge: 8,
    color: '#ffae68',
    description:
      'Arms in 3 seconds. An alien passing over it sets off one blast that reaches adjacent lanes.',
  },
  mender: {
    name: 'Mender',
    role: 'REPAIR DRONE',
    cost: 80,
    hp: 150,
    damage: 0,
    rate: 3,
    recharge: 5,
    color: '#83e8ba',
    description:
      'Repairs up to 34 health every 3 seconds. Place it directly beside a damaged robot.',
  },
};
export function isMissionSquad(squad: readonly BotKind[]) {
  return (
    squad.length === SQUAD_SIZE &&
    new Set(squad).size === SQUAD_SIZE &&
    squad.every((kind) => Object.hasOwn(BOTS, kind))
  );
}
export const ENEMIES: Record<
  EnemyKind,
  { hp: number; speed: number; damage: number; score: number; color: string }
> = {
  scout: { hp: 105, speed: 0.18, damage: 19, score: 50, color: '#be91ec' },
  runner: { hp: 70, speed: 0.34, damage: 14, score: 60, color: '#f794ae' },
  brute: { hp: 340, speed: 0.115, damage: 35, score: 120, color: '#be83d9' },
  spitter: { hp: 150, speed: 0.15, damage: 17, score: 90, color: '#86c6ad' },
  overlord: { hp: 1400, speed: 0.095, damage: 70, score: 600, color: '#ed8cb7' },
  vaulter: { hp: 115, speed: 0.23, damage: 18, score: 85, color: '#f0bc78' },
  shellback: { hp: 145, speed: 0.145, damage: 27, score: 105, color: '#78d8e5' },
  broodpod: { hp: 140, speed: 0.145, damage: 18, score: 85, color: '#b4d57c' },
};
// Each specialist has a reserved arrival in eligible waves, so the scouting report
// can promise its presence independently of the random lane and ordinary patrol rolls.
type Specialist = 'vaulter' | 'shellback' | 'broodpod';
const SPECIALIST_WAVES: readonly Partial<Record<Specialist, number>>[] = [
  { vaulter: 3 },
  { vaulter: 1, shellback: 2 },
  { broodpod: 2 },
  { shellback: 1, broodpod: 3 },
  { vaulter: 1, shellback: 2, broodpod: 3 },
];
const SURVIVAL_WAVES = { vaulter: 2, shellback: 3, broodpod: 4 };
const SPECIALISTS: readonly Specialist[] = ['vaulter', 'shellback', 'broodpod'];
function specialistWaves(sector: number, endless: boolean): Partial<Record<Specialist, number>> {
  return endless ? SURVIVAL_WAVES : SPECIALIST_WAVES[sector];
}
export function missionThreats(sector: number, endless: boolean): EnemyKind[] {
  const lineup: EnemyKind[] = ['scout', 'runner', 'brute'];
  if (sector >= 2 || endless) lineup.push('spitter');
  const schedule = specialistWaves(sector, endless);
  return [...lineup, ...SPECIALISTS.filter((kind) => schedule[kind] !== undefined), 'overlord'];
}
export const SECTORS = [
  {
    name: 'First contact',
    location: 'KEPLER-186F · GREENLINE',
    waves: 4,
    description: 'A strange signal. A quiet outpost. Hold the line.',
  },
  {
    name: 'Dust & echoes',
    location: 'KEPLER-186F · THE BADLANDS',
    waves: 5,
    description: 'Fast-moving signatures approach through the dust.',
  },
  {
    name: 'The hollow',
    location: 'KEPLER-186F · CRYSTAL BASIN',
    waves: 5,
    description: 'The swarm has learned to strike from a distance.',
  },
  {
    name: 'Iron horizon',
    location: 'KEPLER-186F · RELAY NINE',
    waves: 6,
    description: 'Heavy armor detected. Bring the big guns.',
  },
  {
    name: 'Last light',
    location: 'KEPLER-186F · THE NEST',
    waves: 6,
    description: 'One last stand. The Overlord is coming.',
  },
];
export interface Bot {
  id: number;
  kind: BotKind;
  row: number;
  col: number;
  hp: number;
  timer: number;
  flash: number;
}
export interface Enemy {
  id: number;
  kind: EnemyKind;
  row: number;
  x: number;
  hp: number;
  maxHp: number;
  slow: number;
  timer: number;
  flash: number;
  shield: number;
  vaulted: boolean;
  broodling: boolean;
}
export interface Link {
  fromX: number;
  fromRow: number;
  toX: number;
  toRow: number;
  kind: 'arc' | 'mender';
  life: number;
}
export interface Shot {
  id: number;
  row: number;
  x: number;
  damage: number;
  kind: BotKind | 'acid';
  speed: number;
}
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}
export interface Pickup {
  id: number;
  row: number;
  x: number;
  life: number;
  value: number;
}
export interface GameEvent {
  type:
    'shoot' | 'hit' | 'explode' | 'place' | 'energy' | 'wave' | 'breach' | 'win' | 'lose' | 'beam';
  kind?: string;
}
export interface Sweep {
  row: number;
  x: number;
}

export interface IncomingThreat {
  readonly row: number;
  readonly kind: EnemyKind | null;
}

export class Game {
  phase: Phase = 'playing';
  bots: Bot[] = [];
  enemies: Enemy[] = [];
  shots: Shot[] = [];
  particles: Particle[] = [];
  links: Link[] = [];
  pickups: Pickup[] = [];
  events: GameEvent[] = [];
  sweeps: Sweep[] = [];
  sweepers = [true, true, true, true, true];
  energy: number;
  lives = 5;
  score = 0;
  kills = 0;
  wave = 0;
  time = 0;
  intermission = 18;
  spawned = 0;
  spawnTotal = 0;
  spawnTimer = 0;
  beamCooldown = 0;
  readonly squad: readonly BotKind[];
  private cardTimers = new Map<BotKind, number>();
  private id = 0;
  private energyTimer = 0;
  private pickupTimer = 7;
  private seed: number;
  private nextSpawn: { kind: EnemyKind; warning: IncomingThreat } | null;
  readonly difficulty: CampaignDifficulty;
  constructor(
    public sector = 0,
    public endless = false,
    seed = Date.now(),
    difficulty: CampaignDifficulty = 'cadet',
    squad: readonly BotKind[] = STARTER_SQUAD,
  ) {
    if (!isMissionSquad(squad)) throw new RangeError('A mission requires five distinct robots.');
    this.squad = Object.freeze([...squad]);
    this.seed = seed >>> 0;
    this.difficulty = endless ? 'veteran' : difficulty;
    this.energy = startingEnergy(sector, this.difficulty);
    this.nextSpawn = this.chooseSpawn(1, 0);
  }
  random() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  get totalWaves() {
    return SECTORS[this.sector].waves;
  }
  get waveActive() {
    return this.intermission < 0;
  }
  get awaitingLaunch() {
    return this.difficulty === 'cadet' && this.sector === 0 && this.wave === 0;
  }
  get incomingThreat(): IncomingThreat | null {
    return this.nextSpawn?.warning ?? null;
  }
  private waveSize(wave: number) {
    return 5 + wave * 2 + this.sector * 2 - cadetAllowance(this.sector, this.difficulty);
  }
  private firstPatrol(wave: number) {
    return this.difficulty === 'cadet' && this.sector === 0 && wave === 1;
  }
  private chooseSpawn(wave: number, index: number) {
    const roll = this.random();
    let kind: EnemyKind = 'scout';
    if (wave >= 2 && roll < 0.3) kind = 'runner';
    if ((wave >= 3 || this.sector >= 1) && roll > 0.7) kind = 'brute';
    if ((this.sector >= 2 || (this.endless && wave >= 3)) && roll > 0.45 && roll < 0.7)
      kind = 'spitter';
    const specialist = SPECIALISTS.find((_, slot) => index === 2 + slot * 2);
    if (specialist && wave >= (specialistWaves(this.sector, this.endless)[specialist] ?? Infinity))
      kind = specialist;
    if (wave >= this.totalWaves && index === this.waveSize(wave) - 1) kind = 'overlord';
    const row = this.firstPatrol(wave) ? FIRST_PATROL[index] : Math.floor(this.random() * ROWS);
    return { kind, warning: { row, kind: this.difficulty === 'cadet' ? kind : null } };
  }
  private event(type: GameEvent['type'], kind?: string) {
    this.events.push({ type, kind });
  }
  drainEvents() {
    return this.events.splice(0);
  }
  cardCooldown(kind: BotKind) {
    return this.cardTimers.get(kind) ?? 0;
  }
  place(kind: BotKind, row: number, col: number): boolean {
    if (
      this.phase !== 'playing' ||
      !this.squad.includes(kind) ||
      this.cardCooldown(kind) > 0 ||
      !Number.isInteger(row) ||
      !Number.isInteger(col) ||
      row < 0 ||
      row >= ROWS ||
      col < 0 ||
      col >= COLS ||
      this.energy < BOTS[kind].cost ||
      this.bots.some((b) => b.row === row && b.col === col)
    )
      return false;
    this.energy -= BOTS[kind].cost;
    if (this.waveActive) this.cardTimers.set(kind, BOTS[kind].recharge);
    this.bots.push({
      id: ++this.id,
      kind,
      row,
      col,
      hp: BOTS[kind].hp,
      timer: kind === 'spark' || kind === 'fuse' || kind === 'mender' ? BOTS[kind].rate : 0.25,
      flash: this.awaitingLaunch ? 0 : 0.3,
    });
    if (!this.awaitingLaunch) this.burst(col + 0.5, row + 0.5, BOTS[kind].color, 15);
    this.event('place');
    return true;
  }
  recycle(row: number, col: number) {
    if (this.phase !== 'playing') return false;
    const bot = this.bots.find((b) => b.row === row && b.col === col);
    if (!bot) return false;
    this.energy += Math.floor((BOTS[bot.kind].cost * 0.5 * bot.hp) / BOTS[bot.kind].hp);
    this.bots = this.bots.filter((b) => b !== bot);
    if (!this.awaitingLaunch) this.burst(col + 0.5, row + 0.5, '#a8f570', 12);
    return true;
  }
  collect(id: number) {
    if (this.phase !== 'playing') return false;
    const p = this.pickups.find((p) => p.id === id);
    if (!p) return false;
    this.energy += p.value;
    this.pickups = this.pickups.filter((x) => x !== p);
    this.event('energy');
    this.burst(p.x, p.row + 0.5, '#ffcc66', 12);
    return true;
  }
  beam(row: number) {
    if (
      this.phase !== 'playing' ||
      this.awaitingLaunch ||
      this.beamCooldown > 0 ||
      row < 0 ||
      row >= ROWS
    )
      return false;
    this.beamCooldown = 42;
    for (const e of this.enemies.filter((e) => e.row === row)) {
      this.damage(e, 320);
      e.flash = 0.4;
    }
    for (let x = 0.2; x < 9.5; x += 0.25) this.burst(x, row + 0.5, '#8feaff', 3);
    this.event('beam');
    this.removeDead();
    return true;
  }
  startWave() {
    if (this.phase !== 'playing' || this.waveActive) return false;
    this.wave++;
    this.intermission = -1;
    this.spawned = 0;
    this.spawnTotal = this.waveSize(this.wave);
    this.spawnTimer = 1.5;
    this.event('wave');
    return true;
  }
  spawn(kind: EnemyKind, row: number, x = 9.6, broodling = false) {
    const scale = 1 + this.sector * 0.18 + Math.max(0, this.wave - 4) * 0.1;
    const hp = (broodling ? 42 : ENEMIES[kind].hp) * scale;
    const enemy: Enemy = {
      id: ++this.id,
      kind,
      row,
      x,
      hp,
      maxHp: hp,
      slow: 0,
      timer: 0.6,
      flash: 0,
      shield: kind === 'shellback' ? 120 * scale : 0,
      vaulted: false,
      broodling,
    };
    this.enemies.push(enemy);
    return enemy;
  }
  burst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const angle = this.random() * Math.PI * 2;
      const speed = 0.3 + this.random() * 1.7;
      const life = 0.25 + this.random() * 0.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life,
        max: life,
        size: 2 + this.random() * 4,
      });
    }
    if (this.particles.length > 600) this.particles.splice(0, this.particles.length - 600);
  }
  private removeDead() {
    for (const e of this.enemies.filter((e) => e.hp <= 0)) {
      this.score += e.broodling ? 20 : ENEMIES[e.kind].score;
      this.kills++;
      this.energy += e.kind === 'overlord' ? 100 : e.broodling ? 3 : 8;
      if (e.kind === 'broodpod' && e.x >= 0) {
        this.spawn('scout', e.row, e.x + 0.25, true);
        this.spawn('scout', e.row, e.x + 0.65, true);
      }
      this.burst(e.x, e.row + 0.5, ENEMIES[e.kind].color, e.kind === 'overlord' ? 45 : 18);
      this.event('explode');
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0);
    for (const b of this.bots.filter((b) => b.hp <= 0))
      this.burst(b.col + 0.5, b.row + 0.5, '#b6ced2', 20);
    this.bots = this.bots.filter((b) => b.hp > 0);
  }
  private damage(enemy: Enemy, amount: number, pierce = false) {
    const absorbed = pierce ? 0 : Math.min(enemy.shield, amount);
    enemy.shield -= absorbed;
    enemy.hp -= amount - absorbed;
    enemy.flash = 0.18;
  }
  private repair(bot: Bot) {
    let target: Bot | undefined;
    let greatestLoss = 0;
    for (const ally of this.bots) {
      const missing = BOTS[ally.kind].hp - ally.hp;
      if (
        ally.hp > 0 &&
        Math.abs(ally.row - bot.row) + Math.abs(ally.col - bot.col) === 1 &&
        missing > greatestLoss
      ) {
        target = ally;
        greatestLoss = missing;
      }
    }
    if (!target) return;
    target.hp += Math.min(34, greatestLoss);
    bot.timer = BOTS.mender.rate;
    bot.flash = 0.3;
    this.links.push({
      kind: 'mender',
      fromX: bot.col + 0.5,
      fromRow: bot.row,
      toX: target.col + 0.5,
      toRow: target.row,
      life: 0.25,
    });
  }
  private detonate(bot: Bot) {
    const center = bot.col + 0.5;
    if (!this.enemies.some((e) => e.hp > 0 && e.row === bot.row && Math.abs(e.x - center) <= 0.65))
      return;
    for (const enemy of this.enemies)
      if (Math.hypot(enemy.x - center, enemy.row - bot.row) < 1.4)
        this.damage(enemy, BOTS.fuse.damage);
    bot.hp = 0;
    this.burst(center, bot.row + 0.5, BOTS.fuse.color, 28);
    this.event('explode');
  }
  private fireArc(bot: Bot, primary: Enemy) {
    this.damage(primary, BOTS.arc.damage, true);
    this.links.push({
      kind: 'arc',
      fromX: bot.col + 0.5,
      fromRow: bot.row,
      toX: primary.x,
      toRow: primary.row,
      life: 0.18,
    });
    let nearest: Enemy | undefined;
    let distance = 1.6;
    for (const enemy of this.enemies) {
      const gap = Math.hypot(primary.x - enemy.x, primary.row - enemy.row);
      if (enemy !== primary && enemy.hp > 0 && gap < distance) {
        nearest = enemy;
        distance = gap;
      }
    }
    if (!nearest) return;
    this.damage(nearest, 20, true);
    this.links.push({
      kind: 'arc',
      fromX: primary.x,
      fromRow: primary.row,
      toX: nearest.x,
      toRow: nearest.row,
      life: 0.18,
    });
  }
  update(dt: number) {
    if (this.phase !== 'playing' || this.awaitingLaunch) return;
    dt = Math.min(Math.max(dt, 0), 0.1);
    this.time += dt;
    this.beamCooldown = Math.max(0, this.beamCooldown - dt);
    for (const [kind, time] of this.cardTimers) {
      if (time <= dt) this.cardTimers.delete(kind);
      else this.cardTimers.set(kind, time - dt);
    }
    for (const link of this.links) link.life -= dt;
    this.links = this.links.filter((link) => link.life > 0);
    this.energyTimer += dt;
    if (this.energyTimer >= 1) {
      this.energy += 3;
      this.energyTimer -= 1;
    }
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      this.pickupTimer = 10;
      this.pickups.push({
        id: ++this.id,
        row: Math.floor(this.random() * ROWS),
        x: 1 + this.random() * 6.5,
        life: 15,
        value: 35,
      });
    }
    for (const p of this.pickups) p.life -= dt;
    this.pickups = this.pickups.filter((p) => p.life > 0);
    if (!this.waveActive) {
      this.intermission -= dt;
      if (this.intermission <= 0) {
        this.intermission = 0;
        this.startWave();
      }
    } else if (this.nextSpawn && this.spawned < this.spawnTotal) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawn(this.nextSpawn.kind, this.nextSpawn.warning.row);
        this.spawned++;
        this.nextSpawn =
          this.spawned < this.spawnTotal ? this.chooseSpawn(this.wave, this.spawned) : null;
        this.spawnTimer = this.firstPatrol(this.wave)
          ? 5
          : Math.max(1.1, 3.7 - this.wave * 0.2 - this.sector * 0.15);
      }
    }
    for (const b of this.bots) {
      b.timer -= dt;
      b.flash = Math.max(0, b.flash - dt);
      if (b.kind === 'spark' && b.timer <= 0) {
        this.energy += 25;
        b.timer = 8;
        b.flash = 0.6;
        this.burst(b.col + 0.5, b.row + 0.3, '#ffcc66', 8);
        this.event('energy');
      }
      if (b.timer > 0 || b.hp <= 0) continue;
      if (b.kind === 'mender') this.repair(b);
      if (b.kind === 'fuse') {
        this.detonate(b);
        continue;
      }
      if (!BOTS[b.kind].damage) continue;
      let nearest: Enemy | undefined;
      for (const enemy of this.enemies) {
        if (
          enemy.hp > 0 &&
          enemy.row === b.row &&
          enemy.x > b.col + 0.2 &&
          enemy.x < 10.1 &&
          (!nearest || enemy.x < nearest.x)
        )
          nearest = enemy;
      }
      if (!nearest) continue;
      if (b.kind === 'arc') this.fireArc(b, nearest);
      else
        this.shots.push({
          id: ++this.id,
          row: b.row,
          // A robot placed on an approaching enemy can extend its muzzle past the hitbox.
          x: Math.min(b.col + 0.9, nearest.x + ENEMY_HIT_RADIUS),
          kind: b.kind,
          damage: BOTS[b.kind].damage,
          speed: b.kind === 'nova' ? 3.7 : 6,
        });
      b.timer = BOTS[b.kind].rate;
      b.flash = 0.18;
      this.event('shoot', b.kind);
    }
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      e.slow = Math.max(0, e.slow - dt);
      e.flash = Math.max(0, e.flash - dt);
      e.timer -= dt;
      const blocking = this.bots
        .filter(
          (b) =>
            b.hp > 0 &&
            b.kind !== 'fuse' &&
            b.row === e.row &&
            b.col + 0.5 <= e.x + 0.4 &&
            e.x - (b.col + 0.5) < (e.kind === 'spitter' ? 3.2 : 0.65),
        )
        .sort((a, b) => b.col - a.col)[0];
      if (blocking && e.kind === 'vaulter' && !e.vaulted) {
        e.vaulted = true;
        e.x = blocking.col - 0.05;
        this.burst(e.x + 0.3, e.row + 0.6, ENEMIES.vaulter.color, 8);
      } else if (blocking) {
        if (e.timer <= 0) {
          e.timer = e.kind === 'spitter' ? 1.8 : 0.9;
          if (e.kind === 'spitter')
            this.shots.push({
              id: ++this.id,
              row: e.row,
              // An overlapping defender must still intercept the left-moving shot.
              x: Math.max(e.x - 0.3, blocking.col + BOT_HIT_INSET),
              kind: 'acid',
              damage: ENEMIES[e.kind].damage,
              speed: -3,
            });
          else {
            blocking.hp -= ENEMIES[e.kind].damage;
            blocking.flash = 0.18;
            this.event('hit');
          }
        }
      } else e.x -= (e.broodling ? 0.27 : ENEMIES[e.kind].speed) * (e.slow > 0 ? 0.45 : 1) * dt;
      if (e.x < -0.1) {
        if (this.sweepers[e.row]) {
          this.sweepers[e.row] = false;
          this.sweeps.push({ row: e.row, x: -0.3 });
          this.event('beam');
        } else {
          this.lives = Math.max(0, this.lives - (e.kind === 'overlord' ? 3 : 1));
          this.event('breach');
          this.enemies = this.enemies.filter((enemy) => enemy !== e);
        }
        e.hp = 0;
      }
    }
    for (const sweep of this.sweeps) {
      sweep.x += dt * 7;
      for (const e of this.enemies)
        if (e.row === sweep.row && Math.abs(e.x - sweep.x) < 0.8) e.hp = 0;
    }
    this.sweeps = this.sweeps.filter((s) => s.x < 11);
    for (const s of this.shots) {
      const oldX = s.x;
      s.x += s.speed * dt;
      if (s.kind === 'acid') {
        const b = this.bots
          .filter(
            (b) =>
              b.row === s.row && b.col + 1 - BOT_HIT_INSET >= s.x && b.col + BOT_HIT_INSET <= oldX,
          )
          .sort((a, b) => b.col - a.col)[0];
        if (b) {
          b.hp -= s.damage;
          b.flash = 0.2;
          s.x = -10;
        }
        continue;
      }
      const e = this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            e.row === s.row &&
            e.x + ENEMY_HIT_RADIUS >= oldX &&
            e.x - ENEMY_HIT_RADIUS <= s.x,
        )
        .sort((a, b) => a.x - b.x)[0];
      if (e) {
        if (s.kind === 'nova') {
          for (const target of this.enemies)
            if (Math.hypot(target.x - e.x, target.row - e.row) < 1.35) {
              this.damage(target, s.damage);
            }
          this.burst(e.x, e.row + 0.5, BOTS.nova.color, 24);
        } else {
          this.damage(e, s.damage);
          e.flash = 0.13;
          if (s.kind === 'frost') e.slow = 3;
          this.burst(e.x, e.row + 0.5, BOTS[s.kind].color, 5);
        }
        s.x = 20;
        this.event('hit');
      }
    }
    this.shots = this.shots.filter((s) => s.x > -1 && s.x < 11);
    this.removeDead();
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.8 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    if (this.lives <= 0) {
      this.nextSpawn = null;
      this.phase = 'lost';
      this.event('lose');
    } else if (this.waveActive && this.spawned >= this.spawnTotal && !this.enemies.length) {
      if (!this.endless && this.wave >= this.totalWaves) {
        this.nextSpawn = null;
        this.phase = 'won';
        this.score += this.lives * 250;
        this.event('win');
      } else {
        this.nextSpawn = this.chooseSpawn(this.wave + 1, 0);
        this.intermission = 12;
        this.cardTimers.clear();
        this.energy += 75;
        this.score += 100;
      }
    }
  }
}
