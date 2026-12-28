export type CharacterId = 'ash' | 'misty' | 'brock';

export interface Character {
  id: CharacterId;
  name: string;
  element: string;
  level: number;
  bonus: string;
  color: string;
}

export interface Pokemon {
  id: string;
  name: string;
  type: string;
  level: number;
  attack: number;
  energy: number;
  maxEnergy: number;
  color: string;
  rarity: 'common' | 'rare' | 'epic';
  evolutionStars: number;
  mood: number;
  skills: string[];
}

export interface TeamSlot {
  pokemonId: string | null;
}

export type LobbyTab = 'character' | 'collection' | 'inventory' | 'pokedex';

export interface GameState {
  selectedCharacter: CharacterId | null;
  team: TeamSlot[];
  collection: Pokemon[];
  currentScreen: 'lobby' | 'battle';
  lobbyTab: LobbyTab;
  pokeballs: number;   // валюта
  totalKills: number;  // статистика за всё время
}