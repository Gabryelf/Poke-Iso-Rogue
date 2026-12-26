import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useGame } from '../context/GameContext';
import { CHARACTERS } from '../data/mockData';
import { CharacterCard } from '../components/CharacterCard';
import { PokemonCard } from '../components/PokemonCard';

type Tab = 'character' | 'collection' | 'pokedex';

export function LobbyScreen() {
  const { state, selectCharacter, addToTeam, removeFromTeam, startBattle } = useGame();
  const [tab, setTab] = useState<Tab>('character');

  const selectedPokemonIds = state.team
    .filter(s => s.pokemonId !== null)
    .map(s => s.pokemonId!);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Поке-Рогалик</Text>

      {/* Панель вкладок */}
      <View style={styles.tabs}>
        {(['character', 'collection', 'pokedex'] as Tab[]).map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.activeTab]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.activeTabText]}>
              {t === 'character' ? 'Персонаж' : t === 'collection' ? 'Коллекция' : 'Покедекс'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content}>
        {/* Вкладка 1: Выбор персонажа */}
        {tab === 'character' && (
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
              Выбрано покемонов: {selectedPokemonIds.length}/6
            </Text>
            {state.collection.map(p => (
              <PokemonCard
                key={p.id}
                pokemon={p}
                inTeam={selectedPokemonIds.includes(p.id)}
                onPress={() => {
                  if (selectedPokemonIds.includes(p.id)) {
                    removeFromTeam(p.id);
                  } else {
                    addToTeam(p.id);
                  }
                }}
              />
            ))}
          </View>
        )}

        {/* Вкладка 2: Коллекция */}
        {tab === 'collection' && (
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
        )}

        {/* Вкладка 3: Покедекс (заглушка) */}
        {tab === 'pokedex' && (
          <View>
            <Text style={styles.sectionTitle}>Покедекс</Text>
            <Text style={styles.hint}>
              В версии 0.0.1 здесь заглушка. Карта, вики, задания, магазин и достижения появятся позже.
            </Text>
          </View>
        )}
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', paddingTop: 50 },
  title: { color: '#FFD700', fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8, backgroundColor: '#2a2a3a', marginHorizontal: 2 },
  activeTab: { backgroundColor: '#FFD700' },
  tabText: { color: '#aaa', fontSize: 13 },
  activeTabText: { color: '#1a1a2e', fontWeight: 'bold' },
  content: { flex: 1, paddingHorizontal: 16 },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  hint: { color: '#888', fontSize: 12, marginBottom: 8 },
  detailCard: { backgroundColor: '#2a2a3a', borderRadius: 10, padding: 14, marginBottom: 10 },
  detailIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  detailIconText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  detailName: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  detailRow: { color: '#ccc', fontSize: 13, marginBottom: 2 },
  battleButton: { backgroundColor: '#FFD700', margin: 16, padding: 16, borderRadius: 12, alignItems: 'center' },
  disabledButton: { backgroundColor: '#555' },
  battleButtonText: { color: '#1a1a2e', fontSize: 16, fontWeight: 'bold' },
});