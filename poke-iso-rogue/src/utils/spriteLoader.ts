export type FrameList = any[];

function loadSeries(frames: Array<() => any>): FrameList {
  const result: FrameList = [];
  for (const fn of frames) {
    try {
      result.push(fn());
    } catch {
      return [];
    }
  }
  return result;
}

// ==================== ГЕРОИ ====================

const ASH_IDLE_DOWN = loadSeries([
  () => require('../../assets/characters/ash/idle_down/frame_00.png'),
  () => require('../../assets/characters/ash/idle_down/frame_01.png'),
  () => require('../../assets/characters/ash/idle_down/frame_02.png'),
  () => require('../../assets/characters/ash/idle_down/frame_03.png'),
]);
const ASH_IDLE_UP = loadSeries([
  () => require('../../assets/characters/ash/idle_up/frame_00.png'),
  () => require('../../assets/characters/ash/idle_up/frame_01.png'),
  () => require('../../assets/characters/ash/idle_up/frame_02.png'),
  () => require('../../assets/characters/ash/idle_up/frame_03.png'),
]);
const ASH_IDLE_LEFT = loadSeries([
  () => require('../../assets/characters/ash/idle_left/frame_00.png'),
  () => require('../../assets/characters/ash/idle_left/frame_01.png'),
  () => require('../../assets/characters/ash/idle_left/frame_02.png'),
  () => require('../../assets/characters/ash/idle_left/frame_03.png'),
]);
const ASH_IDLE_RIGHT = loadSeries([
  () => require('../../assets/characters/ash/idle_right/frame_00.png'),
  () => require('../../assets/characters/ash/idle_right/frame_01.png'),
  () => require('../../assets/characters/ash/idle_right/frame_02.png'),
  () => require('../../assets/characters/ash/idle_right/frame_03.png'),
]);
const ASH_RUN_DOWN = loadSeries([
  () => require('../../assets/characters/ash/run_down/frame_00.png'),
  () => require('../../assets/characters/ash/run_down/frame_01.png'),
  () => require('../../assets/characters/ash/run_down/frame_02.png'),
  () => require('../../assets/characters/ash/run_down/frame_03.png'),
]);
const ASH_RUN_UP = loadSeries([
  () => require('../../assets/characters/ash/run_up/frame_00.png'),
  () => require('../../assets/characters/ash/run_up/frame_01.png'),
  () => require('../../assets/characters/ash/run_up/frame_02.png'),
  () => require('../../assets/characters/ash/run_up/frame_03.png'),
]);
const ASH_RUN_LEFT = loadSeries([
  () => require('../../assets/characters/ash/run_left/frame_00.png'),
  () => require('../../assets/characters/ash/run_left/frame_01.png'),
  () => require('../../assets/characters/ash/run_left/frame_02.png'),
  () => require('../../assets/characters/ash/run_left/frame_03.png'),
]);
const ASH_RUN_RIGHT = loadSeries([
  () => require('../../assets/characters/ash/run_right/frame_00.png'),
  () => require('../../assets/characters/ash/run_right/frame_01.png'),
  () => require('../../assets/characters/ash/run_right/frame_02.png'),
  () => require('../../assets/characters/ash/run_right/frame_03.png'),
]);

