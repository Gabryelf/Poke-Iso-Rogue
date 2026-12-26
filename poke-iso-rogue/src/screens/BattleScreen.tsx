import React, { useRef, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, PanResponder } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import { useGame } from '../context/GameContext';
import { worldToScreen, getDepth } from '../utils/iso';
import { IsoEntity } from '../components/IsoEntity';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Мировые координаты
interface Entity {
  id: string;
  wx: number;
  wy: number;
  color: string;
  label: string;
  isPlayer?: boolean;
  isEnemy?: boolean;
  speed?: number;
}

export function BattleScreen() {
  const { state, exitBattle } = useGame();
  const [entities, setEntities] = useState<Entity[]>([
    { id: 'player', wx: 0, wy: 0, color: '#E3350D', label: 'Эш', isPlayer: true, speed: 0.15 },
    { id: 'pikachu', wx: 1, wy: 0, color: '#FFD700', label: 'Пик', speed: 0.12 },
    { id: 'enemy', wx: 4, wy: 4, color: '#8B00FF', label: 'Враг', isEnemy: true, speed: 0.08 },
  ]);

  const entitiesRef = useRef(entities);
  entitiesRef.current = entities;

  // Игровой цикл
  const onUpdate = (time: number, delta: number) => {
    const dt = Math.min(delta, 50); // Ограничиваем delta

    setEntities(prev => {
      const player = prev.find(e => e.isPlayer);
      if (!player) return prev;

      // Враг движется к игроку
      const updated = prev.map(e => {
        if (e.isEnemy) {
          const dx = player.wx - e.wx;
          const dy = player.wy - e.wy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 1.5) {
            const step = (e.speed || 0.05) * (dt / 16);
            return {
              ...e,
              wx: e.wx + (dx / dist) * step,
              wy: e.wy + (dy / dist) * step,
            };
          }
        }
        // Покемон следует за игроком (простое следование)
        if (e.id === 'pikachu') {
          const dx = player.wx - e.wx;
          const dy = player.wy - e.wy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 1.2) {
            const step = (e.speed || 0.1) * (dt / 16);
            return {
              ...e,
              wx: e.wx + (dx / dist) * step,
              wy: e.wy + (dy / dist) * step,
            };
          }
        }
        return e;
      });

      return updated;
    });
  };

  // Управление касанием (простое: касание экрана двигает игрока в направлении)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        const { dx, dy } = gestureState;
        const player = entitiesRef.current.find(e => e.isPlayer);
        if (!player) return;

        // Преобразуем экранное смещение в мировое (упрощённо)
        const moveX = (dx / 64 + dy / 32) / 2;
        const moveY = (dy / 32 - dx / 64) / 2;

        setEntities(prev =>
          prev.map(e =>
            e.isPlayer
              ? { ...e, wx: e.wx + moveX * 0.02, wy: e.wy + moveY * 0.02 }
              : e
          )
        );
      },
    })
  ).current;

  // Сортировка по глубине (painter's algorithm)
  const sortedEntities = [...entities].sort((a, b) => {
    return getDepth(a.wx, a.wy) - getDepth(b.wx, b.wy);
  });

  return (
    <View style={styles.container}>
      {/* Изометрический фон (заглушка: сетка) */}
      <View style={styles.world} {...panResponder.panHandlers}>
        {sortedEntities.map(e => (
          <IsoEntity
            key={e.id}
            worldX={e.wx}
            worldY={e.wy}
            color={e.color}
            label={e.label}
            size={e.isPlayer ? 56 : 44}
            zIndex={Math.round(getDepth(e.wx, e.wy) * 100)}
          />
        ))}
      </View>

      {/* HUD */}
      <View style={styles.hud}>
        <Text style={styles.hudText}>
          Тренер: {state.selectedCharacter === 'ash' ? 'Эш' : state.selectedCharacter === 'misty' ? 'Мисти' : 'Брок'}
        </Text>
        <Text style={styles.hudText}>
          Покемоны в команде: {state.team.filter(s => s.pokemonId).length}
        </Text>
      </View>

      {/* Кнопка выхода */}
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