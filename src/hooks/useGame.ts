import { useState, useEffect } from 'react'

import CellModel from '../utils/cell-model'
import { generateGrid, shuffleGrid } from '../utils/grid-generator'
import { saveGame, loadGame, compareGrids } from '../utils/level'

type GameState = 'playing' | 'won'

interface InitialGame {
  target: CellModel[][]
  current: CellModel[][]
  state: GameState
  fromSave: boolean
}

function createGame(gridSize: string) {
  const size = parseInt(gridSize)
  const target = generateGrid(size, size)
  return { target, current: shuffleGrid(target) }
}

// Restore the saved game, or start a fresh shuffled one so the first visit is playable right away
function loadInitialGame(gridSize: string): InitialGame {
  const saved = loadGame()
  if (saved) {
    const target = saved.initialGridState
    const current = saved.currentGridState
    return { target, current, state: compareGrids(current, target) ? 'won' : 'playing', fromSave: true }
  }
  return { ...createGame(gridSize), state: 'playing', fromSave: false }
}

export default function useGame() {
  const [gridSize, setGridSize] = useState(() => localStorage.getItem('hue-glue-grid-size') ?? '8')
  const [initialGame] = useState(() => loadInitialGame(gridSize))
  const [currentGrid, setCurrentGrid] = useState<CellModel[][]>(initialGame.current)
  const [targetGrid, setTargetGrid] = useState<CellModel[][]>(initialGame.target)
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null)
  const [gameState, setGameState] = useState<GameState>(initialGame.state)
  const rememberGridSize = (size: string) => {
    setGridSize(size)
    localStorage.setItem('hue-glue-grid-size', size)
  }

  // Saved in an effect, not in the initializer: StrictMode runs initializers twice
  useEffect(() => {
    if (!initialGame.fromSave) saveGame(initialGame.target, initialGame.current)
  }, [initialGame])

  const clearSelection = () => setSelectedCell(null)

  const handleNewGame = () => {
    const { target: grid, current: shuffled } = createGame(gridSize)
    setTargetGrid(grid)
    setCurrentGrid(shuffled)
    saveGame(grid, shuffled)
    setSelectedCell(null)
    setGameState('playing')
  }

  const swapCells = (fromCol: number, fromRow: number, toCol: number, toRow: number) => {
    if (gameState !== 'playing') return

    const colorA = currentGrid[fromRow][fromCol].color
    const colorB = currentGrid[toRow][toCol].color

    const newCells = currentGrid.map((row, i) =>
      row.map((cell, j) => {
        if (i === fromRow && j === fromCol) {
          const newCell = new CellModel(cell.isAnchor)
          newCell.color = colorB
          return newCell
        }
        if (i === toRow && j === toCol) {
          const newCell = new CellModel(cell.isAnchor)
          newCell.color = colorA
          return newCell
        }
        return cell
      })
    )
    setCurrentGrid(newCells)

    saveGame(targetGrid, newCells)
    if (compareGrids(newCells, targetGrid)) {
      setGameState('won')
    }
  }

  const handleCellClick = (col: number, row: number) => {
    if (gameState !== 'playing') return

    if (!selectedCell) {
      setSelectedCell({ x: col, y: row })
      return
    }

    if (selectedCell.x === col && selectedCell.y === row) {
      setSelectedCell(null)
      return
    }

    swapCells(selectedCell.x, selectedCell.y, col, row)
    setSelectedCell(null)
  }

  return {
    handleNewGame,
    gridSize,
    setGridSize: rememberGridSize,
    currentGrid,
    selectedCell,
    handleCellClick,
    clearSelection,
    swapCells,
    gameState
  }
}
