import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import { useGame } from '../context/GameContext';
import { CHARACTERS } from '../data/mockData';
import { CharacterCard } from '../components/CharacterCard';
import { PokemonCard } from '../components/PokemonCard';
import { LobbyTab } from '../types/game';

const { width: SCREEN_W } = Dimensions.get('window');
const TAB_ICON = 32;

// Иконки вкладок. Файлы должны лежать в:
//   assets/ui/tabs/character.png
//   assets/ui/tabs/collection.png
//   assets/ui/tabs/inventory.png
//   assets/ui/tabs/pokedex.png
// Пока (0.0.2b) используются цветные заглушки, если файлы не найдены.
const TAB_ICONS: Record<LobbyTab, any> = {
  character:  require('../../assets/ui/tabs/character.png'),
  collection: require('../../assets/ui/tabs/collection.png'),
  inventory:  require('../../assets/ui/tabs/inventory.png'),
  pokedex:    require('../../assets/ui/tabs/pokedex.png'),
};

const TAB_LABELS: Record<LobbyTab, string> = {
  character:  'Герой',
  collection: 'Коллекция',
  inventory:  'Рюкзак',
  pokedex:    'Покедекс',
};

export function LobbyScreen() {
  const { state, selectCharacter, addToTeam, removeFromTeam, startBattle, setLobbyTab } = useGame();

  const selectedPokemonIds = state.team
    .filter(s => s.pokemonId !== null)
    .map(s => s.pokemonId!);

  const renderTab = () => {
    switch (state.lobbyTab) {
      case 'character':
        return (
          <View>
            <Text style={styles.sectionTitle}>Выбери тренера</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {CHARACTERS.map(c => (
                <CharacterCard
                  key={c.id}
                  character={c}
                  selected={state.selectedCharacter === c.id}
                  onSelect={() => selectCharacter(c.id)}
                />
              ))}
            </ScrollView>

            <Text style={styles.sectionTitle}>Твоя команда (макс. 6)</Text>
            <Text style={styles.hint}>
              Выбрано: {selectedPokemonIds.length}/6. Порядок выбора = позиция спутника вокруг героя.
            </Text>
            {state.collection.map(p => (
              <PokemonCard
                key={p.id}
                pokemon={p}
                inTeam={selectedPokemonIds.includes(p.id)}
                onPress={() => {
                  if (selectedPokemonIds.includes(p.id)) removeFromTeam(p.id);
                  else addToTeam(p.id);
                }}
              />
            ))}
          </View>
        );

      case 'collection':
        return (
          <View>
            <Text style={styles.sectionTitle}>Открытые покемоны</Text>
            {state.collection.map(p => (
              <View key={p.id} style={styles.detailCard}>
                <View style={[styles.detailIcon, { backgroundColor: p.color }]}>
                  <Text style={styles.detailIconText}>{p.name[0]}</Text>
                </View>
                <Text style={styles.detailName}>{p.name}</Text>
                <Text style={styles.detailRow}>Тип: {p.type}</Text>
                <Text style={styles.detailRow}>Уровень: {p.level}</Text>
                <Text style={styles.detailRow}>Атака: {p.attack}</Text>
                <Text style={styles.detailRow}>Энергия: {p.energy}</Text>
                <Text style={styles.detailRow}>Редкость: {p.rarity}</Text>
                <Text style={styles.detailRow}>Звёзды эволюции: {p.evolutionStars}/7</Text>
                <Text style={styles.detailRow}>Настроение: {p.mood}/100</Text>
                <Text style={styles.detailRow}>Навыки: {p.skills.join(', ')}</Text>
              </View>
            ))}
          </View>
        );

      case 'inventory':
        return (
          <View>
            <Text style={styles.sectionTitle}>Рюкзак</Text>
            <Text style={styles.hint}>
              В версии 0.0.2b — заглушка. Здесь будут: общий рюкзак, склад покемонов,
              камни эволюции, значки тренера.
            </Text>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Предметы появятся в следующих версиях</Text>
            </View>
          </View>
        );

      case 'pokedex':
        return (
          <View>
            <Text style={styles.sectionTitle}>Покедекс</Text>
            <Text style={styles.hint}>
              В версии 0.0.2b — заглушка. Здесь будут: карта локаций, вики покемонов,
              журнал заданий, магазин, достижения.
            </Text>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Карта локаций</Text>
            </View>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Вики покемонов</Text>
            </View>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Журнал заданий</Text>
            </View>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Магазин</Text>
            </View>
            <View style={styles.placeholderBox}>
              <Text style={styles.placeholderText}>Достижения</Text>
            </View>
          </View>
        );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Поке-Рогалик</Text>

      {/* Контент вкладки */}
      <ScrollView style={styles.content}>
        {renderTab()}
      </ScrollView>

      {/* Кнопка начала боя */}
      <TouchableOpacity
        style={[
          styles.battleButton,
          (!state.selectedCharacter || selectedPokemonIds.length === 0) && styles.disabledButton,
        ]}
        disabled={!state.selectedCharacter || selectedPokemonIds.length === 0}
        onPress={startBattle}
      >
        <Text style={styles.battleButtonText}>
          {!state.selectedCharacter
            ? 'Сначала выбери тренера'
            : selectedPokemonIds.length === 0
            ? 'Добавь покемона в команду'
            : 'Начать бой'}
        </Text>
      </TouchableOpacity>

      {/* Нижняя панель вкладок */}
      <View style={styles.tabBar}>
        {(Object.keys(TAB_LABELS) as LobbyTab[]).map(t => {
          const active = state.lobbyTab === t;
          return (
            <TouchableOpacity
              key={t}
              style={[styles.tabButton, active && styles.tabButtonActive]}
              onPress={() => setLobbyTab(t)}
              activeOpacity={0.7}
            >
              <Image
                source={TAB_ICONS[t]}
                style={[styles.tabIcon, !active && { opacity: 0.6 }]}
                resizeMode="contain"
              />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {TAB_LABELS[t]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 50 },
  title: { color: '#FFD700', fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 8 },
  content: { flex: 1, paddingHorizontal: 16 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  hint: { color: '#888', fontSize: 12, marginBottom: 8 },
  detailCard: { backgroundColor: '#2a2a3a', borderRadius: 10, padding: 14, marginBottom: 10 },
  detailIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  detailIconText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  detailName: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  detailRow: { color: '#ccc', fontSize: 13, marginBottom: 2 },
  placeholderBox: {
    backgroundColor: '#2a2a3a',
    borderRadius: 10,
    padding: 24,
    marginBottom: 8,
    alignItems: 'center',
  },
  placeholderText: { color: '#666', fontSize: 14 },

  battleButton: {
    backgroundColor: '#FFD700',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: { backgroundColor: '#555' },
  battleButtonText: { color: '#1a1a2e', fontSize: 15, fontWeight: 'bold' },

  // Нижняя панель вкладок
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#0d0d1a',
    borderTopWidth: 1,
    borderTopColor: '#2a2a3a',
    paddingBottom: 12,
    paddingTop: 6,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tabButtonActive: {
    // визуальный акцент на активной вкладке
  },
  tabIcon: {
    width: TAB_ICON,
    height: TAB_ICON,
  },
  tabLabel: {
    color: '#888',
    fontSize: 10,
    marginTop: 4,
  },
  tabLabelActive: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
});