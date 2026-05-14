import { useRef, useCallback, useEffect } from 'react'
import { ElementType } from '@/types'

interface SimCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement>
  onPaint: (x: number, y: number, element: ElementType, brushSize: number) => void
  activeElement: ElementType
  brushSize: number
}

export function SimCanvas({ canvasRef, onPaint, activeElement, brushSize }: SimCanvasProps) {
  const isPainting = useRef(false)
  const lastPos = useRef<{ x: number; y: number } | null>(null)

  const getPos = (e: { clientX: number; clientY: number }, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  const interpolatePaint = useCallback(
    (x1: number, y1: number, x2: number, y2: number) => {
      const dx = x2 - x1
      const dy = y2 - y1
      const dist = Math.sqrt(dx * dx + dy * dy)
      const steps = Math.max(1, Math.ceil(dist / Math.max(1, brushSize * 4)))
      for (let i = 0; i <= steps; i++) {
        const t = i / steps
        onPaint(x1 + dx * t, y1 + dy * t, activeElement, brushSize)
      }
    },
    [onPaint, activeElement, brushSize],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return
      isPainting.current = true
      const pos = getPos(e, canvas)
      lastPos.current = pos
      onPaint(pos.x, pos.y, activeElement, brushSize)
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isPainting.current) return
      const pos = getPos(e, canvas)
      if (lastPos.current) {
        interpolatePaint(lastPos.current.x, lastPos.current.y, pos.x, pos.y)
      }
      lastPos.current = pos
    }

    const handleMouseUp = () => {
      isPainting.current = false
      lastPos.current = null
    }

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      isPainting.current = true
      const pos = getPos(e.touches[0], canvas)
      lastPos.current = pos
      onPaint(pos.x, pos.y, activeElement, brushSize)
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      if (!isPainting.current) return
      const pos = getPos(e.touches[0], canvas)
      if (lastPos.current) {
        interpolatePaint(lastPos.current.x, lastPos.current.y, pos.x, pos.y)
      }
      lastPos.current = pos
    }

    const handleTouchEnd = () => {
      isPainting.current = false
      lastPos.current = null
    }

    canvas.addEventListener('mousedown', handleMouseDown)
    canvas.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false })
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false })
    canvas.addEventListener('touchend', handleTouchEnd)

    return () => {
      canvas.removeEventListener('mousedown', handleMouseDown)
      canvas.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
      canvas.removeEventListener('touchstart', handleTouchStart)
      canvas.removeEventListener('touchmove', handleTouchMove)
      canvas.removeEventListener('touchend', handleTouchEnd)
    }
  }, [canvasRef, onPaint, activeElement, brushSize, interpolatePaint])

  return (
    <canvas
      ref={canvasRef}
      className="block cursor-crosshair touch-none rounded-lg border border-white/10"
      style={{
        width: '100%',
        imageRendering: 'pixelated',
        boxShadow: '0 0 40px rgba(0,0,0,0.8), 0 0 80px rgba(99,102,241,0.15)',
      }}
    />
  )
}
