import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Pokemon } from '../types/game';

interface Props {
  pokemon: Pokemon;
  inTeam: boolean;
  onPress: () => void;
}

export function PokemonCard({ pokemon, inTeam, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={[styles.icon, { backgroundColor: pokemon.color }]}>
        <Text style={styles.iconText}>{pokemon.name[0]}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{pokemon.name}</Text>
        <Text style={styles.type}>{pokemon.type}</Text>
        <Text style={styles.level}>Ур. {pokemon.level}</Text>
      </View>
      {inTeam && <Text style={styles.inTeam}>В команде</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a2a3a',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  iconText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  type: {
    color: '#aaa',
    fontSize: 12,
  },
  level: {
    color: '#FFD700',
    fontSize: 12,
  },
  inTeam: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: 'bold',
  },
});