const MISTY_IDLE_DOWN = loadSeries([
  () => require('../../assets/characters/misty/idle_down/frame_00.png'),
  () => require('../../assets/characters/misty/idle_down/frame_01.png'),
  () => require('../../assets/characters/misty/idle_down/frame_02.png'),
  () => require('../../assets/characters/misty/idle_down/frame_03.png'),
]);
const MISTY_IDLE_UP = loadSeries([
  () => require('../../assets/characters/misty/idle_up/frame_00.png'),
  () => require('../../assets/characters/misty/idle_up/frame_01.png'),
  () => require('../../assets/characters/misty/idle_up/frame_02.png'),
  () => require('../../assets/characters/misty/idle_up/frame_03.png'),
]);
const MISTY_IDLE_LEFT = loadSeries([
  () => require('../../assets/characters/misty/idle_left/frame_00.png'),
  () => require('../../assets/characters/misty/idle_left/frame_01.png'),
  () => require('../../assets/characters/misty/idle_left/frame_02.png'),
  () => require('../../assets/characters/misty/idle_left/frame_03.png'),
]);
const MISTY_IDLE_RIGHT = loadSeries([
  () => require('../../assets/characters/misty/idle_right/frame_00.png'),
  () => require('../../assets/characters/misty/idle_right/frame_01.png'),
  () => require('../../assets/characters/misty/idle_right/frame_02.png'),
  () => require('../../assets/characters/misty/idle_right/frame_03.png'),
]);
const MISTY_RUN_DOWN = loadSeries([
  () => require('../../assets/characters/misty/run_down/frame_00.png'),
  () => require('../../assets/characters/misty/run_down/frame_01.png'),
  () => require('../../assets/characters/misty/run_down/frame_02.png'),
  () => require('../../assets/characters/misty/run_down/frame_03.png'),
]);
const MISTY_RUN_UP = loadSeries([
  () => require('../../assets/characters/misty/run_up/frame_00.png'),
  () => require('../../assets/characters/misty/run_up/frame_01.png'),
  () => require('../../assets/characters/misty/run_up/frame_02.png'),
  () => require('../../assets/characters/misty/run_up/frame_03.png'),
]);
const MISTY_RUN_LEFT = loadSeries([
  () => require('../../assets/characters/misty/run_left/frame_00.png'),
  () => require('../../assets/characters/misty/run_left/frame_01.png'),
  () => require('../../assets/characters/misty/run_left/frame_02.png'),
  () => require('../../assets/characters/misty/run_left/frame_03.png'),
]);
const MISTY_RUN_RIGHT = loadSeries([
  () => require('../../assets/characters/misty/run_right/frame_00.png'),
  () => require('../../assets/characters/misty/run_right/frame_01.png'),
  () => require('../../assets/characters/misty/run_right/frame_02.png'),
  () => require('../../assets/characters/misty/run_right/frame_03.png'),
]);

const BROCK_IDLE_DOWN = loadSeries([
  () => require('../../assets/characters/brock/idle_down/frame_00.png'),
  () => require('../../assets/characters/brock/idle_down/frame_01.png'),
  () => require('../../assets/characters/brock/idle_down/frame_02.png'),
  () => require('../../assets/characters/brock/idle_down/frame_03.png'),
]);
const BROCK_IDLE_UP = loadSeries([
  () => require('../../assets/characters/brock/idle_up/frame_00.png'),
  () => require('../../assets/characters/brock/idle_up/frame_01.png'),
  () => require('../../assets/characters/brock/idle_up/frame_02.png'),
  () => require('../../assets/characters/brock/idle_up/frame_03.png'),
]);
const BROCK_IDLE_LEFT = loadSeries([
  () => require('../../assets/characters/brock/idle_left/frame_00.png'),
  () => require('../../assets/characters/brock/idle_left/frame_01.png'),
  () => require('../../assets/characters/brock/idle_left/frame_02.png'),
  () => require('../../assets/characters/brock/idle_left/frame_03.png'),
]);
const BROCK_IDLE_RIGHT = loadSeries([
  () => require('../../assets/characters/brock/idle_right/frame_00.png'),
  () => require('../../assets/characters/brock/idle_right/frame_01.png'),
  () => require('../../assets/characters/brock/idle_right/frame_02.png'),
  () => require('../../assets/characters/brock/idle_right/frame_03.png'),
]);
const BROCK_RUN_DOWN = loadSeries([
  () => require('../../assets/characters/brock/run_down/frame_00.png'),
  () => require('../../assets/characters/brock/run_down/frame_01.png'),
  () => require('../../assets/characters/brock/run_down/frame_02.png'),
  () => require('../../assets/characters/brock/run_down/frame_03.png'),
]);
const BROCK_RUN_UP = loadSeries([
  () => require('../../assets/characters/brock/run_up/frame_00.png'),
  () => require('../../assets/characters/brock/run_up/frame_01.png'),
  () => require('../../assets/characters/brock/run_up/frame_02.png'),
  () => require('../../assets/characters/brock/run_up/frame_03.png'),
]);
const BROCK_RUN_LEFT = loadSeries([
  () => require('../../assets/characters/brock/run_left/frame_00.png'),
  () => require('../../assets/characters/brock/run_left/frame_01.png'),
  () => require('../../assets/characters/brock/run_left/frame_02.png'),
  () => require('../../assets/characters/brock/run_left/frame_03.png'),
]);
const BROCK_RUN_RIGHT = loadSeries([
  () => require('../../assets/characters/brock/run_right/frame_00.png'),
  () => require('../../assets/characters/brock/run_right/frame_01.png'),
  () => require('../../assets/characters/brock/run_right/frame_02.png'),
  () => require('../../assets/characters/brock/run_right/frame_03.png'),
]);
// ==================== ПОКЕМОНЫ ====================

