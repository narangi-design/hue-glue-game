import { useEffect, useRef, useState } from "react"
import {
  DndContext, DragOverlay, DragStartEvent, DragOverEvent, DragEndEvent,
  MouseSensor, TouchSensor, useSensor, useSensors,
  pointerWithin, defaultDropAnimation,
} from "@dnd-kit/core"
import Cell from "./Cell"
import CellModel from "../utils/cell-model"
import Color from "../utils/color-class"
import "../styles/Grid.css"

interface GridProps {
  cells: CellModel[][]
  selectedCell?: { x: number; y: number } | null
  win?: boolean
  onCellClick?: (col: number, row: number) => void
  onCellSwap?: (fromCol: number, fromRow: number, toCol: number, toRow: number) => void
  onDragStart?: () => void
}

interface ActiveCell {
  col: number
  row: number
  color: Color
}

const SETTLE_DURATION_MS = 250

// Positions whose cell object changed: a swap replaces exactly two cells
function changedPositions(prev: CellModel[][], next: CellModel[][]): string[] {
  if (prev.length !== next.length) return []
  const changed: string[] = []
  next.forEach((row, i) => row.forEach((cell, j) => {
    if (prev[i]?.[j] !== cell) changed.push(`${i}-${j}`)
  }))
  return changed
}

function Grid({ cells, selectedCell, win, onCellClick, onCellSwap, onDragStart }: GridProps) {
  const cols = cells?.[0]?.length || 0
  const [activeCell, setActiveCell] = useState<ActiveCell | null>(null)
  // Kept after the drop: DragOverlay reads dropAnimation in the same render the drag ends
  const [overOtherCell, setOverOtherCell] = useState(false)
  const [settling, setSettling] = useState<string[]>([])
  const prevCells = useRef(cells)
  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 5 } })
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { distance: 10 } })
  const sensors = useSensors(mouseSensor, touchSensor)

  // Briefly animate the two cells of a swap, whether it came from a drag or from clicks
  useEffect(() => {
    const changed = changedPositions(prevCells.current, cells)
    prevCells.current = cells
    if (changed.length !== 2) return
    setSettling(changed)
    const timer = setTimeout(() => setSettling([]), SETTLE_DURATION_MS)
    return () => clearTimeout(timer)
  }, [cells])

  const gridStyle = {
    "--cols": cols,
  } as React.CSSProperties

  const handleDragStart = (event: DragStartEvent) => {
    const { col, row, color } = event.active.data.current as { col: number; row: number; color: Color }
    setActiveCell({ col, row, color })
    setOverOtherCell(false)
    onDragStart?.()
  }

  const handleDragOver = (event: DragOverEvent) => {
    setOverOtherCell(!!event.over && event.over.id !== event.active.id)
  }

  const handleDragCancel = () => {
    setOverOtherCell(false)
    setActiveCell(null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { over } = event
    if (over && activeCell) {
      const { col: targetCol, row: targetRow } = over.data.current as { col: number; row: number }
      if (targetCol !== activeCell.col || targetRow !== activeCell.row) {
        onCellSwap?.(activeCell.col, activeCell.row, targetCol, targetRow)
      }
    }
    setActiveCell(null)
  }

  // pointerWithin: only the cell under the pointer is a target, so anchors and space outside the grid swap nothing
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className={`grid${win ? " win" : ""}`} style={gridStyle}>
        {cells.map((row, i) =>
          row.map((cell, j) => (
            <Cell
              key={`${i}-${j}`}
              color={cell.color}
              isAnchor={cell.isAnchor}
              isSelected={selectedCell?.x === j && selectedCell?.y === i}
              isDragging={activeCell?.col === j && activeCell?.row === i}
              isSettling={settling.includes(`${i}-${j}`)}
              col={j}
              row={i}
              onClick={() => onCellClick?.(j, i)}
            />
          ))
        )}
      </div>
      {/* Dropped on another cell: the swap animates in place. Dropped elsewhere: fly back to the origin */}
      <DragOverlay dropAnimation={overOtherCell ? null : defaultDropAnimation}>
        {activeCell ? (
          <div className="drag-overlay" style={{ backgroundColor: activeCell.color.css }} />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

export default Grid
