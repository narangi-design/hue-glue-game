import { useEffect, useRef } from 'react'
import '../styles/Rules.css'

const SEEN_KEY = 'rulesSeen'

function Rules() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const okRef = useRef<HTMLButtonElement>(null)

  const open = () => {
    dialogRef.current?.showModal?.()
    // showModal focuses the first button (close); the main action is a better start
    okRef.current?.focus()
  }
  const close = () => dialogRef.current?.close?.()

  // First visit: show the rules once so the player sees what the game is about
  useEffect(() => {
    if (localStorage.getItem(SEEN_KEY)) return
    localStorage.setItem(SEEN_KEY, '1')
    open()
  }, [])

  return (
    <>
      <button className="rules-button" onClick={open} aria-label="How to play">?</button>
      <dialog
        ref={dialogRef}
        className="rules-dialog"
        aria-labelledby="rules-title"
        // A click on the backdrop lands on the dialog element itself
        onClick={(e) => { if (e.target === e.currentTarget) close() }}
      >
        <div className="rules-content">
          <div className="rules-header">
            <h2 id="rules-title">How to play</h2>
            <button className="rules-close" onClick={close} aria-label="Close">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <ul className="rules-list">
            <li><strong>Goal.</strong> Restore the smooth gradient: every cell has exactly one right place.</li>
            <li><strong>Anchors.</strong> Cells with a dot are fixed. They show you where the colors start and never move.</li>
            <li><strong>Swap.</strong> Drag a cell onto another, or tap two cells one after another.</li>
            <li><strong>Size.</strong> Pick a bigger grid for a harder puzzle, then press New Game.</li>
          </ul>
          <button className="rules-ok" ref={okRef} onClick={close}>Got it</button>
        </div>
      </dialog>
    </>
  )
}

export default Rules