const PIKACHU_IDLE = loadSeries([
  () => require('../../assets/pokemon/pikachu/idle/frame_00.png'),
  () => require('../../assets/pokemon/pikachu/idle/frame_01.png'),
  () => require('../../assets/pokemon/pikachu/idle/frame_02.png'),
  () => require('../../assets/pokemon/pikachu/idle/frame_03.png'),
]);
const PIKACHU_RUN = loadSeries([
  () => require('../../assets/pokemon/pikachu/run/frame_00.png'),
  () => require('../../assets/pokemon/pikachu/run/frame_01.png'),
  () => require('../../assets/pokemon/pikachu/run/frame_02.png'),
  () => require('../../assets/pokemon/pikachu/run/frame_03.png'),
]);

const BULBASAUR_IDLE = loadSeries([
  () => require('../../assets/pokemon/bulbasaur/idle/frame_00.png'),
  () => require('../../assets/pokemon/bulbasaur/idle/frame_01.png'),
  () => require('../../assets/pokemon/bulbasaur/idle/frame_02.png'),
  () => require('../../assets/pokemon/bulbasaur/idle/frame_03.png'),
]);
const BULBASAUR_RUN = loadSeries([
  () => require('../../assets/pokemon/bulbasaur/run/frame_00.png'),
  () => require('../../assets/pokemon/bulbasaur/run/frame_01.png'),
  () => require('../../assets/pokemon/bulbasaur/run/frame_02.png'),
  () => require('../../assets/pokemon/bulbasaur/run/frame_03.png'),
]);

const CHARMANDER_IDLE = loadSeries([
  () => require('../../assets/pokemon/charmander/idle/frame_00.png'),
  () => require('../../assets/pokemon/charmander/idle/frame_01.png'),
  () => require('../../assets/pokemon/charmander/idle/frame_02.png'),
  () => require('../../assets/pokemon/charmander/idle/frame_03.png'),
]);
const CHARMANDER_RUN = loadSeries([
  () => require('../../assets/pokemon/charmander/run/frame_00.png'),
  () => require('../../assets/pokemon/charmander/run/frame_01.png'),
  () => require('../../assets/pokemon/charmander/run/frame_02.png'),
  () => require('../../assets/pokemon/charmander/run/frame_03.png'),
]);

// ==================== ВРАГИ ====================

