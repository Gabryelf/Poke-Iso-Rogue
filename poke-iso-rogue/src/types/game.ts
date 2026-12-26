export type CharacterId = 'ash' | 'misty' | 'brock';

export interface Character {
  id: CharacterId;
  name: string;
  element: string;        // Специализация
  level: number;
  bonus: string;          // Описание бонуса
  color: string;          // Цвет заглушки
}

export interface Pokemon {
  id: string;
  name: string;
  type: string;
  level: number;
  attack: number;
  energy: number;
  color: string;          // Цвет заглушки
  rarity: 'common' | 'rare' | 'epic';
  evolutionStars: number; // 0-7
  mood: number;           // 0-100
  skills: string[];       // Названия навыков
}

export interface TeamSlot {
  pokemonId: string | null;
}

export interface GameState {
  selectedCharacter: CharacterId | null;
  team: TeamSlot[];                    // Максимум 6
  collection: Pokemon[];               // Открытые покемоны
  currentScreen: 'lobby' | 'battle';
}