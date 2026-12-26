import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CharacterId, GameState, Pokemon } from '../types/game';
import { INITIAL_POKEMON } from '../data/mockData';

interface GameContextType {
  state: GameState;
  selectCharacter: (id: CharacterId) => void;
  addToTeam: (pokemonId: string) => void;
  removeFromTeam: (pokemonId: string) => void;
  startBattle: () => void;
  exitBattle: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>({
    selectedCharacter: null,
    team: Array(6).fill({ pokemonId: null }),
    collection: INITIAL_POKEMON,
    currentScreen: 'lobby',
  });

  const selectCharacter = (id: CharacterId) => {
    setState(prev => ({ ...prev, selectedCharacter: id }));
  };

  const addToTeam = (pokemonId: string) => {
    setState(prev => {
      // Если уже в команде — ничего не делаем
      if (prev.team.some(s => s.pokemonId === pokemonId)) return prev;
      const emptyIndex = prev.team.findIndex(s => s.pokemonId === null);
      if (emptyIndex === -1) return prev;
      const newTeam = [...prev.team];
      newTeam[emptyIndex] = { pokemonId };
      return { ...prev, team: newTeam };
    });
  };

  const removeFromTeam = (pokemonId: string) => {
    setState(prev => ({
      ...prev,
      team: prev.team.map(s => (s.pokemonId === pokemonId ? { pokemonId: null } : s)),
    }));
  };

  const startBattle = () => {
    const hasCharacter = state.selectedCharacter !== null;
    const hasPokemon = state.team.some(s => s.pokemonId !== null);
    if (hasCharacter && hasPokemon) {
      setState(prev => ({ ...prev, currentScreen: 'battle' }));
    }
  };

  const exitBattle = () => {
    setState(prev => ({ ...prev, currentScreen: 'lobby' }));
  };

  return (
    <GameContext.Provider value={{ state, selectCharacter, addToTeam, removeFromTeam, startBattle, exitBattle }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}