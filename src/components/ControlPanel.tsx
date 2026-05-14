import { motion } from 'framer-motion'
import { ElementType, type SimStats } from '@/types'
import { ELEMENT_DEFS, PALETTE_CATEGORIES } from '@/simulation/elements'
import { ElementButton } from './ElementButton'

interface ControlPanelProps {
  activeElement: ElementType
  brushSize: number
  speed: number
  isRunning: boolean
  stats: SimStats
  onElementChange: (element: ElementType) => void
  onBrushSizeChange: (size: number) => void
  onSpeedChange: (speed: number) => void
  onTogglePause: () => void
  onReset: () => void
}

const BRUSH_SIZES = [1, 3, 6, 10, 16]
const SPEED_OPTIONS = [
  { label: '0.25×', value: 0.25 },
  { label: '0.5×', value: 0.5 },
  { label: '1×', value: 1 },
  { label: '2×', value: 2 },
  { label: '4×', value: 4 },
]

export function ControlPanel({
  activeElement,
  brushSize,
  speed,
  isRunning,
  stats,
  onElementChange,
  onBrushSizeChange,
  onSpeedChange,
  onTogglePause,
  onReset,
}: ControlPanelProps) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-4 w-72 shrink-0 overflow-y-auto max-h-full"
    >
      {/* Stats bar */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3">
        <div className="grid grid-cols-2 gap-2 text-xs text-white/60">
          <div className="flex flex-col">
            <span className="text-white/40 uppercase tracking-wider text-[10px]">FPS</span>
            <span className="text-white font-mono text-lg font-bold leading-none">{stats.fps}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-white/40 uppercase tracking-wider text-[10px]">Active</span>
            <span className="text-white font-mono text-lg font-bold leading-none">
              {stats.activeCount.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-white/40 uppercase tracking-wider text-[10px]">Gen</span>
            <span className="text-white font-mono text-lg font-bold leading-none">
              {stats.generation.toLocaleString()}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-white/40 uppercase tracking-wider text-[10px]">Selected</span>
            <span className="text-white font-mono text-base font-bold leading-none">
              {ELEMENT_DEFS[activeElement].emoji} {ELEMENT_DEFS[activeElement].name}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-3">
        {/* Play/Pause + Reset */}
        <div className="flex gap-2">
          <motion.button
            onClick={onTogglePause}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all
              ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
              }`}
            aria-label={isRunning ? 'Pause simulation' : 'Resume simulation'}
          >
            {isRunning ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
                Pause
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Resume
              </>
            )}
          </motion.button>
          <motion.button
            onClick={onReset}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium text-sm bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-all"
            aria-label="Reset simulation"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Clear
          </motion.button>
        </div>

        {/* Speed */}
        <div>
          <label className="text-white/50 text-xs uppercase tracking-wider block mb-1.5">
            Speed
          </label>
          <div className="flex gap-1">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onSpeedChange(opt.value)}
                className={`flex-1 py-1 rounded text-xs font-mono transition-all
                  ${
                    speed === opt.value
                      ? 'bg-indigo-500/40 text-indigo-200 border border-indigo-500/50'
                      : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Brush size */}
        <div>
          <label className="text-white/50 text-xs uppercase tracking-wider block mb-1.5">
            Brush Size
          </label>
          <div className="flex gap-1 items-center">
            {BRUSH_SIZES.map((size) => (
              <button
                key={size}
                onClick={() => onBrushSizeChange(size)}
                className={`flex items-center justify-center rounded transition-all
                  ${brushSize === size ? 'text-indigo-300' : 'text-white/30 hover:text-white/60'}`}
                style={{ width: 32, height: 32 }}
                aria-label={`Brush size ${size}`}
              >
                <div
                  className="rounded-full bg-current"
                  style={{
                    width: Math.min(28, 4 + size * 1.5),
                    height: Math.min(28, 4 + size * 1.5),
                    opacity: brushSize === size ? 1 : 0.5,
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Element palette */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col gap-3">
        <h2 className="text-white/50 text-xs uppercase tracking-wider">Elements</h2>
        {PALETTE_CATEGORIES.map((category) => (
          <div key={category.name}>
            <div className="text-white/30 text-[10px] uppercase tracking-widest mb-1.5">
              {category.name}
            </div>
            <div className="grid grid-cols-4 gap-1">
              {category.elements.map((el) => (
                <ElementButton
                  key={el}
                  element={el}
                  isActive={activeElement === el}
                  onClick={onElementChange}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Keyboard shortcuts */}
      <div className="backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-3">
        <h3 className="text-white/40 text-[10px] uppercase tracking-wider mb-2">Shortcuts</h3>
        <div className="grid grid-cols-2 gap-1 text-[10px] text-white/40">
          <span><kbd className="bg-white/10 px-1 rounded">Space</kbd> Play/Pause</span>
          <span><kbd className="bg-white/10 px-1 rounded">R</kbd> Reset</span>
          <span><kbd className="bg-white/10 px-1 rounded">[</kbd><kbd className="bg-white/10 px-1 rounded">]</kbd> Brush size</span>
          <span><kbd className="bg-white/10 px-1 rounded">Click+drag</kbd> Paint</span>
        </div>
      </div>
    </motion.aside>
  )
}
