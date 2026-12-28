const TILE_W = 64;
const TILE_H = 32;

export interface Camera {
  cx: number;
  cy: number;
}

export function worldToScreen(
  wx: number,
  wy: number,
  camera: Camera,
  screenW: number,
  screenH: number
): { sx: number; sy: number } {
  const rx = wx - camera.cx;
  const ry = wy - camera.cy;
  return {
    sx: (rx - ry) * (TILE_W / 2) + screenW / 2,
    sy: (rx + ry) * (TILE_H / 2) + screenH / 2,
  };
}

export function getDepth(wx: number, wy: number): number {
  return wx + wy;
}

// 6 гекс-позиций спутников
export const HEX_OFFSETS: { dx: number; dy: number }[] = [
  { dx:  1.5,  dy:  0   },
  { dx:  0.75, dy:  1.5 },
  { dx: -0.75, dy:  1.5 },
  { dx: -1.5,  dy:  0   },
  { dx: -0.75, dy: -1.5 },
  { dx:  0.75, dy: -1.5 },
];

export type Direction = 'down' | 'up' | 'left' | 'right';

// Определяем направление по экранному вектору движения (dxScreen, dyScreen)
export function directionFromScreenVector(dxScreen: number, dyScreen: number): Direction {
  // В изометрии: движение в мировых +x,+y соответствует экрану "вниз"
  // Но проще работать напрямую с экранным вектором:
  if (Math.abs(dxScreen) > Math.abs(dyScreen)) {
    return dxScreen > 0 ? 'right' : 'left';
  }
  return dyScreen > 0 ? 'down' : 'up';
}