// Загрузчик спрайтов с fallback.
// Все GIF/PNG лежат в assets/. Если файла нет — возвращаем null,
// и рендер нарисует цветной блок-заглушку.

type SpriteMap = {
    [key: string]: any;
  };
  
  // Явные require (Metro требует статических путей).
  // При отсутствии файла require бросит ошибку — оборачиваем в try.
  function safeRequire(path: () => any): any {
    try {
      return path();
    } catch {
      return null;
    }
  }
  
  // === Герои ===
  const HERO_SPRITES: SpriteMap = {
    'ash/idle_down':   safeRequire(() => require('../../assets/characters/ash/idle_down.gif')),
    'ash/idle_up':     safeRequire(() => require('../../assets/characters/ash/idle_up.gif')),
    'ash/idle_left':   safeRequire(() => require('../../assets/characters/ash/idle_left.gif')),
    'ash/idle_right':  safeRequire(() => require('../../assets/characters/ash/idle_right.gif')),
    'ash/run_down':    safeRequire(() => require('../../assets/characters/ash/run_down.gif')),
    'ash/run_up':      safeRequire(() => require('../../assets/characters/ash/run_up.gif')),
    'ash/run_left':    safeRequire(() => require('../../assets/characters/ash/run_left.gif')),
    'ash/run_right':   safeRequire(() => require('../../assets/characters/ash/run_right.gif')),
    'ash/attack':      safeRequire(() => require('../../assets/characters/ash/attack.gif')),
  
    'misty/idle_down': safeRequire(() => require('../../assets/characters/misty/idle_down.gif')),
    'misty/idle_up':   safeRequire(() => require('../../assets/characters/misty/idle_up.gif')),
    'misty/idle_left': safeRequire(() => require('../../assets/characters/misty/idle_left.gif')),
    'misty/idle_right':safeRequire(() => require('../../assets/characters/misty/idle_right.gif')),
    'misty/run_down':  safeRequire(() => require('../../assets/characters/misty/run_down.gif')),
    'misty/run_up':    safeRequire(() => require('../../assets/characters/misty/run_up.gif')),
    'misty/run_left':  safeRequire(() => require('../../assets/characters/misty/run_left.gif')),
    'misty/run_right': safeRequire(() => require('../../assets/characters/misty/run_right.gif')),
    'misty/attack':    safeRequire(() => require('../../assets/characters/misty/attack.gif')),
  
    'brock/idle_down': safeRequire(() => require('../../assets/characters/brock/idle_down.gif')),
    'brock/idle_up':   safeRequire(() => require('../../assets/characters/brock/idle_up.gif')),
    'brock/idle_left': safeRequire(() => require('../../assets/characters/brock/idle_left.gif')),
    'brock/idle_right':safeRequire(() => require('../../assets/characters/brock/idle_right.gif')),
    'brock/run_down':  safeRequire(() => require('../../assets/characters/brock/run_down.gif')),
    'brock/run_up':    safeRequire(() => require('../../assets/characters/brock/run_up.gif')),
    'brock/run_left':  safeRequire(() => require('../../assets/characters/brock/run_left.gif')),
    'brock/run_right': safeRequire(() => require('../../assets/characters/brock/run_right.gif')),
    'brock/attack':    safeRequire(() => require('../../assets/characters/brock/attack.gif')),
  };
  
  // === Покемоны (id из data/mockData) ===
  const POKEMON_SPRITES: SpriteMap = {
    'pikachu/idle':   safeRequire(() => require('../../assets/pokemon/pikachu/idle.gif')),
    'pikachu/run':    safeRequire(() => require('../../assets/pokemon/pikachu/run.gif')),
    'pikachu/attack': safeRequire(() => require('../../assets/pokemon/pikachu/attack.gif')),
  
    'bulbasaur/idle':   safeRequire(() => require('../../assets/pokemon/bulbasaur/idle.gif')),
    'bulbasaur/run':    safeRequire(() => require('../../assets/pokemon/bulbasaur/run.gif')),
    'bulbasaur/attack': safeRequire(() => require('../../assets/pokemon/bulbasaur/attack.gif')),
  
    'charmander/idle':   safeRequire(() => require('../../assets/pokemon/charmander/idle.gif')),
    'charmander/run':    safeRequire(() => require('../../assets/pokemon/charmander/run.gif')),
    'charmander/attack': safeRequire(() => require('../../assets/pokemon/charmander/attack.gif')),
  };
  
  // === Враги ===
  const ENEMY_SPRITES: SpriteMap = {
    'dummy/idle':   safeRequire(() => require('../../assets/enemies/dummy/idle.gif')),
    'dummy/run':    safeRequire(() => require('../../assets/enemies/dummy/run.gif')),
    'dummy/attack': safeRequire(() => require('../../assets/enemies/dummy/attack.gif')),
  };
  
  // === Эффекты ===
  const EFFECT_SPRITES: SpriteMap = {
    'projectile': safeRequire(() => require('../../assets/effects/projectile.gif')),
  };
  
  // === API ===
  export function getHeroSprite(characterId: string, state: 'idle' | 'run' | 'attack', dir?: 'down' | 'up' | 'left' | 'right') {
    if (state === 'attack') {
      return HERO_SPRITES[`${characterId}/attack`] ?? null;
    }
    if (state === 'run' && dir) {
      return HERO_SPRITES[`${characterId}/run_${dir}`] ?? HERO_SPRITES[`${characterId}/idle_${dir}`] ?? null;
    }
    if (dir) {
      return HERO_SPRITES[`${characterId}/idle_${dir}`] ?? null;
    }
    return HERO_SPRITES[`${characterId}/idle_down`] ?? null;
  }
  
  export function getPokemonSprite(pokemonId: string, state: 'idle' | 'run' | 'attack') {
    return POKEMON_SPRITES[`${pokemonId}/${state}`] ?? POKEMON_SPRITES[`${pokemonId}/idle`] ?? null;
  }
  
  export function getEnemySprite(enemyId: string, state: 'idle' | 'run' | 'attack') {
    return ENEMY_SPRITES[`${enemyId}/${state}`] ?? ENEMY_SPRITES[`${enemyId}/idle`] ?? null;
  }
  
  export function getProjectileSprite() {
    return EFFECT_SPRITES['projectile'] ?? null;
  }