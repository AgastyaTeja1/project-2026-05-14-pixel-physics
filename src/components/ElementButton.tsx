import { motion } from 'framer-motion'
import { ElementType } from '@/types'
import { ELEMENT_DEFS } from '@/simulation/elements'

interface ElementButtonProps {
  element: ElementType
  isActive: boolean
  onClick: (element: ElementType) => void
}

// Convert packed RGBA to CSS hex color
function packedToHex(packed: number): string {
  const r = packed & 0xff
  const g = (packed >> 8) & 0xff
  const b = (packed >> 16) & 0xff
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export function ElementButton({ element, isActive, onClick }: ElementButtonProps) {
  const def = ELEMENT_DEFS[element]
  const colorHex = packedToHex(def.color)

  return (
    <motion.button
      onClick={() => onClick(element)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`
        relative flex flex-col items-center gap-1 p-2 rounded-lg text-xs font-medium
        transition-all duration-150 select-none
        ${
          isActive
            ? 'ring-2 ring-indigo-400 bg-white/15 shadow-glow-sm'
            : 'bg-white/5 hover:bg-white/10 border border-white/10'
        }
      `}
      title={`${def.name}: ${def.description}`}
      aria-label={def.name}
      aria-pressed={isActive}
    >
      {/* Color swatch */}
      <div
        className="w-8 h-8 rounded-md border border-white/20 shadow-sm flex-shrink-0"
        style={{
          backgroundColor: colorHex,
          boxShadow: isActive ? `0 0 8px ${colorHex}60` : undefined,
        }}
      />
      <span className="text-white/80 leading-none text-[10px] truncate max-w-[52px]">
        {def.name}
      </span>
      {isActive && (
        <motion.div
          layoutId="activeIndicator"
          className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-indigo-400 rounded-full"
          initial={false}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
    </motion.button>
  )
}
