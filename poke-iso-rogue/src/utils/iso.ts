// Изометрическая проекция с камерой, центрированной на герое
const TILE_W = 64;
const TILE_H = 32;

export interface Camera {
  cx: number; // мировая X героя
  cy: number; // мировая Y героя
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

// Глубина для сортировки (painter's algorithm)
export function getDepth(wx: number, wy: number): number {
  return wx + wy;
}

// Позиции 6 спутников вокруг героя (гексагональные смещения в мировых координатах)
// Порядок: право, право-низ, лево-низ, лево, лево-верх, право-верх
export const HEX_OFFSETS: { dx: number; dy: number }[] = [
  { dx:  1.5, dy:  0   },  // слот 0 — справа
  { dx:  0.75, dy: 1.5 },  // слот 1 — справа-снизу
  { dx: -0.75, dy: 1.5 },  // слот 2 — слева-снизу
  { dx: -1.5, dy:  0   },  // слот 3 — слева
  { dx: -0.75, dy: -1.5 }, // слот 4 — слева-сверху
  { dx:  0.75, dy: -1.5 }, // слот 5 — справа-сверху
];