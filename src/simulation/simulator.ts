import { ElementType } from '@/types'
import { Grid, buildUpdateOrder } from './grid'
import { ELEMENT_DEFS } from './elements'

const r = () => Math.random() < 0.5
const chance = (p: number) => Math.random() < p

// density: higher = heavier. Liquids/powders can displace lighter things.
function canDisplace(mover: ElementType, target: ElementType): boolean {
  if (target === ElementType.EMPTY) return true
  if (target === ElementType.STONE || target === ElementType.METAL) return false
  const moverDensity = ELEMENT_DEFS[mover].density
  const targetDensity = ELEMENT_DEFS[target].density
  return moverDensity > targetDensity && targetDensity !== 0
}

function isFlammable(type: ElementType): boolean {
  return ELEMENT_DEFS[type].flammable > 0
}

// Scan neighbors and apply fire spread / acid corrosion
function checkNeighborEffects(grid: Grid, x: number, y: number): void {
  const type = grid.get(x, y)

  // Fire spreads to flammable neighbors
  if (type === ElementType.FIRE || type === ElementType.LAVA) {
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]
    for (const [nx, ny] of neighbors) {
      if (!grid.inBounds(nx, ny)) continue
      const neighbor = grid.get(nx, ny)
      if (isFlammable(neighbor) && chance(0.008)) {
        grid.set(nx, ny, ElementType.FIRE)
        grid.markUpdated(nx, ny)
      }
      // Fire evaporates water → steam
      if (neighbor === ElementType.WATER && type === ElementType.FIRE && chance(0.05)) {
        grid.set(nx, ny, ElementType.STEAM)
        grid.markUpdated(nx, ny)
      }
      // Lava melts ice
      if (neighbor === ElementType.ICE && type === ElementType.LAVA && chance(0.02)) {
        grid.set(nx, ny, ElementType.WATER)
        grid.markUpdated(nx, ny)
      }
    }
  }

  // Acid corrodes non-acid elements
  if (type === ElementType.ACID) {
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]
    for (const [nx, ny] of neighbors) {
      if (!grid.inBounds(nx, ny)) continue
      const neighbor = grid.get(nx, ny)
      if (
        neighbor !== ElementType.EMPTY &&
        neighbor !== ElementType.ACID &&
        neighbor !== ElementType.STONE &&
        neighbor !== ElementType.METAL &&
        chance(0.005)
      ) {
        grid.set(nx, ny, ElementType.EMPTY)
        grid.markUpdated(nx, ny)
        // Acid itself may dissolve
        if (chance(0.3)) {
          grid.set(x, y, ElementType.EMPTY)
          grid.markUpdated(x, y)
          return
        }
      }
    }
  }

  // Spark ignites flammable neighbors
  if (type === ElementType.SPARK) {
    const neighbors = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ]
    for (const [nx, ny] of neighbors) {
      if (!grid.inBounds(nx, ny)) continue
      const neighbor = grid.get(nx, ny)
      if ((neighbor === ElementType.GAS || neighbor === ElementType.OIL) && chance(0.3)) {
        grid.set(nx, ny, ElementType.FIRE)
        grid.markUpdated(nx, ny)
      }
    }
  }
}

// Update rules for each element type
function updateSand(grid: Grid, x: number, y: number): void {
  // Fall straight down
  if (grid.inBounds(x, y + 1) && canDisplace(ElementType.SAND, grid.get(x, y + 1))) {
    grid.swap(x, y, x, y + 1)
    grid.markUpdated(x, y + 1)
    return
  }
  // Slide diagonally
  const dir = r() ? 1 : -1
  if (
    grid.inBounds(x + dir, y + 1) &&
    canDisplace(ElementType.SAND, grid.get(x + dir, y + 1))
  ) {
    grid.swap(x, y, x + dir, y + 1)
    grid.markUpdated(x + dir, y + 1)
    return
  }
  if (
    grid.inBounds(x - dir, y + 1) &&
    canDisplace(ElementType.SAND, grid.get(x - dir, y + 1))
  ) {
    grid.swap(x, y, x - dir, y + 1)
    grid.markUpdated(x - dir, y + 1)
  }
}

