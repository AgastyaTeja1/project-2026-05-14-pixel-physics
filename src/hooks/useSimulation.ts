import { useRef, useCallback, useEffect, useState } from 'react'
import { ElementType, type SimStats } from '@/types'
import { Simulator } from '@/simulation/simulator'
import { Renderer } from '@/simulation/renderer'

interface UseSimulationOptions {
  width: number
  height: number
  cellSize: number
  speed: number
}

interface UseSimulationReturn {
  canvasRef: React.RefObject<HTMLCanvasElement>
  stats: SimStats
  isRunning: boolean
  togglePause: () => void
  reset: () => void
  setSpeed: (speed: number) => void
  paint: (canvasX: number, canvasY: number, element: ElementType, brushSize: number) => void
}

export function useSimulation({
  width,
  height,
  cellSize,
  speed,
}: UseSimulationOptions): UseSimulationReturn {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const simRef = useRef<Simulator | null>(null)
  const rendererRef = useRef<Renderer | null>(null)
  const animFrameRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const frameAccRef = useRef<number>(0)
  const isRunningRef = useRef<boolean>(true)
  const speedRef = useRef<number>(speed)

  const [isRunning, setIsRunning] = useState(true)
  const [stats, setStats] = useState<SimStats>({
    fps: 0,
    cellCount: width * height,
    activeCount: 0,
    generation: 0,
  })

  // FPS tracking
  const fpsRef = useRef({ frames: 0, last: 0 })

  const loop = useCallback((timestamp: number) => {
    const sim = simRef.current
    const renderer = rendererRef.current
    if (!sim || !renderer) {
      animFrameRef.current = requestAnimationFrame(loop)
      return
    }

    const dt = timestamp - lastTimeRef.current
    lastTimeRef.current = timestamp

    if (isRunningRef.current) {
      // Accumulate time and run steps at controlled rate
      frameAccRef.current += dt
      const msPerStep = 1000 / (60 * speedRef.current)
      let steps = 0
      while (frameAccRef.current >= msPerStep && steps < 8) {
        sim.step()
        frameAccRef.current -= msPerStep
        steps++
      }
    }

    renderer.render(sim.grid)

    // FPS counter
    fpsRef.current.frames++
    if (timestamp - fpsRef.current.last >= 500) {
      const fps = Math.round((fpsRef.current.frames * 1000) / (timestamp - fpsRef.current.last))
      fpsRef.current = { frames: 0, last: timestamp }
      setStats({
        fps,
        cellCount: sim.grid.size,
        activeCount: sim.grid.countNonEmpty(),
        generation: sim.generation,
      })
    }

    animFrameRef.current = requestAnimationFrame(loop)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = width * cellSize
    canvas.height = height * cellSize

    simRef.current = new Simulator(width, height)
    rendererRef.current = new Renderer(canvas, cellSize)

    lastTimeRef.current = performance.now()
    animFrameRef.current = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [width, height, cellSize, loop])

  useEffect(() => {
    speedRef.current = speed
  }, [speed])

  const togglePause = useCallback(() => {
    isRunningRef.current = !isRunningRef.current
    setIsRunning(isRunningRef.current)
  }, [])

  const reset = useCallback(() => {
    simRef.current?.reset()
  }, [])

  const setSpeed = useCallback((s: number) => {
    speedRef.current = s
  }, [])

  const paint = useCallback(
    (canvasX: number, canvasY: number, element: ElementType, brushSize: number) => {
      const sim = simRef.current
      if (!sim) return
      const gx = Math.floor(canvasX / cellSize)
      const gy = Math.floor(canvasY / cellSize)
      sim.grid.drawCircle(gx, gy, brushSize, element)
    },
    [cellSize],
  )

  return { canvasRef, stats, isRunning, togglePause, reset, setSpeed, paint }
}
