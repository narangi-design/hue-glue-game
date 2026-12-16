// Colors are stored and rendered as Oklab; sRGB conversion is used for gamut checks
// and for blending the grid (see palette.ts).
export type Rgb = [number, number, number] // gamma-encoded sRGB, 0–1

const srgbDecode = (v: number) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
const srgbEncode = (v: number) => v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055

const GAMUT_EPSILON = 1e-4
const cuspCache = new Map<number, number>()

export default class Color {
    l: number
    a: number
    b: number

    constructor(l: number, a: number, b: number) {
        this.l = l
        this.a = a
        this.b = b
    }

    get css(): string {
        return `oklab(${this.l} ${this.a} ${this.b})`
    }

    static fromOklch(lightness: number, chroma: number, hueAngle: number): Color {
        const hueRadians = hueAngle * Math.PI / 180
        return new Color(lightness, chroma * Math.cos(hueRadians), chroma * Math.sin(hueRadians))
    }

    static fromSrgb([r, g, b]: Rgb): Color {
        const [lr, lg, lb] = [r, g, b].map(srgbDecode)
        const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
        const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
        const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
        return new Color(
            0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
        )
    }

    // Linear sRGB, not clamped: values outside 0–1 mean the color is out of gamut
    private toLinearSrgb(): Rgb {
        const l = (this.l + 0.3963377774 * this.a + 0.2158037573 * this.b) ** 3
        const m = (this.l - 0.1055613458 * this.a - 0.0638541728 * this.b) ** 3
        const s = (this.l - 0.0894841775 * this.a - 1.2914855480 * this.b) ** 3
        return [
            4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
        ]
    }

    toSrgb(): Rgb {
        return this.toLinearSrgb().map(v => srgbEncode(Math.min(1, Math.max(0, v)))) as Rgb
    }

    isInSrgbGamut(tolerance: number = GAMUT_EPSILON): boolean {
        return this.toLinearSrgb().every(v => v >= -tolerance && v <= 1 + tolerance)
    }

    // Largest chroma below which every chroma at this lightness and hue fits in sRGB.
    // The in-gamut range along chroma is not always one interval (blues can dip out and back in),
    // so walk up from 0 to the first exit, then refine it by bisection.
    // No tolerance here: for very dark colors it is as large as the channels themselves
    static maxChroma(lightness: number, hueAngle: number): number {
        const inGamut = (chroma: number) => Color.fromOklch(lightness, chroma, hueAngle).isInSrgbGamut(0)
        const step = 0.01
        let lo = 0
        while (lo + step <= 0.4 && inGamut(lo + step)) lo += step
        let hi = lo + step
        for (let i = 0; i < 14; i++) {
            const mid = (lo + hi) / 2
            if (inGamut(mid)) lo = mid
            else hi = mid
        }
        return lo
    }

    // Lightness at which a hue reaches its highest chroma: yellow is light, blue is dark
    static cuspLightness(hueAngle: number): number {
        const key = Math.round(((hueAngle % 360) + 360) % 360) % 360
        const cached = cuspCache.get(key)
        if (cached !== undefined) return cached

        let best = { lightness: 0.5, chroma: 0 }
        for (let lightness = 0.25; lightness <= 0.97; lightness += 0.01) {
            const chroma = Color.maxChroma(lightness, key)
            if (chroma > best.chroma) best = { lightness, chroma }
        }
        cuspCache.set(key, best.lightness)
        return best.lightness
    }

    distance(other: Color): number {
        return Math.hypot(this.l - other.l, this.a - other.a, this.b - other.b)
    }

    equals(other: Color): boolean {
        return this.l === other.l && this.a === other.a && this.b === other.b
    }
}