function updateWater(grid: Grid, x: number, y: number): void {
  // Fall down
  if (grid.inBounds(x, y + 1) && canDisplace(ElementType.WATER, grid.get(x, y + 1))) {
    grid.swap(x, y, x, y + 1)
    grid.markUpdated(x, y + 1)
    return
  }
  // Flow sideways (tries both directions)
  const dir = r() ? 1 : -1
  const steps = 1 + Math.floor(Math.random() * 3)
  for (let s = 1; s <= steps; s++) {
    const nx = x + dir * s
    if (!grid.inBounds(nx, y) || !canDisplace(ElementType.WATER, grid.get(nx, y))) break
    if (s === steps || !canDisplace(ElementType.WATER, grid.get(nx, y))) {
      grid.swap(x, y, nx, y)
      grid.markUpdated(nx, y)
      return
    }
  }
  for (let s = 1; s <= steps; s++) {
    const nx = x - dir * s
    if (!grid.inBounds(nx, y) || !canDisplace(ElementType.WATER, grid.get(nx, y))) break
    if (s === steps || !canDisplace(ElementType.WATER, grid.get(nx, y))) {
      grid.swap(x, y, nx, y)
      grid.markUpdated(nx, y)
      return
    }
  }
}

function updateLiquid(grid: Grid, x: number, y: number, type: ElementType): void {
  // Fall down
  if (grid.inBounds(x, y + 1) && canDisplace(type, grid.get(x, y + 1))) {
    grid.swap(x, y, x, y + 1)
    grid.markUpdated(x, y + 1)
    return
  }
  // Diagonal fall
  if (grid.inBounds(x + 1, y + 1) && canDisplace(type, grid.get(x + 1, y + 1))) {
    grid.swap(x, y, x + 1, y + 1)
    grid.markUpdated(x + 1, y + 1)
    return
  }
  if (grid.inBounds(x - 1, y + 1) && canDisplace(type, grid.get(x - 1, y + 1))) {
    grid.swap(x, y, x - 1, y + 1)
    grid.markUpdated(x - 1, y + 1)
    return
  }
  // Flow sideways
  const dir = r() ? 1 : -1
  if (grid.inBounds(x + dir, y) && canDisplace(type, grid.get(x + dir, y))) {
    grid.swap(x, y, x + dir, y)
    grid.markUpdated(x + dir, y)
    return
  }
  if (grid.inBounds(x - dir, y) && canDisplace(type, grid.get(x - dir, y))) {
    grid.swap(x, y, x - dir, y)
    grid.markUpdated(x - dir, y)
  }
}

function updateFire(grid: Grid, x: number, y: number): void {
  grid.decrementLifetime(x, y)
  if (grid.getLifetime(x, y) === 0) {
    grid.set(x, y, chance(0.4) ? ElementType.SMOKE : ElementType.EMPTY)
    return
  }

  // Fire rises
  const dy = -1
  const dx = r() ? 1 : -1
  if (grid.inBounds(x, y + dy) && grid.get(x, y + dy) === ElementType.EMPTY) {
    if (chance(0.6)) {
      grid.swap(x, y, x, y + dy)
      grid.markUpdated(x, y + dy)
      return
    }
  }
  if (
    grid.inBounds(x + dx, y + dy) &&
    grid.get(x + dx, y + dy) === ElementType.EMPTY &&
    chance(0.3)
  ) {
    grid.swap(x, y, x + dx, y + dy)
    grid.markUpdated(x + dx, y + dy)
  }

  // Randomly flicker color
  if (chance(0.3)) {
    const def = ELEMENT_DEFS[ElementType.FIRE]
    const variants = def.colorVariants ?? [def.color]
    grid.colors[grid.idx(x, y)] = variants[Math.floor(Math.random() * variants.length)]
  }
}

function updateSmoke(grid: Grid, x: number, y: number): void {
  grid.decrementLifetime(x, y)
  if (grid.getLifetime(x, y) === 0) {
    grid.set(x, y, ElementType.EMPTY)
    return
  }
  // Rise with drift
  const dx = r() ? 1 : -1
  const candidates = [
    [x, y - 1],
    [x + dx, y - 1],
    [x - dx, y - 1],
    [x + dx, y],
    [x - dx, y],
  ]
  for (const [nx, ny] of candidates) {
    if (
      grid.inBounds(nx, ny) &&
      grid.get(nx, ny) === ElementType.EMPTY &&
      chance(0.4)
    ) {
      grid.swap(x, y, nx, ny)
      grid.markUpdated(nx, ny)
      return
    }
  }
}

