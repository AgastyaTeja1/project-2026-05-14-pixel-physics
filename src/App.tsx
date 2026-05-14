import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ElementType } from '@/types'
import { useSimulation } from '@/hooks/useSimulation'
import { SimCanvas } from '@/components/SimCanvas'
import { ControlPanel } from '@/components/ControlPanel'

const GRID_WIDTH = 300
const GRID_HEIGHT = 200
const CELL_SIZE = 3

export default function App() {
  const [activeElement, setActiveElement] = useState<ElementType>(ElementType.SAND)
  const [brushSize, setBrushSize] = useState(3)
  const [speed, setSpeedState] = useState(1)

  const { canvasRef, stats, isRunning, togglePause, reset, setSpeed, paint } = useSimulation({
    width: GRID_WIDTH,
    height: GRID_HEIGHT,
    cellSize: CELL_SIZE,
    speed,
  })

  const handleSpeedChange = useCallback(
    (s: number) => {
      setSpeedState(s)
      setSpeed(s)
    },
    [setSpeed],
  )

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePause()
          break
        case 'r':
        case 'R':
          reset()
          break
        case '[':
          setBrushSize((s) => Math.max(1, s - 2))
          break
        case ']':
          setBrushSize((s) => Math.min(20, s + 2))
          break
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [togglePause, reset])

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex flex-col overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between px-6 py-3 border-b border-white/5 backdrop-blur-md bg-black/40 z-10 shrink-0"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #a855f7)',
              boxShadow: '0 0 16px rgba(99,102,241,0.4)',
            }}
          >
            ⚗️
          </div>
          <div>
            <h1 className="text-white font-bold text-lg leading-none tracking-tight">
              Pixel Physics
            </h1>
            <p className="text-white/40 text-xs">Falling-sand simulator</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-sm text-white/40">
          <span>
            {GRID_WIDTH} × {GRID_HEIGHT} grid
          </span>
          <span>·</span>
          <span>{GRID_WIDTH * GRID_HEIGHT * CELL_SIZE * CELL_SIZE / 1000}K pixels</span>
          <span>·</span>
          <span className={isRunning ? 'text-emerald-400' : 'text-amber-400'}>
            {isRunning ? '● Running' : '⏸ Paused'}
          </span>
        </div>
      </motion.header>

      {/* Main layout */}
      <div className="flex flex-1 gap-4 p-4 overflow-hidden">
        {/* Canvas area */}
        <motion.main
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex-1 flex items-start justify-center min-w-0"
        >
          <SimCanvas
            canvasRef={canvasRef}
            onPaint={paint}
            activeElement={activeElement}
            brushSize={brushSize}
          />
        </motion.main>

        {/* Sidebar */}
        <div className="hidden lg:flex flex-col w-72 shrink-0">
          <ControlPanel
            activeElement={activeElement}
            brushSize={brushSize}
            speed={speed}
            isRunning={isRunning}
            stats={stats}
            onElementChange={setActiveElement}
            onBrushSizeChange={setBrushSize}
            onSpeedChange={handleSpeedChange}
            onTogglePause={togglePause}
            onReset={reset}
          />
        </div>
      </div>

      {/* Mobile bottom bar */}
      <div className="lg:hidden border-t border-white/5 bg-black/60 backdrop-blur-md p-2 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={togglePause}
            className={`shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-all
              ${isRunning ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}
          >
            {isRunning ? '⏸' : '▶'}
          </button>
          <button
            onClick={reset}
            className="shrink-0 px-3 py-2 rounded-lg text-sm bg-red-500/20 text-red-300"
          >
            🗑️
          </button>
          <div className="h-8 w-px bg-white/10 shrink-0" />
          {[
            ElementType.SAND,
            ElementType.WATER,
            ElementType.FIRE,
            ElementType.STONE,
            ElementType.LAVA,
            ElementType.ICE,
            ElementType.WOOD,
            ElementType.ACID,
            ElementType.PLANT,
            ElementType.SNOW,
            ElementType.OIL,
            ElementType.VOID,
          ].map((el) => (
            <button
              key={el}
              onClick={() => setActiveElement(el)}
              className={`shrink-0 px-3 py-2 rounded-lg text-sm transition-all
                ${activeElement === el ? 'bg-indigo-500/30 text-white ring-1 ring-indigo-400' : 'bg-white/5 text-white/60'}`}
            >
              {el === ElementType.SAND && '🏜️'}
              {el === ElementType.WATER && '💧'}
              {el === ElementType.FIRE && '🔥'}
              {el === ElementType.STONE && '🪨'}
              {el === ElementType.LAVA && '🌋'}
              {el === ElementType.ICE && '🧊'}
              {el === ElementType.WOOD && '🪵'}
              {el === ElementType.ACID && '🧪'}
              {el === ElementType.PLANT && '🌿'}
              {el === ElementType.SNOW && '❄️'}
              {el === ElementType.OIL && '🛢️'}
              {el === ElementType.VOID && '🌑'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
