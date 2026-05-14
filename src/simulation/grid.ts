import { ElementType, ELEMENT_COUNT } from '@/types'
import { getElementColor } from './elements'

export class Grid {
  readonly width: number
  readonly height: number
  readonly size: number

  // Parallel arrays for element data
  readonly types: Uint8Array
  readonly colors: Uint32Array
  // temperature: 0-255 (used for fire spread, melting, etc.)
  readonly temperature: Uint8Array
  // lifetime: for transient elements (fire, smoke, sparks)
  readonly lifetime: Uint8Array
  // updated flag: prevents double-update per frame
  readonly updated: Uint8Array

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.size = width * height
    this.types = new Uint8Array(this.size)
    this.colors = new Uint32Array(this.size)
    this.temperature = new Uint8Array(this.size)
    this.lifetime = new Uint8Array(this.size)
    this.updated = new Uint8Array(this.size)
  }

  idx(x: number, y: number): number {
    return y * this.width + x
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && x < this.width && y >= 0 && y < this.height
  }

  get(x: number, y: number): ElementType {
    if (!this.inBounds(x, y)) return ElementType.STONE
    return this.types[this.idx(x, y)] as ElementType
  }

  set(x: number, y: number, type: ElementType, fresh = true): void {
    if (!this.inBounds(x, y)) return
    const i = this.idx(x, y)
    this.types[i] = type
    if (fresh) {
      this.colors[i] = getElementColor(type)
      this.temperature[i] = type === ElementType.FIRE ? 200 : type === ElementType.LAVA ? 255 : 0
      this.lifetime[i] =
        type === ElementType.FIRE
          ? 50 + Math.floor(Math.random() * 80)
          : type === ElementType.SMOKE
            ? 80 + Math.floor(Math.random() * 120)
            : type === ElementType.STEAM
              ? 60 + Math.floor(Math.random() * 100)
              : type === ElementType.SPARK
                ? 5 + Math.floor(Math.random() * 15)
                : 255
    }
  }

  swap(x1: number, y1: number, x2: number, y2: number): void {
    const i1 = this.idx(x1, y1)
    const i2 = this.idx(x2, y2)
    ;[this.types[i1], this.types[i2]] = [this.types[i2], this.types[i1]]
    ;[this.colors[i1], this.colors[i2]] = [this.colors[i2], this.colors[i1]]
    ;[this.temperature[i1], this.temperature[i2]] = [this.temperature[i2], this.temperature[i1]]
    ;[this.lifetime[i1], this.lifetime[i2]] = [this.lifetime[i2], this.lifetime[i1]]
  }

  clear(): void {
    this.types.fill(0)
    this.colors.fill(0)
    this.temperature.fill(0)
    this.lifetime.fill(0)
    this.updated.fill(0)
  }

  clearUpdated(): void {
    this.updated.fill(0)
  }

  isUpdated(x: number, y: number): boolean {
    return this.updated[this.idx(x, y)] === 1
  }

  markUpdated(x: number, y: number): void {
    this.updated[this.idx(x, y)] = 1
  }

  countNonEmpty(): number {
    let count = 0
    for (let i = 0; i < this.size; i++) {
      if (this.types[i] !== ElementType.EMPTY) count++
    }
    return count
  }

  drawCircle(cx: number, cy: number, radius: number, type: ElementType): void {
    const r2 = radius * radius
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= r2) {
          const x = cx + dx
          const y = cy + dy
          if (this.inBounds(x, y)) {
            if (type === ElementType.EMPTY || this.get(x, y) !== ElementType.STONE) {
              this.set(x, y, type)
            }
          }
        }
      }
    }
  }

  getTemperature(x: number, y: number): number {
    if (!this.inBounds(x, y)) return 0
    return this.temperature[this.idx(x, y)]
  }

  setTemperature(x: number, y: number, temp: number): void {
    if (!this.inBounds(x, y)) return
    this.temperature[this.idx(x, y)] = Math.max(0, Math.min(255, temp))
  }

  getLifetime(x: number, y: number): number {
    if (!this.inBounds(x, y)) return 0
    return this.lifetime[this.idx(x, y)]
  }

  decrementLifetime(x: number, y: number): void {
    if (!this.inBounds(x, y)) return
    const i = this.idx(x, y)
    if (this.lifetime[i] > 0) this.lifetime[i]--
  }
}

// Generate a seeded "random" index shuffle for a row
// Alternates left-to-right and right-to-left to avoid bias
export function buildUpdateOrder(width: number): { ltr: Uint16Array; rtl: Uint16Array } {
  const ltr = new Uint16Array(width)
  const rtl = new Uint16Array(width)
  for (let x = 0; x < width; x++) {
    ltr[x] = x
    rtl[x] = width - 1 - x
  }
  return { ltr, rtl }
}

// Count elements of a specific type in the grid
export function countElementType(grid: Grid, type: ElementType): number {
  let count = 0
  for (let i = 0; i < grid.size; i++) {
    if (grid.types[i] === (type as number)) count++
  }
  return count
}

// Valid element type check (not STONE which we use as boundary)
export function isValidElementType(n: number): n is ElementType {
  return n >= 0 && n < ELEMENT_COUNT
}