function updateSteam(grid: Grid, x: number, y: number): void {
  grid.decrementLifetime(x, y)
  if (grid.getLifetime(x, y) === 0) {
    // Steam condenses back to water
    grid.set(x, y, chance(0.5) ? ElementType.WATER : ElementType.EMPTY)
    return
  }
  // Rise
  const dx = r() ? 1 : -1
  if (grid.inBounds(x, y - 1) && grid.get(x, y - 1) === ElementType.EMPTY && chance(0.7)) {
    grid.swap(x, y, x, y - 1)
    grid.markUpdated(x, y - 1)
    return
  }
  if (
    grid.inBounds(x + dx, y - 1) &&
    grid.get(x + dx, y - 1) === ElementType.EMPTY &&
    chance(0.4)
  ) {
    grid.swap(x, y, x + dx, y - 1)
    grid.markUpdated(x + dx, y - 1)
  }
}

function updateGas(grid: Grid, x: number, y: number): void {
  // Gas rises, spreads, ignites near fire
  const dx = r() ? 1 : -1
  if (grid.inBounds(x, y - 1) && grid.get(x, y - 1) === ElementType.EMPTY && chance(0.5)) {
    grid.swap(x, y, x, y - 1)
    grid.markUpdated(x, y - 1)
    return
  }
  if (grid.inBounds(x + dx, y) && grid.get(x + dx, y) === ElementType.EMPTY && chance(0.3)) {
    grid.swap(x, y, x + dx, y)
    grid.markUpdated(x + dx, y)
  }
}

function updateIce(grid: Grid, x: number, y: number): void {
  // Melt near fire or lava
  const neighbors = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  for (const [nx, ny] of neighbors) {
    if (!grid.inBounds(nx, ny)) continue
    const n = grid.get(nx, ny)
    if ((n === ElementType.FIRE || n === ElementType.LAVA) && chance(0.02)) {
      grid.set(x, y, ElementType.WATER)
      return
    }
  }
}

function updateSnow(grid: Grid, x: number, y: number): void {
  // Snow falls slowly
  if (chance(0.7)) {
    if (grid.inBounds(x, y + 1) && canDisplace(ElementType.SNOW, grid.get(x, y + 1))) {
      grid.swap(x, y, x, y + 1)
      grid.markUpdated(x, y + 1)
      return
    }
    const dir = r() ? 1 : -1
    if (
      grid.inBounds(x + dir, y + 1) &&
      canDisplace(ElementType.SNOW, grid.get(x + dir, y + 1))
    ) {
      grid.swap(x, y, x + dir, y + 1)
      grid.markUpdated(x + dir, y + 1)
      return
    }
  }
  // Melt near fire/lava/steam
  const neighbors = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  for (const [nx, ny] of neighbors) {
    if (!grid.inBounds(nx, ny)) continue
    const n = grid.get(nx, ny)
    if (
      (n === ElementType.FIRE ||
        n === ElementType.LAVA ||
        n === ElementType.STEAM) &&
      chance(0.03)
    ) {
      grid.set(x, y, ElementType.WATER)
      return
    }
  }
}

function updatePlant(grid: Grid, x: number, y: number): void {
  // Grow in soil
  if (chance(0.002)) {
    const dirs = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
    ]
    for (const [nx, ny] of dirs) {
      if (grid.inBounds(nx, ny) && grid.get(nx, ny) === ElementType.SOIL && chance(0.5)) {
        grid.set(nx, ny, ElementType.PLANT)
        grid.markUpdated(nx, ny)
        return
      }
    }
    // Grow on water
    if (grid.inBounds(x, y + 1) && grid.get(x, y + 1) === ElementType.WATER && chance(0.01)) {
      grid.set(x, y + 1, ElementType.PLANT)
      grid.markUpdated(x, y + 1)
    }
  }
}

function updateVoid(grid: Grid, x: number, y: number): void {
  const neighbors = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  for (const [nx, ny] of neighbors) {
    if (!grid.inBounds(nx, ny)) continue
    const n = grid.get(nx, ny)
    if (n !== ElementType.EMPTY && n !== ElementType.STONE && n !== ElementType.VOID) {
      grid.set(nx, ny, ElementType.EMPTY)
      grid.markUpdated(nx, ny)
    }
  }
}

function updateClone(grid: Grid, x: number, y: number): void {
  // Clone adjacent non-empty, non-clone, non-void element into empty spaces
  const neighbors = [
    [x - 1, y],
    [x + 1, y],
    [x, y - 1],
    [x, y + 1],
  ]
  let templateType: ElementType | null = null
  const emptySpots: [number, number][] = []

  for (const [nx, ny] of neighbors) {
    if (!grid.inBounds(nx, ny)) continue
    const n = grid.get(nx, ny)
    if (n === ElementType.EMPTY) {
      emptySpots.push([nx, ny])
    } else if (
      n !== ElementType.CLONE &&
      n !== ElementType.VOID &&
      n !== ElementType.STONE
    ) {
      templateType = n
    }
  }

  if (templateType !== null && emptySpots.length > 0 && chance(0.1)) {
    const [tx, ty] = emptySpots[Math.floor(Math.random() * emptySpots.length)]
    grid.set(tx, ty, templateType)
    grid.markUpdated(tx, ty)
  }
}

