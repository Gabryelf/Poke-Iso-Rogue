import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Character } from '../types/game';

interface Props {
  character: Character;
  selected: boolean;
  onSelect: () => void;
}

export function CharacterCard({ character, selected, onSelect }: Props) {
  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.selected]}
      onPress={onSelect}
    >
      <View style={[styles.avatar, { backgroundColor: character.color }]}>
        <Text style={styles.avatarText}>{character.name[0]}</Text>
      </View>
      <Text style={styles.name}>{character.name}</Text>
      <Text style={styles.element}>{character.element}</Text>
      <Text style={styles.level}>Ур. {character.level}</Text>
      {selected && <Text style={styles.badge}>✓ Выбран</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 110,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#2a2a3a',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#FFD700',
    backgroundColor: '#3a3a4a',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  name: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  element: {
    color: '#aaa',
    fontSize: 11,
    marginTop: 2,
  },
  level: {
    color: '#FFD700',
    fontSize: 12,
    marginTop: 4,
  },
  badge: {
    color: '#FFD700',
    fontSize: 11,
    marginTop: 6,
  },
});