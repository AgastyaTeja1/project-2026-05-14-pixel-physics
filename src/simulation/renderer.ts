import { ElementType } from '@/types'
import { Grid } from './grid'

// Background color: dark near-black
const BG_COLOR = 0xff0d0d0d

export class Renderer {
  private imageData: ImageData
  private pixelBuffer: Uint32Array
  private readonly cellSize: number

  constructor(
    private canvas: HTMLCanvasElement,
    cellSize: number,
  ) {
    this.cellSize = cellSize
    this.imageData = canvas
      .getContext('2d')!
      .createImageData(canvas.width, canvas.height)
    this.pixelBuffer = new Uint32Array(this.imageData.data.buffer)
  }

  resize(width: number, height: number): void {
    this.canvas.width = width
    this.canvas.height = height
    this.imageData = this.canvas
      .getContext('2d')!
      .createImageData(width, height)
    this.pixelBuffer = new Uint32Array(this.imageData.data.buffer)
  }

  render(grid: Grid): void {
    const ctx = this.canvas.getContext('2d')
    if (!ctx) return

    const cs = this.cellSize
    const canvasWidth = this.canvas.width

    // Fill background
    this.pixelBuffer.fill(BG_COLOR)

    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const type = grid.get(x, y)
        if (type === ElementType.EMPTY) continue

        const color = grid.colors[grid.idx(x, y)]

        // Draw cellSize x cellSize block
        const px = x * cs
        const py = y * cs
        for (let dy = 0; dy < cs; dy++) {
          const rowOffset = (py + dy) * canvasWidth + px
          for (let dx = 0; dx < cs; dx++) {
            this.pixelBuffer[rowOffset + dx] = color | 0xff000000
          }
        }
      }
    }

    ctx.putImageData(this.imageData, 0, 0)
  }
}
