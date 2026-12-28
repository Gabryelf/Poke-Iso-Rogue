import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  PanResponder,
} from 'react-native';
import { useGame } from '../context/GameContext';
import {
  worldToScreen,
  getDepth,
  HEX_OFFSETS,
  Camera,
  Direction,
  directionFromScreenVector,
  tileHash,
} from '../utils/iso';
import { AnimatedSprite } from '../components/AnimatedSprite';
import {
  getHeroFrames,
  getPokemonFrames,
  getEnemyFrames,
  DECOR_SPRITES,
  DECOR_NAMES,
} from '../utils/spriteLoader';

interface Decor {
  key: string;
  wx: number;
  wy: number;
  sprite: any;
  size: number;
}

function generateDecor(seed: number): Decor[] {
  const result: Decor[] = [];
  const RANGE = 12;
  for (let x = -RANGE; x <= RANGE; x++) {
    for (let y = -RANGE; y <= RANGE; y++) {
      const h = tileHash(x + seed, y - seed);
      if (h % 100 < 8) {
        const kind = DECOR_NAMES[h % DECOR_NAMES.length];
        const sprite = DECOR_SPRITES[kind];
        if (!sprite) continue; // PNG нет — пропускаем
        const size = kind.startsWith('tree') ? 96 : 48;
        result.push({
          key: `decor-${x}-${y}`,
          wx: x + 0.5,
          wy: y + 0.5,
          sprite,
          size,
        });
      }
    }
  }
  return result;
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const SPRITE_SIZE = 64;
const HERO_SPEED = 4.4;
const HERO_MAX_HP = 100;
const ATTACK_COOLDOWN = 0.5;

// Покемоны
const PET_ATTACK_RANGE = 4.0;
const PET_ATTACK_CD = 0.8;
const PET_ATTACK_DMG = 12;
const PET_ENERGY_COST = 15;
const PET_ENERGY_REGEN = 4; // в секунду
const PET_TIRED_THRESHOLD = 30; // % — ниже — уходит в покебол

// Враги
interface EnemyType {
  name: string;
  hp: number;
  speed: number;
  damage: number;
  color: string;
  xp: number;
}

const ENEMY_TYPES: EnemyType[] = [
  { name: 'Слабый', hp: 60, speed: 1.4, damage: 5, color: '#8B00FF', xp: 10 },
  { name: 'Танк', hp: 140, speed: 0.7, damage: 15, color: '#4B0082', xp: 25 },
];

// Волны
const WAVE_SIZES = [3, 5, 7, 9, 12];
const WAVE_PAUSE = 5; // секунд между волнами

interface Enemy {
  id: string;
  wx: number;
  wy: number;
  hp: number;
  maxHp: number;
  typeIdx: number;
  attackCd: number;
}

interface LootItem {
  id: string;
  wx: number;
  wy: number;
  kind: 'pokeball' | 'food';
  value: number;
}

export function BattleScreen() {
  const { state, exitBattle, addPokeballs, addKills, updatePokemonEnergy } = useGame();
  const decor = useMemo(() => generateDecor(Date.now() % 10000), []);

  // === Состояние ===
  const [hero, setHero] = useState({ wx: 0, wy: 0, hp: HERO_MAX_HP, xp: 0, level: 1 });
  const [facing, setFacing] = useState<Direction>('down');
  const [moving, setMoving] = useState(false);

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [loot, setLoot] = useState<LootItem[]>([]);
  const [wave, setWave] = useState(0);
  const [wavePauseTimer, setWavePauseTimer] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  // Энергия покемонов (локальная копия, синхронизируется с контекстом по выходу)
  const [petEnergy, setPetEnergy] = useState<Record<string, number>>({});
  

  const heroRef = useRef(hero);
  heroRef.current = hero;
  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;
  const lootRef = useRef(loot);
  lootRef.current = loot;
  const petEnergyRef = useRef(petEnergy);
  petEnergyRef.current = petEnergy;
  const gameOverRef = useRef(gameOver);
  gameOverRef.current = gameOver;
  const idCounterRef = useRef(1);
  const waveRef = useRef(0);
  waveRef.current = wave;
  const wavePauseRef = useRef(0);
  wavePauseRef.current = wavePauseTimer;

  // Инициализация энергии покемонов из коллекции
  useEffect(() => {
    const init: Record<string, number> = {};
    state.team.forEach(s => {
      if (s.pokemonId) {
        const pk = state.collection.find(p => p.id === s.pokemonId);
        if (pk) init[pk.id] = pk.energy;
      }
    });
    setPetEnergy(init);
    // Запуск первой волны
    spawnWave(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // === Спавн волны ===
  const spawnWave = (waveNumber: number) => {
    const size = WAVE_SIZES[Math.min(waveNumber - 1, WAVE_SIZES.length - 1)];
    const newEnemies: Enemy[] = [];
    const cx = heroRef.current.wx;
    const cy = heroRef.current.wy;

    for (let i = 0; i < size; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 5 + Math.random() * 3;
      const typeIdx = Math.random() < 0.3 ? 1 : 0; // 30% танков
      const t = ENEMY_TYPES[typeIdx];
      newEnemies.push({
        id: `e${idCounterRef.current++}`,
        wx: cx + Math.cos(angle) * radius,
        wy: cy + Math.sin(angle) * radius,
        hp: t.hp,
        maxHp: t.hp,
        typeIdx,
        attackCd: 0,
      });
    }
    setEnemies(prev => [...prev, ...newEnemies]);
    setWave(waveNumber);
    setWavePauseTimer(0);
  };

  // === Игровой цикл ===
  useEffect(() => {
    let rafId: number;
    let last = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min(now - last, 50) / 1000;
      last = now;

      if (gameOverRef.current) {
        rafId = requestAnimationFrame(loop);
        return;
      }

      // Враги
      setEnemies(prev => {
        const updated = prev.map(e => {
          const t = ENEMY_TYPES[e.typeIdx];
          const dx = heroRef.current.wx - e.wx;
          const dy = heroRef.current.wy - e.wy;
          const dist = Math.hypot(dx, dy) || 1;
          let nx = e.wx;
          let ny = e.wy;
          let cd = e.attackCd;

          const range = t.name === 'Танк' ? 1.5 : 1.2;
          if (dist > range) {
            nx = e.wx + (dx / dist) * t.speed * dt;
            ny = e.wy + (dy / dist) * t.speed * dt;
          } else {
            cd -= dt;
            if (cd <= 0) {
              cd = 1.5;
              setHero(h => {
                const newHp = Math.max(0, h.hp - t.damage);
                if (newHp <= 0) setGameOver(true);
                return { ...h, hp: newHp };
              });
            }
          }
          return { ...e, wx: nx, wy: ny, attackCd: cd };
        });

        // Проверка смерти
        const alive = updated.filter(e => e.hp > 0);
        const killed = updated.length - alive.length;
        if (killed > 0) {
          // Дроп лута
          for (let i = 0; i < killed; i++) {
            if (Math.random() < 0.3) {
              const kind = Math.random() < 0.5 ? 'pokeball' : 'food';
              setLoot(prevL => [
                ...prevL,
                {
                  id: `l${idCounterRef.current++}`,
                  wx: heroRef.current.wx + (Math.random() - 0.5) * 4,
                  wy: heroRef.current.wy + (Math.random() - 0.5) * 4,
                  kind,
                  value: 1,
                },
              ]);
            }
          }
          // Опыт
          setHero(h => {
            const xpGain = killed * 10;
            const newXp = h.xp + xpGain;
            const needed = h.level * 50;
            if (newXp >= needed) {
              return { ...h, xp: newXp - needed, level: h.level + 1, hp: Math.min(HERO_MAX_HP, h.hp + 20) };
            }
            return { ...h, xp: newXp };
          });
          addKills(killed);
        }
        return alive;
      });

      // Лут — подбор при подходе
      setLoot(prev => {
        const picked: LootItem[] = [];
        const remaining: LootItem[] = [];
        for (const l of prev) {
          const dx = heroRef.current.wx - l.wx;
          const dy = heroRef.current.wy - l.wy;
          if (Math.hypot(dx, dy) < 1.0) {
            picked.push(l);
          } else {
            remaining.push(l);
          }
        }
        if (picked.length > 0) {
          const balls = picked.filter(p => p.kind === 'pokeball').reduce((s, p) => s + p.value, 0);
          if (balls > 0) addPokeballs(balls);
        }
        return remaining;
      });

      // Авто-атака покемонов
      if (state.team.some(s => s.pokemonId)) {
        const cx = heroRef.current.wx;
        const cy = heroRef.current.wy;

        state.team.forEach((slot, slotIdx) => {
          if (!slot.pokemonId) return;
          const pk = state.collection.find(p => p.id === slot.pokemonId);
          if (!pk) return;
          const off = HEX_OFFSETS[slotIdx];
          const px = cx + off.dx;
          const py = cy + off.dy;
          const energy = petEnergyRef.current[pk.id] ?? 100;

          if (energy < PET_TIRED_THRESHOLD) {
            // Восстановление
            setPetEnergy(e => ({ ...e, [pk.id]: Math.min(100, (e[pk.id] ?? 0) + PET_ENERGY_REGEN * dt) }));
            return;
          }

          // Ищем ближайшего врага в радиусе
          const targets = enemiesRef.current.filter(e => {
            const d = Math.hypot(e.wx - px, e.wy - py);
            return d < PET_ATTACK_RANGE;
          });
          if (targets.length === 0) {
            // Нет цели — регенерируем
            setPetEnergy(e => ({ ...e, [pk.id]: Math.min(100, (e[pk.id] ?? 0) + PET_ENERGY_REGEN * dt) }));
            return;
          }

          // Атака (по кулдауну через таймстамп)
          const lastAttackKey = `_last_${pk.id}`;
          const nowMs = Date.now();
          const lastAttack = (petEnergyRef.current as any)[lastAttackKey] ?? 0;
          if (nowMs - lastAttack > PET_ATTACK_CD * 1000) {
            const closest = targets.reduce((a, b) =>
              Math.hypot(a.wx - px, a.wy - py) < Math.hypot(b.wx - px, b.wy - py) ? a : b
            );
            setEnemies(prevE =>
              prevE.map(e => (e.id === closest.id ? { ...e, hp: e.hp - PET_ATTACK_DMG } : e))
            );
            const newEnergy = Math.max(0, energy - PET_ENERGY_COST);
            setPetEnergy(e => ({ ...e, [pk.id]: newEnergy }));
            (petEnergyRef.current as any)[lastAttackKey] = nowMs;
          } else {
            // Между атаками — регенерируем
            setPetEnergy(e => ({ ...e, [pk.id]: Math.min(100, (e[pk.id] ?? 0) + PET_ENERGY_REGEN * dt) }));
          }
        });
      }

      // Пауза между волнами
      if (wavePauseRef.current > 0) {
        const newTimer = wavePauseRef.current - dt;
        setWavePauseTimer(newTimer);
        if (newTimer <= 0) {
          spawnWave(waveRef.current + 1);
        }
      } else if (enemiesRef.current.length === 0 && waveRef.current > 0) {
        // Все враги мертвы — пауза до следующей волны
        setWavePauseTimer(WAVE_PAUSE);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // === Управление ===
  const prevGestureRef = useRef({ dx: 0, dy: 0 });
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        const prev = prevGestureRef.current;
        const dxScreen = g.dx - prev.dx;
        const dyScreen = g.dy - prev.dy;
        prevGestureRef.current = { dx: g.dx, dy: g.dy };

        const len = Math.hypot(dxScreen, dyScreen);
        if (len < 0.5) return;

        setFacing(directionFromScreenVector(dxScreen, dyScreen));
        setMoving(true);

        const wx = dxScreen * 0.5 + dyScreen;
        const wy = dyScreen - dxScreen * 0.5;
        const norm = Math.hypot(wx, wy) || 1;
        const factor = Math.min(len / 15, 2.0);
        const step = HERO_SPEED * 0.016 * factor;
        setHero(h => ({
          ...h,
          wx: h.wx + (wx / norm) * step,
          wy: h.wy + (wy / norm) * step,
        }));
      },
      onPanResponderRelease: () => {
        prevGestureRef.current = { dx: 0, dy: 0 };
        setMoving(false);
      },
    })
  ).current;

  // === Ручная атака (тап по врагу) ===
  const lastManualAttackRef = useRef(0);
  const handleEnemyPress = (enemyId: string) => {
    const now = Date.now();
    if (now - lastManualAttackRef.current < ATTACK_COOLDOWN * 1000) return;
    lastManualAttackRef.current = now;

    setEnemies(prev =>
      prev
        .map(e => (e.id === enemyId ? { ...e, hp: e.hp - 15 } : e))
        .filter(e => e.hp > 0)
    );
  };

  // === Рендер ===
  const camera: Camera = { cx: hero.wx, cy: hero.wy };
  const heroState: 'idle' | 'run' = moving ? 'run' : 'idle';
  const heroFrames = getHeroFrames(state.selectedCharacter ?? 'ash', heroState, facing);

  const teamPokemon = useMemo(
    () =>
      state.team
        .map((s, i) => ({ slot: i, id: s.pokemonId }))
        .filter(x => x.id !== null),
    [state.team]
  );

  interface Renderable {
    key: string;
    wx: number;
    wy: number;
    depth: number;
    node: React.ReactNode;
  }
  const renderables: Renderable[] = [];

  // Декорации
for (const d of decor) {
  const dist = Math.hypot(d.wx - hero.wx, d.wy - hero.wy);
  if (dist > 14) continue;
  renderables.push({
    key: d.key,
    wx: d.wx,
    wy: d.wy,
    depth: getDepth(d.wx, d.wy),
    node: (
      <AnimatedSprite
        frames={[d.sprite]}
        size={d.size}
        fallbackColor="transparent"
        paused
      />
    ),
  });
}

  // Герой
  renderables.push({
    key: 'hero',
    wx: hero.wx,
    wy: hero.wy,
    depth: getDepth(hero.wx, hero.wy) + 0.1,
    node: (
      <AnimatedSprite
        frames={heroFrames}
        fps={heroState === 'run' ? 10 : 6}
        size={SPRITE_SIZE}
        fallbackColor="#E3350D"
        label="Эш"
      />
    ),
  });

  // Спутники
  for (const { slot, id } of teamPokemon) {
    const pk = state.collection.find(p => p.id === id!);
    if (!pk) continue;
    const off = HEX_OFFSETS[slot];
    const wx = hero.wx + off.dx;
    const wy = hero.wy + off.dy;
    const energy = petEnergy[pk.id] ?? 100;
    const tired = energy < PET_TIRED_THRESHOLD;
    const frames = getPokemonFrames(pk.id, moving ? 'run' : 'idle');

    renderables.push({
      key: `pet-${pk.id}`,
      wx,
      wy,
      depth: getDepth(wx, wy),
      node: (
        <View style={{ alignItems: 'center' }}>
          <AnimatedSprite
            frames={frames}
            fps={moving ? 10 : 6}
            size={SPRITE_SIZE - 8}
            fallbackColor={tired ? '#555' : pk.color}
            label={tired ? '...' : pk.name.slice(0, 4)}
          />
          {/* Полоска энергии */}
          <View style={styles.energyBar}>
            <View
              style={[
                styles.energyFill,
                {
                  width: `${energy}%`,
                  backgroundColor: tired ? '#555' : energy > 60 ? '#4CAF50' : '#FF9800',
                },
              ]}
            />
          </View>
        </View>
      ),
    });
  }

  // Враги
  for (const e of enemies) {
    const t = ENEMY_TYPES[e.typeIdx];
    const frames = getEnemyFrames('run');
    renderables.push({
      key: e.id,
      wx: e.wx,
      wy: e.wy,
      depth: getDepth(e.wx, e.wy),
      node: (
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity onPress={() => handleEnemyPress(e.id)} activeOpacity={0.8}>
            <AnimatedSprite
              frames={frames}
              fps={8}
              size={t.name === 'Танк' ? SPRITE_SIZE + 8 : SPRITE_SIZE}
              fallbackColor={t.color}
              label={t.name}
            />
          </TouchableOpacity>
          <View style={styles.hpBar}>
            <View style={[styles.hpFill, { width: `${(e.hp / e.maxHp) * 100}%` }]} />
          </View>
        </View>
      ),
    });
  }

  // Лут
  for (const l of loot) {
    renderables.push({
      key: l.id,
      wx: l.wx,
      wy: l.wy,
      depth: getDepth(l.wx, l.wy) + 0.05,
      node: (
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: l.kind === 'pokeball' ? '#E3350D' : '#8BC34A',
            borderWidth: 2,
            borderColor: '#fff',
          }}
        />
      ),
    });
  }

  renderables.sort((a, b) => a.depth - b.depth);

  const xpNeeded = hero.level * 50;

  return (
    <View style={styles.container}>
      <IsoFloor camera={camera} />

      <View style={styles.world} {...panResponder.panHandlers}>
        {renderables.map(r => {
          const { sx, sy } = worldToScreen(r.wx, r.wy, camera, SCREEN_W, SCREEN_H);
          return (
            <View
              key={r.key}
              style={{
                position: 'absolute',
                left: sx - SPRITE_SIZE / 2,
                top: sy - SPRITE_SIZE / 2,
                width: SPRITE_SIZE,
                height: SPRITE_SIZE,
                alignItems: 'center',
                justifyContent: 'center',
              }}
              pointerEvents="box-none"
            >
              {r.node}
            </View>
          );
        })}
      </View>

      {/* HUD */}
      <View style={styles.hud} pointerEvents="none">
        <View style={styles.hudRow}>
          <Text style={styles.hudText}>HP: {hero.hp}/{HERO_MAX_HP}</Text>
          <Text style={styles.hudText}>Ур. {hero.level}</Text>
        </View>
        <View style={styles.hudRow}>
          <Text style={styles.hudText}>Волна: {wave}</Text>
          <Text style={styles.hudText}>Врагов: {enemies.length}</Text>
          <Text style={styles.hudText}>Покебаксы: {state.pokeballs}</Text>
        </View>
        <View style={styles.xpBar}>
          <View style={[styles.xpFill, { width: `${Math.min(100, (hero.xp / xpNeeded) * 100)}%` }]} />
        </View>
        {wavePauseTimer > 0 && (
          <Text style={styles.waveTimer}>Следующая волна через {Math.ceil(wavePauseTimer)}с</Text>
        )}
      </View>

      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <Text style={styles.gameOverText}>Поражение</Text>
          <Text style={styles.gameOverSub}>Волна: {wave} · Убито: {state.totalKills}</Text>
          <TouchableOpacity style={styles.exitButton} onPress={exitBattle}>
            <Text style={styles.exitText}>Выйти в лобби</Text>
          </TouchableOpacity>
        </View>
      )}

      {!gameOver && (
        <TouchableOpacity style={styles.exitButtonSmall} onPress={exitBattle}>
          <Text style={styles.exitTextSmall}>Выйти</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// === Процедурный пол ===
function IsoFloor({ camera }: { camera: Camera }) {
  const RANGE_X = Math.ceil(SCREEN_W / 64) + 12;
  const RANGE_Y = Math.ceil(SCREEN_H / 32) + 12;
  const cxRound = Math.round(camera.cx);
  const cyRound = Math.round(camera.cy);
  const tiles: React.ReactNode[] = [];

  for (let x = cxRound - RANGE_X; x <= cxRound + RANGE_X; x++) {
    for (let y = cyRound - RANGE_Y; y <= cyRound + RANGE_Y; y++) {
      const { sx, sy } = worldToScreen(x, y, camera, SCREEN_W, SCREEN_H);
      if (sx < -64 || sx > SCREEN_W + 64 || sy < -32 || sy > SCREEN_H + 32) continue;
      const h = tileHash(x, y);
      const color = h % 3 === 0 ? '#2d5a2d' : h % 3 === 1 ? '#336633' : '#3a733a';
      tiles.push(
        <View
          key={`${x}-${y}`}
          style={{
            position: 'absolute',
            left: sx,
            top: sy - 16,
            width: 64,
            height: 32,
            backgroundColor: color,
          }}
        />
      );
    }
  }
  return <View style={StyleSheet.absoluteFill} pointerEvents="none">{tiles}</View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d1a' },
  world: { ...StyleSheet.absoluteFillObject },
  hud: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    padding: 8,
  },
  hudRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  hudText: { color: '#fff', fontSize: 13 },
  xpBar: { height: 6, backgroundColor: '#333', borderRadius: 3, overflow: 'hidden', marginTop: 4 },
  xpFill: { height: 6, backgroundColor: '#FFD700' },
  waveTimer: { color: '#FFD700', fontSize: 13, textAlign: 'center', marginTop: 6 },
  hpBar: {
    width: 48,
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    marginTop: 2,
    overflow: 'hidden',
  },
  hpFill: { height: 6, backgroundColor: '#E3350D' },
  energyBar: {
    width: 40,
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginTop: 2,
    overflow: 'hidden',
  },
  energyFill: { height: 4 },
  exitButton: {
    backgroundColor: '#E3350D',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
    paddingHorizontal: 32,
  },
  exitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  exitButtonSmall: {
    position: 'absolute',
    top: 130,
    right: 16,
    backgroundColor: '#E3350D',
    padding: 8,
    borderRadius: 8,
  },
  exitTextSmall: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  gameOverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverText: { color: '#E3350D', fontSize: 42, fontWeight: 'bold' },
  gameOverSub: { color: '#aaa', fontSize: 16, marginTop: 8 },
});