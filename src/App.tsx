import logoImage from './assets/logo.svg?raw'
import './styles/App.css'

import useTheme from './hooks/useTheme'
import useGame from './hooks/useGame'

import Grid from './components/Grid'
import Button from './components/Button'
import ThemeToggle from './components/ThemeToggle'
import SizeSelector from './components/SizeSelector'
import Rules from './components/Rules'

function App() {
  const { darkTheme, setDarkTheme } = useTheme()
  const { handleNewGame, gridSize, setGridSize, currentGrid, selectedCell, handleCellClick, clearSelection, swapCells, gameState } = useGame()

  return (
    <>
      <ThemeToggle darkTheme={darkTheme} onToggle={setDarkTheme} />
      <Rules />
      <div className='app'>
        <h1>
          <span className="logo" aria-hidden="true" dangerouslySetInnerHTML={{ __html: logoImage }} />
          Hue Glue Game
        </h1>
        <Grid
          cells={currentGrid}
          selectedCell={selectedCell}
          onCellClick={handleCellClick}
          onCellSwap={swapCells}
          onDragStart={clearSelection}
          win={gameState === 'won'}
        />
        <div className='controls'>
          <SizeSelector value={gridSize} onChange={setGridSize} />
          <Button onClick={handleNewGame}>New Game</Button>
        </div>
        <a className="repo-link" href="https://github.com/narangi-design/hue-glue-game" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </div>
    </>
  )
}

export default App
