import Color from "./color-class"
import Grid from "./grid"
import CellModel from "./cell-model"
import { generateCornerColors, blendCorners, ambiguity, neighbourStep, minNeighbourStep } from "./palette"
import { MIN_AMBIGUITY, MAX_GENERATION_ATTEMPTS } from "./constants"

// Regenerates until no two distant cells are easy to confuse and adjacent cells are far enough
// apart to tell; keeps the try closest to both limits otherwise
function generateColors(rows: number, cols: number): Color[][] {
    const stepFloor = minNeighbourStep(rows, cols)
    let best: { colors: Color[][]; score: number } | null = null
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
        const colors = blendCorners(generateCornerColors(), rows, cols)
        const score = Math.min(ambiguity(colors) / MIN_AMBIGUITY, neighbourStep(colors) / stepFloor)
        if (score >= 1) return colors
        if (!best || score > best.score) best = { colors, score }
    }
    return best!.colors
}

export function generateGrid(rows: number, cols: number): CellModel[][] {
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows <= 0 || cols <= 0) {
        throw new Error(`generateGrid: invalid dimensions rows=${rows}, cols=${cols}`)
    }

    const grid = new Grid(rows, cols)
    const colors = generateColors(rows, cols)

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            grid.cells[row][col].color = colors[row][col]
        }
    }

    for (const corner of grid.corners) {
        grid.cells[corner.row][corner.col].isAnchor = true
    }

    return grid.cells
}

export function shuffleGrid(grid: CellModel[][]): CellModel[][] {
    const rows = grid.length
    const cols = grid[0].length

    const colors: Color[] = []
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (!grid[row][col].isAnchor) {
                colors.push(grid[row][col].color)
            }
        }
    }

    for (let i = colors.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [colors[i], colors[j]] = [colors[j], colors[i]]
    }

    let colorIndex = 0
    const newGrid: CellModel[][] = grid.map(row =>
        row.map(cell => {
            const newCell = new CellModel(cell.isAnchor)
            if (cell.isAnchor) {
                newCell.color = cell.color
            } else {
                newCell.color = colors[colorIndex++]
            }
            return newCell
        })
    )

    return newGrid
}