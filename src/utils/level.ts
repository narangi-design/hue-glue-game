import CellModel from "./cell-model"
import Color from "./color-class"

const STORAGE_KEY = "hue-glue-game"

export interface SavedGame {
    initialGridState: CellModel[][]
    currentGridState: CellModel[][]
}

type StoredCell = { isAnchor: boolean; color: { l: number; a: number; b: number } }

function reviveGrid(rows: StoredCell[][]): CellModel[][] {
    return rows.map(row => row.map(({ isAnchor, color }) => {
        const cell = new CellModel(isAnchor)
        cell.color = new Color(color.l, color.a, color.b)
        return cell
    }))
}

export function saveGame(initialGridState: CellModel[][], currentGridState: CellModel[][]): void {
    const saved: SavedGame = {
        initialGridState,
        currentGridState
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
}

export function loadGame(): SavedGame | null {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null

    try {
        const parsed = JSON.parse(saved)
        return {
            initialGridState: reviveGrid(parsed.initialGridState),
            currentGridState: reviveGrid(parsed.currentGridState),
        }
    } catch {
        return null
    }
}

export function compareGrids(cells: CellModel[][], levelData: CellModel[][]): boolean {
    for (let y = 0; y < levelData.length; y++) {
        for (let x = 0; x < levelData[y].length; x++) {
            const target = levelData[y][x]
            const cell = cells[y]?.[x]
            if (!cell || !target) return false
            if (!cell.color.equals(target.color)) return false
        }
    }
    return true
}