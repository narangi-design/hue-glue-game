import Color, { Rgb } from "./color-class"
import { bilerp, randomInRange } from "./math"
import {
    HUE_STEP, CORNER_LIGHTNESS_JITTER, CORNER_LIGHTNESS_LIMITS, CHROMA_LEVELS,
    EXTREME_CORNER_DARK_PROBABILITY, EXTREME_DARK_LIGHTNESS, EXTREME_LIGHT_LIGHTNESS, EXTREME_LIGHT_CHROMA,
    AMBIGUITY_FAR_DISTANCE, MIN_NEIGHBOUR_STEP,
} from "./constants"

type Range = { MIN: number; MAX: number }

const randomIn = (range: Range) => randomInRange(range.MIN, range.MAX)
const randomSign = () => Math.random() < 0.5 ? 1 : -1
const clamp = (value: number, range: Range) => Math.min(range.MAX, Math.max(range.MIN, value))

// Corners are ordered TL, TR, BL, BR.
// Each corner sits at the lightness where its hue is naturally most saturated (light yellow,
// dark blue), which keeps colors clean. One corner goes almost black or white for depth.
export function generateCornerColors(): Color[] {
    const baseHue = Math.random() * 360
    const stepX = randomIn(HUE_STEP) * randomSign()
    const stepY = randomIn(HUE_STEP) * randomSign()
    const hues = [baseHue, baseHue + stepX, baseHue + stepY, baseHue + stepX + stepY]

    const level = CHROMA_LEVELS[Math.floor(Math.random() * CHROMA_LEVELS.length)]
    const lightness = hues.map(hue =>
        clamp(Color.cuspLightness(hue) + randomIn(CORNER_LIGHTNESS_JITTER) + level.LIGHTNESS_LIFT, CORNER_LIGHTNESS_LIMITS))
    const chromaShare = hues.map(() => randomIn(level))

    // Soft palettes always get a dark corner: a near-white one would wash the whole grid out
    const extreme = Math.floor(Math.random() * 4)
    if (level.FORCE_DARK_CORNER || Math.random() < EXTREME_CORNER_DARK_PROBABILITY) {
        lightness[extreme] = randomIn(EXTREME_DARK_LIGHTNESS)
    } else {
        lightness[extreme] = randomIn(EXTREME_LIGHT_LIGHTNESS)
        chromaShare[extreme] = randomIn(EXTREME_LIGHT_CHROMA)
    }

    return hues.map((hue, i) =>
        Color.fromOklch(lightness[i], chromaShare[i] * Color.maxChroma(lightness[i], hue), hue))
}

// Plain bilinear blend in gamma-encoded sRGB: muted middles read as shades of the corners
export function blendCorners(corners: Color[], rows: number, cols: number): Color[][] {
    const [tl, tr, bl, br] = corners.map(c => c.toSrgb())

    return Array.from({ length: rows }, (_, row) =>
        Array.from({ length: cols }, (_, col) => {
            const tx = cols > 1 ? col / (cols - 1) : 0
            const ty = rows > 1 ? row / (rows - 1) : 0
            const rgb = [0, 1, 2].map(k => bilerp(tl[k], tr[k], bl[k], br[k], tx, ty)) as Rgb
            return Color.fromSrgb(rgb)
        })
    )
}

// 10th percentile of color steps between horizontal and vertical neighbours:
// how hard the least distinguishable adjacent cells are to tell apart
export function neighbourStep(colors: Color[][]): number {
    const steps: number[] = []
    colors.forEach((row, r) => row.forEach((color, c) => {
        if (c + 1 < row.length) steps.push(color.distance(row[c + 1]))
        if (r + 1 < colors.length) steps.push(color.distance(colors[r + 1][c]))
    }))
    if (steps.length === 0) return Infinity
    steps.sort((x, y) => x - y)
    return steps[Math.floor(steps.length * 0.1)]
}

export function minNeighbourStep(rows: number, cols: number): number {
    const size = Math.max(rows, cols)
    return clamp(MIN_NEIGHBOUR_STEP.AT_SIZE_6 + (size - 6) * MIN_NEIGHBOUR_STEP.PER_EXTRA_CELL, MIN_NEIGHBOUR_STEP)
}

// How easily two distant cells can be confused: the closest color pair among cells at least
// AMBIGUITY_FAR_DISTANCE apart, divided by the median step between neighbours.
// Below 1 means some distant cells look more alike than adjacent ones.
export function ambiguity(colors: Color[][]): number {
    const cells = colors.flatMap((row, r) => row.map((color, c) => ({ r, c, color })))
    const neighbourSteps: number[] = []
    let closestFar = Infinity

    for (let i = 0; i < cells.length; i++) {
        for (let j = i + 1; j < cells.length; j++) {
            const gridDistance = Math.max(Math.abs(cells[i].r - cells[j].r), Math.abs(cells[i].c - cells[j].c))
            if (gridDistance === 1) {
                neighbourSteps.push(cells[i].color.distance(cells[j].color))
            } else if (gridDistance >= AMBIGUITY_FAR_DISTANCE) {
                closestFar = Math.min(closestFar, cells[i].color.distance(cells[j].color))
            }
        }
    }

    if (neighbourSteps.length === 0 || closestFar === Infinity) return Infinity
    neighbourSteps.sort((x, y) => x - y)
    return closestFar / neighbourSteps[neighbourSteps.length >> 1]
}
