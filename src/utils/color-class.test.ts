import { describe, it, expect } from 'vitest'
import Color from './color-class'

describe('Color.css', () => {
  it('formats as oklab string', () => {
    expect(new Color(0.5, 0.1, -0.2).css).toBe('oklab(0.5 0.1 -0.2)')
  })
})

describe('Color.equals', () => {
  it('returns true for identical colors', () => {
    expect(new Color(0.5, 0.1, 0.2).equals(new Color(0.5, 0.1, 0.2))).toBe(true)
  })
  it('returns false when any channel differs', () => {
    expect(new Color(0.5, 0.1, 0.2).equals(new Color(0.6, 0.1, 0.2))).toBe(false)
    expect(new Color(0.5, 0.1, 0.2).equals(new Color(0.5, 0.2, 0.2))).toBe(false)
    expect(new Color(0.5, 0.1, 0.2).equals(new Color(0.5, 0.1, 0.3))).toBe(false)
  })
})

describe('Color.fromOklch', () => {
  it('converts hue 0° correctly (a=chroma, b≈0)', () => {
    const c = Color.fromOklch(0.6, 0.1, 0)
    expect(c.l).toBeCloseTo(0.6)
    expect(c.a).toBeCloseTo(0.1)
    expect(c.b).toBeCloseTo(0)
  })
  it('converts hue 90° correctly (a≈0, b=chroma)', () => {
    const c = Color.fromOklch(0.6, 0.1, 90)
    expect(c.l).toBeCloseTo(0.6)
    expect(c.a).toBeCloseTo(0)
    expect(c.b).toBeCloseTo(0.1)
  })
})

describe('Color sRGB conversion', () => {
  it('maps white and black to Oklab L=1 and L=0', () => {
    expect(Color.fromSrgb([1, 1, 1]).l).toBeCloseTo(1, 3)
    expect(Color.fromSrgb([0, 0, 0]).l).toBeCloseTo(0, 3)
  })
  it('round-trips an in-gamut color', () => {
    const rgb = Color.fromSrgb([0.8, 0.3, 0.1]).toSrgb()
    expect(rgb[0]).toBeCloseTo(0.8, 4)
    expect(rgb[1]).toBeCloseTo(0.3, 4)
    expect(rgb[2]).toBeCloseTo(0.1, 4)
  })
  it('detects out-of-gamut colors', () => {
    expect(Color.fromOklch(0.6, 0.05, 200).isInSrgbGamut()).toBe(true)
    expect(Color.fromOklch(0.6, 0.4, 200).isInSrgbGamut()).toBe(false)
  })
})

describe('Color.maxChroma', () => {
  it('returns a chroma that is in gamut while slightly more is not', () => {
    for (const hue of [0, 90, 200, 270]) {
      const max = Color.maxChroma(0.6, hue)
      expect(Color.fromOklch(0.6, max, hue).isInSrgbGamut()).toBe(true)
      expect(Color.fromOklch(0.6, max + 0.01, hue).isInSrgbGamut()).toBe(false)
    }
  })
})

describe('Color.cuspLightness', () => {
  it('puts yellow light and blue dark', () => {
    expect(Color.cuspLightness(110)).toBeGreaterThan(0.85)
    expect(Color.cuspLightness(265)).toBeLessThan(0.55)
  })
  it('treats hues modulo 360', () => {
    expect(Color.cuspLightness(-90)).toBe(Color.cuspLightness(270))
  })
})
