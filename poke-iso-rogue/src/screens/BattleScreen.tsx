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
} from '../utils/iso';
import { SpriteOrFallback } from '../components/Sprites';
import { getHeroSprite, getPokemonSprite, getEnemySprite, getProjectileSprite } from '../utils/spriteLoader';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const SPRITE_SIZE = 64;       // размер спрайта на экране
const HERO_SPEED = 2.2;       // мировых единиц в секунду
const ENEMY_SPEED = 1.0;
const ATTACK_COOLDOWN = 0.6;  // сек между выстрелами героя
const ENEMY_ATTACK_CD = 1.2;  // сек
const ENEMY_ATTACK_RANGE = 1.6;
const ENEMY_ATTACK_DMG = 10;
const HERO_MAX_HP = 100;
const ENEMY_MAX_HP = 100;
const PROJECTILE_SPEED = 8.0; // мировых единиц в секунду

interface Enemy {
  id: string;
  wx: number;
  wy: number;
  hp: number;
  attackCd: number;
}

interface Projectile {
  id: string;
  wx: number;
  wy: number;
  targetId: string;
}

export function BattleScreen() {
  const { state, exitBattle } = useGame();

  // === Состояние ===
  const [hero, setHero] = useState({ wx: 0, wy: 0, hp: HERO_MAX_HP });
  const [facing, setFacing] = useState<Direction>('down');
  const [moving, setMoving] = useState(false);
  const [attackAnimUntil, setAttackAnimUntil] = useState(0);

  const [enemies, setEnemies] = useState<Enemy[]>([
    { id: 'e1', wx: 4, wy: 4, hp: ENEMY_MAX_HP, attackCd: 0 },
  ]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [gameOver, setGameOver] = useState(false);

  // === Рефы для игрового цикла (чтобы не пересоздавать RAF) ===
  const heroRef = useRef(hero);
  heroRef.current = hero;
  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;
  const projRef = useRef(projectiles);
  projRef.current = projectiles;
  const lastAttackRef = useRef(0);
  const idCounterRef = useRef(1);
  const gameOverRef = useRef(gameOver);
  gameOverRef.current = gameOver;

  // === Игровой цикл =====================================================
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

      // --- Враги: движение к герою + атака ---
      setEnemies(prev =>
        prev.map(e => {
          const dx = heroRef.current.wx - e.wx;
          const dy = heroRef.current.wy - e.wy;
          const dist = Math.hypot(dx, dy) || 1;

          let nx = e.wx;
          let ny = e.wy;
          let cd = e.attackCd;

          if (dist > ENEMY_ATTACK_RANGE) {
            nx = e.wx + (dx / dist) * ENEMY_SPEED * dt;
            ny = e.wy + (dy / dist) * ENEMY_SPEED * dt;
          } else {
            // В зоне атаки — бьёт по кулдауну
            cd -= dt;
            if (cd <= 0) {
              cd = ENEMY_ATTACK_CD;
              setHero(h => {
                const newHp = Math.max(0, h.hp - ENEMY_ATTACK_DMG);
                if (newHp <= 0) setGameOver(true);
                return { ...h, hp: newHp };
              });
            }
          }
          return { ...e, wx: nx, wy: ny, attackCd: cd };
        })
      );

      // --- Снаряды: летят к цели ---
      setProjectiles(prev => {
        const survivors: Projectile[] = [];
        const damageMap: Record<string, number> = {};

        for (const p of prev) {
          const target = enemiesRef.current.find(e => e.id === p.targetId);
          if (!target) continue; // цель исчезла — снаряд пропадает

          const dx = target.wx - p.wx;
          const dy = target.wy - p.wy;
          const dist = Math.hypot(dx, dy);

          if (dist < 0.3) {
            damageMap[p.targetId] = (damageMap[p.targetId] ?? 0) + 20;
            continue; // снаряд долетел
          }
          survivors.push({
            ...p,
            wx: p.wx + (dx / dist) * PROJECTILE_SPEED * dt,
            wy: p.wy + (dy / dist) * PROJECTILE_SPEED * dt,
          });
        }

        // Применяем урон
        if (Object.keys(damageMap).length > 0) {
          setEnemies(prevE =>
            prevE
              .map(e => {
                const dmg = damageMap[e.id];
                return dmg ? { ...e, hp: e.hp - dmg } : e;
              })
              .filter(e => e.hp > 0)
          );
        }
        return survivors;
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // === Управление (свайп) ===============================================
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        // g.dx, g.dy — накопительные с момента касания.
        // Нужны дельты между событиями — используем ref для предыдущего значения.
        const prev = prevGestureRef.current;
        const dxScreen = g.dx - prev.dx;
        const dyScreen = g.dy - prev.dy;
        prevGestureRef.current = { dx: g.dx, dy: g.dy };

        const len = Math.hypot(dxScreen, dyScreen);
        if (len < 0.5) return;

        // Направление для анимации
        setFacing(directionFromScreenVector(dxScreen, dyScreen));
        setMoving(true);

        // Перевод экранного движения в мировое
        // В изометрии: экран вправо (dx>0) = мир (+x, -y), экран вниз (dy>0) = мир (+x, +y)
        const wx = (dxScreen * 0.5 + dyScreen);
        const wy = (dyScreen - dxScreen * 0.5);
        const norm = Math.hypot(wx, wy) || 1;
        const step = HERO_SPEED * 0.016; // ~1 кадр (60fps) — управление через скорость скорости
        // Масштабируем шаг от длины жеста (чтобы быстрый свайп = быстрее бег)
        const factor = Math.min(len / 20, 2.0);
        setHero(h => ({
          ...h,
          wx: h.wx + (wx / norm) * step * factor,
          wy: h.wy + (wy / norm) * step * factor,
        }));
      },
      onPanResponderRelease: () => {
        prevGestureRef.current = { dx: 0, dy: 0 };
        setMoving(false);
      },
    })
  ).current;
  const prevGestureRef = useRef({ dx: 0, dy: 0 });

  // === Атака: тап по врагу ==============================================
  const handleEnemyPress = (enemyId: string) => {
    const now = Date.now();
    if (now - lastAttackRef.current < ATTACK_COOLDOWN * 1000) return;
    lastAttackRef.current = now;
    setAttackAnimUntil(now + 300);

    const target = enemiesRef.current.find(e => e.id === enemyId);
    if (!target) return;

    setProjectiles(prev => [
      ...prev,
      {
        id: `p${idCounterRef.current++}`,
        wx: heroRef.current.wx,
        wy: heroRef.current.wy,
        targetId: enemyId,
      },
    ]);
  };

  // === Сборка списка сущностей для рендера ==============================
  const camera: Camera = { cx: hero.wx, cy: hero.wy };
  const now = Date.now();
  const isAttacking = now < attackAnimUntil;

  // Определяем состояние героя для анимации
  const heroState: 'idle' | 'run' | 'attack' = isAttacking
    ? 'attack'
    : moving
    ? 'run'
    : 'idle';
  const heroSprite = getHeroSprite(state.selectedCharacter ?? 'ash', heroState, facing);

  // Спутники
  const teamPokemon = useMemo(
    () =>
      state.team
        .map((s, i) => ({ slot: i, id: s.pokemonId }))
        .filter(x => x.id !== null),
    [state.team]
  );

  // Сортировка всех сущностей по глубине
  const renderables: Array<{
    key: string;
    wx: number;
    wy: number;
    depth: number;
    render: () => React.ReactNode;
  }> = [];

  // Герой
  renderables.push({
    key: 'hero',
    wx: hero.wx,
    wy: hero.wy,
    depth: getDepth(hero.wx, hero.wy),
    render: () => (
      <SpriteOrFallback
        source={heroSprite}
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
    const statePk: 'idle' | 'run' = moving ? 'run' : 'idle';
    const sprite = getPokemonSprite(pk.id, statePk);
    renderables.push({
      key: `pet-${pk.id}`,
      wx,
      wy,
      depth: getDepth(wx, wy),
      render: () => (
        <SpriteOrFallback
          source={sprite}
          size={SPRITE_SIZE - 8}
          fallbackColor={pk.color}
          label={pk.name.slice(0, 4)}
        />
      ),
    });
  }

  // Враги
  for (const e of enemies) {
    const sprite = getEnemySprite('dummy', 'run');
    renderables.push({
      key: e.id,
      wx: e.wx,
      wy: e.wy,
      depth: getDepth(e.wx, e.wy),
      render: () => (
        <View style={{ alignItems: 'center' }}>
          <TouchableOpacity onPress={() => handleEnemyPress(e.id)} activeOpacity={0.8}>
            <SpriteOrFallback
              source={sprite}
              size={SPRITE_SIZE}
              fallbackColor="#8B00FF"
              label="Враг"
            />
          </TouchableOpacity>
          {/* Полоска HP */}
          <View style={styles.hpBar}>
            <View style={[styles.hpFill, { width: `${(e.hp / ENEMY_MAX_HP) * 100}%` }]} />
          </View>
        </View>
      ),
    });
  }

  // Снаряды
  const projSprite = getProjectileSprite();
  for (const p of projectiles) {
    renderables.push({
      key: p.id,
      wx: p.wx,
      wy: p.wy,
      depth: getDepth(p.wx, p.wy) + 999, // снаряды поверх всего
      render: () => (
        <SpriteOrFallback source={projSprite} size={24} fallbackColor="#FFEB3B" />
      ),
    });
  }

  renderables.sort((a, b) => a.depth - b.depth);

  // === Рендер ===========================================================
  return (
    <View style={styles.container}>
      {/* Изометрический пол (процедурная сетка ромбов) */}
      <IsoFloor camera={camera} />

      {/* Сущности */}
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
              {r.render()}
            </View>
          );
        })}
      </View>

      {/* HUD */}
      <View style={styles.hud} pointerEvents="none">
        <Text style={styles.hudText}>
          HP: {hero.hp}/{HERO_MAX_HP}
        </Text>
        <Text style={styles.hudText}>
          Врагов: {enemies.length}
        </Text>
      </View>

      {/* Game Over */}
      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <Text style={styles.gameOverText}>Поражение</Text>
          <TouchableOpacity style={styles.exitButton} onPress={exitBattle}>
            <Text style={styles.exitText}>Выйти в лобби</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Кнопка выхода (во время игры) */}
      {!gameOver && (
        <TouchableOpacity style={styles.exitButtonSmall} onPress={exitBattle}>
          <Text style={styles.exitTextSmall}>Выйти</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// === Процедурный изометрический пол =====================================
function IsoFloor({ camera }: { camera: Camera }) {
  // Рисуем сетку ромбов вокруг героя
  const RANGE = 8;
  const tiles: React.ReactNode[] = [];
  const cxRound = Math.round(camera.cx);
  const cyRound = Math.round(camera.cy);

  for (let x = cxRound - RANGE; x <= cxRound + RANGE; x++) {
    for (let y = cyRound - RANGE; y <= cyRound + RANGE; y++) {
      const { sx, sy } = worldToScreen(x, y, camera, SCREEN_W, SCREEN_H);
      const parity = (x + y) % 2 === 0;
      tiles.push(
        <View
          key={`${x}-${y}`}
          style={{
            position: 'absolute',
            left: sx - 32,
            top: sy,
            width: 64,
            height: 32,
            backgroundColor: parity ? '#1e3a1e' : '#234d23',
            transform: [{ rotate: '45deg' }],
            opacity: 0.85,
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
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    padding: 8,
  },
  hudText: { color: '#fff', fontSize: 14, marginBottom: 2 },
  hpBar: {
    width: 48,
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    marginTop: 2,
    overflow: 'hidden',
  },
  hpFill: { height: 6, backgroundColor: '#E3350D' },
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
    top: 110,
    right: 16,
    backgroundColor: '#E3350D',
    padding: 8,
    borderRadius: 8,
  },
  exitTextSmall: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  gameOverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gameOverText: { color: '#E3350D', fontSize: 42, fontWeight: 'bold' },
});