const DUMMY_IDLE = loadSeries([
  () => require('../../assets/enemies/dummy/idle/frame_00.png'),
  () => require('../../assets/enemies/dummy/idle/frame_01.png'),
  () => require('../../assets/enemies/dummy/idle/frame_02.png'),
  () => require('../../assets/enemies/dummy/idle/frame_03.png'),
]);
const DUMMY_RUN = loadSeries([
  () => require('../../assets/enemies/dummy/run/frame_00.png'),
  () => require('../../assets/enemies/dummy/run/frame_01.png'),
  () => require('../../assets/enemies/dummy/run/frame_02.png'),
  () => require('../../assets/enemies/dummy/run/frame_03.png'),
]);

// ==================== ДЕКОРАЦИИ ====================
// Если PNG лежат в assets/decor/ — раскомментируй нужные строки.
// Если нет — оставь null, будет fallback на прозрачный блок.

const DECOR_ROCK_00: any = require('../../assets/decor/rock_00.png');
const DECOR_ROCK_01: any = require('../../assets/decor/rock_01.png');
const DECOR_TREE_00: any = require('../../assets/decor/tree_00.png');
const DECOR_TREE_01: any = require('../../assets/decor/tree_01.png');

export const DECOR_SPRITES: Record<string, any> = {
  rock_00: DECOR_ROCK_00,
  rock_01: DECOR_ROCK_01,
  tree_00: DECOR_TREE_00,
  tree_01: DECOR_TREE_01,
};
export const DECOR_NAMES = ['rock_00', 'rock_01', 'tree_00', 'tree_01'];

// ==================== API ====================

const HERO_MAP: Record<string, FrameList> = {
  'ash_idle_down': ASH_IDLE_DOWN, 'ash_idle_up': ASH_IDLE_UP,
  'ash_idle_left': ASH_IDLE_LEFT, 'ash_idle_right': ASH_IDLE_RIGHT,
  'ash_run_down': ASH_RUN_DOWN, 'ash_run_up': ASH_RUN_UP,
  'ash_run_left': ASH_RUN_LEFT, 'ash_run_right': ASH_RUN_RIGHT,
  'misty_idle_down': MISTY_IDLE_DOWN, 'misty_idle_up': MISTY_IDLE_UP,
  'misty_idle_left': MISTY_IDLE_LEFT, 'misty_idle_right': MISTY_IDLE_RIGHT,
  'misty_run_down': MISTY_RUN_DOWN, 'misty_run_up': MISTY_RUN_UP,
  'misty_run_left': MISTY_RUN_LEFT, 'misty_run_right': MISTY_RUN_RIGHT,
  'brock_idle_down': BROCK_IDLE_DOWN, 'brock_idle_up': BROCK_IDLE_UP,
  'brock_idle_left': BROCK_IDLE_LEFT, 'brock_idle_right': BROCK_IDLE_RIGHT,
  'brock_run_down': BROCK_RUN_DOWN, 'brock_run_up': BROCK_RUN_UP,
  'brock_run_left': BROCK_RUN_LEFT, 'brock_run_right': BROCK_RUN_RIGHT,
};

export function getHeroFrames(
  characterId: string,
  state: 'idle' | 'run',
  dir: 'down' | 'up' | 'left' | 'right'
): FrameList {
  return HERO_MAP[`${characterId}_${state}_${dir}`] ?? [];
}

const POKEMON_MAP: Record<string, FrameList> = {
  'pikachu_idle': PIKACHU_IDLE, 'pikachu_run': PIKACHU_RUN,
  'bulbasaur_idle': BULBASAUR_IDLE, 'bulbasaur_run': BULBASAUR_RUN,
  'charmander_idle': CHARMANDER_IDLE, 'charmander_run': CHARMANDER_RUN,
};

export function getPokemonFrames(pokemonId: string, state: 'idle' | 'run'): FrameList {
  return POKEMON_MAP[`${pokemonId}_${state}`] ?? POKEMON_MAP[`${pokemonId}_idle`] ?? [];
}

export function getEnemyFrames(state: 'idle' | 'run'): FrameList {
  return state === 'run' ? DUMMY_RUN : DUMMY_IDLE;
}