// Corner hues form a plane: TL = h0, TR = h0 + stepX, BL = h0 + stepY, BR = h0 + stepX + stepY
export const HUE_STEP = { MIN: 40, MAX: 120 }

// Each corner sits near the lightness where its hue is most saturated, shifted by this jitter
export const CORNER_LIGHTNESS_JITTER = { MIN: -0.06, MAX: 0.04 }
export const CORNER_LIGHTNESS_LIMITS = { MIN: 0.3, MAX: 0.93 }

// Chroma as a share of the sRGB maximum for the corner's lightness and hue; one level per grid
export const CHROMA_LEVELS = [
    { MIN: 0.8, MAX: 0.95, LIGHTNESS_LIFT: 0, FORCE_DARK_CORNER: false },     // vivid
    { MIN: 0.6, MAX: 0.75, LIGHTNESS_LIFT: 0, FORCE_DARK_CORNER: false },     // medium
    { MIN: 0.4, MAX: 0.55, LIGHTNESS_LIFT: 0.08, FORCE_DARK_CORNER: true },   // soft: lighter, pastel rather than grey
]

// One corner per grid goes almost black or almost white
export const EXTREME_CORNER_DARK_PROBABILITY = 0.65
export const EXTREME_DARK_LIGHTNESS = { MIN: 0.15, MAX: 0.28 }
export const EXTREME_LIGHT_LIGHTNESS = { MIN: 0.94, MAX: 0.97 }
export const EXTREME_LIGHT_CHROMA = { MIN: 0.2, MAX: 0.5 }

// A grid is rejected when two cells at least this far apart (in cells)
// are closer in color than MIN_AMBIGUITY × the typical step between neighbours
export const AMBIGUITY_FAR_DISTANCE = 3
export const MIN_AMBIGUITY = 0.85

// Absolute contrast floor: the 10th percentile of neighbour steps (Oklab distance) must reach
// this value. Bigger grids have smaller steps by nature, so the floor drops with size:
// 0.035 at 6 cells, about 0.025 at 8, 0.018 at 10, 0.012 at 12 and above
export const MIN_NEIGHBOUR_STEP = { AT_SIZE_6: 0.035, PER_EXTRA_CELL: -0.0039, MIN: 0.012, MAX: 0.035 }
export const MAX_GENERATION_ATTEMPTS = 200
