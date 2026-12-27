import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  PanResponder,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { worldToScreen, getDepth, HEX_OFFSETS, Camera } from '../utils/iso';
import { IsoEntity } from '../components/IsoEntity';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

interface Entity {
  id: string;
  wx: number;
  wy: number;
  color: string;
  label: string;
  isPlayer?: boolean;
  isEnemy?: boolean;
  slotIndex?: number; // для спутников — индекс слота 0..5
}

export function BattleScreen() {
  const { state, exitBattle } = useGame();

  // Герой — камера следует за ним
  const [hero, setHero] = useState({ wx: 0, wy: 0 });

  // Враг — живёт в мире, камера за ним не следует
  const [enemy, setEnemy] = useState({ wx: 4, wy: 4 });

  // Спутники: pokemonId -> позиция (обновляется каждый кадр из hero + offset)
  const teamPokemon = state.team
    .map((s, i) => ({ slot: i, id: s.pokemonId }))
    .filter(x => x.id !== null);

  const heroRef = useRef(hero);
  heroRef.current = hero;
  const enemyRef = useRef(enemy);
  enemyRef.current = enemy;

  // === Игровой цикл =====================================================
  useEffect(() => {
    let rafId: number;
    let lastTime = Date.now();

    const loop = () => {
      const now = Date.now();
      const dt = Math.min(now - lastTime, 50) / 1000;
      lastTime = now;

      // Враг приближается к герою
      setEnemy(e => {
        const dx = heroRef.current.wx - e.wx;
        const dy = heroRef.current.wy - e.wy;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.5) {
          const speed = 1.2; // мировых единиц в секунду
          const step = speed * dt;
          return {
            wx: e.wx + (dx / dist) * step,
            wy: e.wy + (dy / dist) * step,
          };
        }
        return e;
      });

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // === Управление свайпом ===============================================
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        // Преобразуем экранное смещение в мировое.
        // В изометрии: экран вправо = (+x, -y), экран вниз = (+x, +y)
        const speed = 0.02;
        const dwx = (g.dx * 0.5 + g.dy) * speed;
        const dwy = (g.dy - g.dx * 0.5) * speed;
        setHero(h => ({
          wx: h.wx + dwx - (h._lastDx ?? 0),
          wy: h.wy + dwy - (h._lastDy ?? 0),
        }));
        // Сохраняем предыдущее значение gestureState, чтобы использовать дельту
        // (PanResponder даёт накопительное dx/dy)
        // Проще: пересчитать по абсолютным координатам
      },
    })
  ).current;

  // Более надёжное управление — по абсолютным координатам касания
  const panResponderAbs = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => {
        // g.vx, g.vy — скорость в пикселях/мс, используем для плавного движения
        const speed = 3.0; // мировых единиц на (пиксель/мс)
        const dwx = (g.vx * 0.5 + g.vy) * speed;
        const dwy = (g.vy - g.vx * 0.5) * speed;
        setHero(h => ({ wx: h.wx + dwx, wy: h.wy + dwy }));
      },
    })
  ).current;

  // === Камера ===========================================================
  const camera: Camera = { cx: hero.wx, cy: hero.wy };

  // === Сборка списка сущностей для рендера ==============================
  const entities: Entity[] = [];

  // Герой (в центре)
  entities.push({
    id: 'hero',
    wx: hero.wx,
    wy: hero.wy,
    color: '#E3350D',
    label: state.selectedCharacter === 'ash' ? 'Эш' : state.selectedCharacter === 'misty' ? 'Ми' : 'Бр',
    isPlayer: true,
  });

  // Спутники — покемоны в команде, каждый на своей гекс-позиции
  teamPokemon.forEach(({ slot, id }) => {
    const pk = state.collection.find(p => p.id === id!);
    if (!pk) return;
    const off = HEX_OFFSETS[slot];
    entities.push({
      id: `pet-${pk.id}`,
      wx: hero.wx + off.dx,
      wy: hero.wy + off.dy,
      color: pk.color,
      label: pk.name.slice(0, 4),
      slotIndex: slot,
    });
  });

  // Враг
  entities.push({
    id: 'enemy',
    wx: enemy.wx,
    wy: enemy.wy,
    color: '#8B00FF',
    label: 'Враг',
    isEnemy: true,
  });

  // Сортировка по глубине
  entities.sort((a, b) => getDepth(a.wx, a.wy) - getDepth(b.wx, b.wy));

  return (
    <View style={styles.container}>
      <View style={styles.world} {...panResponderAbs.panHandlers}>
        {entities.map(e => {
          const { sx, sy } = worldToScreen(e.wx, e.wy, camera, SCREEN_W, SCREEN_H);
          return (
            <View
              key={e.id}
              style={{
                position: 'absolute',
                left: sx - 28,
                top: sy - 28,
                width: 56,
                height: 56,
                borderRadius: 8,
                backgroundColor: e.color,
                borderWidth: 2,
                borderColor: '#fff',
                justifyContent: 'center',
                alignItems: 'center',
                zIndex: Math.round(getDepth(e.wx, e.wy) * 100),
              }}
            >
              <Text style={styles.entityLabel}>{e.label}</Text>
            </View>
          );
        })}
      </View>

      {/* HUD — сверху */}
      <View style={styles.hud} pointerEvents="none">
        <Text style={styles.hudText}>
          Тренер: {state.selectedCharacter === 'ash' ? 'Эш' : state.selectedCharacter === 'misty' ? 'Мисти' : 'Брок'}
        </Text>
        <Text style={styles.hudText}>
          Команда: {teamPokemon.length}/6
        </Text>
        <Text style={styles.hudText}>
          Позиция: ({hero.wx.toFixed(1)}, {hero.wy.toFixed(1)})
        </Text>
      </View>

      {/* Кнопка выхода — снизу */}
      <TouchableOpacity style={styles.exitButton} onPress={exitBattle}>
        <Text style={styles.exitText}>Выйти из боя</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0d0d1a' },
  world: { flex: 1, position: 'relative', overflow: 'hidden' },
  hud: {
    position: 'absolute',
    top: 50,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 8,
    padding: 10,
  },
  hudText: { color: '#fff', fontSize: 13, marginBottom: 2 },
  entityLabel: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  exitButton: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
    backgroundColor: '#E3350D',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  exitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});