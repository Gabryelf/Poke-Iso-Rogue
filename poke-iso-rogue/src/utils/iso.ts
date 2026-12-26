// Изометрическая проекция: мир (x, y) -> экран (sx, sy)
// tile = 1x1, screen = ((x-y)*64, (x+y)*32)
const TILE_W = 64;
const TILE_H = 32;

export function worldToScreen(wx: number, wy: number): { sx: number; sy: number } {
  return {
    sx: (wx - wy) * TILE_W,
    sy: (wx + wy) * TILE_H,
  };
}

// Обратное преобразование (для кликов, если понадобится)
export function screenToWorld(sx: number, sy: number): { wx: number; wy: number } {
  const wx = (sx / TILE_W + sy / TILE_H) / 2;
  const wy = (sy / TILE_H - sx / TILE_W) / 2;
  return { wx, wy };
}

// Глубина сортировки: чем больше x+y, тем "ближе" к камере
export function getDepth(wx: number, wy: number): number {
  return wx + wy;
}