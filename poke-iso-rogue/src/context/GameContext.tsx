import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CharacterId, GameState, LobbyTab } from '../types/game';
import { INITIAL_POKEMON } from '../data/mockData';

interface GameContextType {
  state: GameState;
  selectCharacter: (id: CharacterId) => void;
  addToTeam: (pokemonId: string) => void;
  removeFromTeam: (pokemonId: string) => void;
  startBattle: () => void;
  exitBattle: () => void;
  setLobbyTab: (tab: LobbyTab) => void;
  addPokeballs: (n: number) => void;
  addKills: (n: number) => void;
  updatePokemonEnergy: (pokemonId: string, energy: number) => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>({
    selectedCharacter: null,
    team: Array(6).fill({ pokemonId: null }),
    collection: INITIAL_POKEMON,
    currentScreen: 'lobby',
    lobbyTab: 'character',
    pokeballs: 0,
    totalKills: 0,
  });

  const selectCharacter = (id: CharacterId) =>
    setState(p => ({ ...p, selectedCharacter: id }));

  const addToTeam = (pokemonId: string) =>
    setState(p => {
      if (p.team.some(s => s.pokemonId === pokemonId)) return p;
      const idx = p.team.findIndex(s => s.pokemonId === null);
      if (idx === -1) return p;
      const team = [...p.team];
      team[idx] = { pokemonId };
      return { ...p, team };
    });

  const removeFromTeam = (pokemonId: string) =>
    setState(p => ({
      ...p,
      team: p.team.map(s => (s.pokemonId === pokemonId ? { pokemonId: null } : s)),
    }));

  const startBattle = () =>
    setState(p => {
      if (!p.selectedCharacter) return p;
      if (!p.team.some(s => s.pokemonId)) return p;
      return { ...p, currentScreen: 'battle' };
    });

  const exitBattle = () => setState(p => ({ ...p, currentScreen: 'lobby' }));
  const setLobbyTab = (tab: LobbyTab) => setState(p => ({ ...p, lobbyTab: tab }));

  const addPokeballs = (n: number) =>
    setState(p => ({ ...p, pokeballs: p.pokeballs + n }));

  const addKills = (n: number) =>
    setState(p => ({ ...p, totalKills: p.totalKills + n }));

  const updatePokemonEnergy = (pokemonId: string, energy: number) =>
    setState(p => ({
      ...p,
      collection: p.collection.map(pk =>
        pk.id === pokemonId ? { ...pk, energy: Math.max(0, Math.min(pk.maxEnergy, energy)) } : pk
      ),
    }));

  return (
    <GameContext.Provider
      value={{
        state,
        selectCharacter,
        addToTeam,
        removeFromTeam,
        startBattle,
        exitBattle,
        setLobbyTab,
        addPokeballs,
        addKills,
        updatePokemonEnergy,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}