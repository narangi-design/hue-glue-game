import { describe, it, expect } from 'vitest'
import Color from './color-class'
import { generateCornerColors, blendCorners, ambiguity, neighbourStep, minNeighbourStep } from './palette'
import { generateGrid } from './grid-generator'
import { MIN_AMBIGUITY } from './constants'

describe('generateCornerColors', () => {
  it('returns four in-gamut colors', () => {
    for (let i = 0; i < 50; i++) {
      const corners = generateCornerColors()
      expect(corners).toHaveLength(4)
      corners.forEach(c => expect(c.isInSrgbGamut()).toBe(true))
    }
  })
  it('always pushes one corner to near-black or near-white', () => {
    for (let i = 0; i < 50; i++) {
      const extremes = generateCornerColors().filter(c => c.l < 0.3 || c.l > 0.93)
      expect(extremes.length).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('blendCorners', () => {
  const corners = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]].map(rgb => Color.fromSrgb(rgb as [number, number, number]))

  it('keeps the corner colors at the corners', () => {
    const grid = blendCorners(corners, 4, 5)
    expect(grid[0][0].distance(corners[0])).toBeLessThan(1e-6)
    expect(grid[0][4].distance(corners[1])).toBeLessThan(1e-6)
    expect(grid[3][0].distance(corners[2])).toBeLessThan(1e-6)
    expect(grid[3][4].distance(corners[3])).toBeLessThan(1e-6)
  })
  it('mixes in gamma-encoded sRGB', () => {
    const [r, g, b] = blendCorners(corners, 3, 3)[1][1].toSrgb()
    expect(r).toBeCloseTo(0.5, 4)
    expect(g).toBeCloseTo(0.5, 4)
    expect(b).toBeCloseTo(0.5, 4)
  })
})

describe('ambiguity', () => {
  it('is low when distant cells repeat a color', () => {
    const red = Color.fromSrgb([1, 0, 0])
    const colors = Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => (r === 0 && c === 0) || (r === 3 && c === 3) ? red : Color.fromSrgb([c / 3, r / 3, 0.5])))
    expect(ambiguity(colors)).toBe(0)
  })
  it('is infinite when the grid is too small to have distant cells', () => {
    const c = Color.fromSrgb([0.5, 0.5, 0.5])
    expect(ambiguity([[c, c], [c, c]])).toBe(Infinity)
  })
})

describe('neighbourStep', () => {
  it('is zero for a single-color grid', () => {
    const c = Color.fromSrgb([0.5, 0.5, 0.5])
    expect(neighbourStep([[c, c, c], [c, c, c]])).toBe(0)
  })
  it('is infinite for a 1x1 grid', () => {
    expect(neighbourStep([[Color.fromSrgb([0.5, 0.5, 0.5])]])).toBe(Infinity)
  })
})

describe('minNeighbourStep', () => {
  it('drops with grid size and stays within its limits', () => {
    expect(minNeighbourStep(6, 6)).toBeCloseTo(0.035)
    expect(minNeighbourStep(8, 8)).toBeLessThan(minNeighbourStep(6, 6))
    expect(minNeighbourStep(12, 12)).toBeLessThan(minNeighbourStep(10, 10))
    expect(minNeighbourStep(30, 30)).toBe(0.012)
    expect(minNeighbourStep(2, 2)).toBe(0.035)
  })
})

describe('generated grids', () => {
  it('are never ambiguous or washed out, for every playable size', () => {
    for (const size of [6, 8, 10, 12]) {
      for (let i = 0; i < 10; i++) {
        const colors = generateGrid(size, size).map(row => row.map(cell => cell.color))
        expect(ambiguity(colors)).toBeGreaterThanOrEqual(MIN_AMBIGUITY)
        expect(neighbourStep(colors)).toBeGreaterThanOrEqual(minNeighbourStep(size, size))
      }
    }
  })
})