function updateSpark(grid: Grid, x: number, y: number): void {
  grid.decrementLifetime(x, y)
  if (grid.getLifetime(x, y) === 0) {
    grid.set(x, y, ElementType.EMPTY)
    return
  }
  // Spark moves randomly
  const dx = r() ? 1 : -1
  const dy = r() ? 1 : -1
  const candidates = [
    [x + dx, y],
    [x, y + dy],
    [x + dx, y + dy],
  ]
  for (const [nx, ny] of candidates) {
    if (grid.inBounds(nx, ny) && grid.get(nx, ny) === ElementType.EMPTY && chance(0.5)) {
      grid.swap(x, y, nx, ny)
      grid.markUpdated(nx, ny)
      return
    }
  }
}

function updateAsh(grid: Grid, x: number, y: number): void {
  // Ash falls slowly
  if (chance(0.4)) {
    if (grid.inBounds(x, y + 1) && canDisplace(ElementType.ASH, grid.get(x, y + 1))) {
      grid.swap(x, y, x, y + 1)
      grid.markUpdated(x, y + 1)
      return
    }
    const dir = r() ? 1 : -1
    if (
      grid.inBounds(x + dir, y + 1) &&
      canDisplace(ElementType.ASH, grid.get(x + dir, y + 1))
    ) {
      grid.swap(x, y, x + dir, y + 1)
      grid.markUpdated(x + dir, y + 1)
    }
  }
}

export class Simulator {
  readonly grid: Grid
  private frameCount = 0
  private updateOrders: { ltr: Uint16Array; rtl: Uint16Array }

  constructor(width: number, height: number) {
    this.grid = new Grid(width, height)
    this.updateOrders = buildUpdateOrder(width)
  }

  step(): void {
    this.grid.clearUpdated()
    this.frameCount++

    // Process bottom-to-top (so falling elements don't double-update)
    for (let y = this.grid.height - 1; y >= 0; y--) {
      // Alternate left/right scan to avoid directional bias
      const order =
        this.frameCount % 2 === 0 ? this.updateOrders.ltr : this.updateOrders.rtl
      for (let xi = 0; xi < this.grid.width; xi++) {
        const x = order[xi]
        if (this.grid.isUpdated(x, y)) continue

        const type = this.grid.get(x, y)
        if (type === ElementType.EMPTY) continue

        // Apply neighbor effects first
        checkNeighborEffects(this.grid, x, y)

        // Skip if destroyed by neighbor effect
        if (this.grid.get(x, y) === ElementType.EMPTY) continue

        switch (type) {
          case ElementType.SAND:
            updateSand(this.grid, x, y)
            break
          case ElementType.WATER:
            updateWater(this.grid, x, y)
            break
          case ElementType.LAVA:
            updateLiquid(this.grid, x, y, ElementType.LAVA)
            break
          case ElementType.OIL:
            updateLiquid(this.grid, x, y, ElementType.OIL)
            break
          case ElementType.ACID:
            updateLiquid(this.grid, x, y, ElementType.ACID)
            break
          case ElementType.FIRE:
            updateFire(this.grid, x, y)
            break
          case ElementType.SMOKE:
            updateSmoke(this.grid, x, y)
            break
          case ElementType.STEAM:
            updateSteam(this.grid, x, y)
            break
          case ElementType.GAS:
            updateGas(this.grid, x, y)
            break
          case ElementType.ICE:
            updateIce(this.grid, x, y)
            break
          case ElementType.SNOW:
            updateSnow(this.grid, x, y)
            break
          case ElementType.PLANT:
            updatePlant(this.grid, x, y)
            break
          case ElementType.VOID:
            updateVoid(this.grid, x, y)
            break
          case ElementType.CLONE:
            updateClone(this.grid, x, y)
            break
          case ElementType.SPARK:
            updateSpark(this.grid, x, y)
            break
          case ElementType.ASH:
            updateAsh(this.grid, x, y)
            break
          case ElementType.SOIL:
          case ElementType.STONE:
          case ElementType.WOOD:
          case ElementType.METAL:
            // Static solids — no movement
            break
        }
      }
    }
  }

  reset(): void {
    this.grid.clear()
    this.frameCount = 0
  }

  get generation(): number {
    return this.frameCount
  }
}
