export const lerp = (start: number, end: number, interpolant: number): number =>
    start + (end - start) * interpolant

export const bilerp = (topLeft: number, topRight: number, bottomLeft: number, bottomRight: number, tx: number, ty: number): number =>
    lerp(lerp(topLeft, topRight, tx), lerp(bottomLeft, bottomRight, tx), ty)

export const randomInRange = (min: number, max: number): number => min + Math.random() * (max - min)
