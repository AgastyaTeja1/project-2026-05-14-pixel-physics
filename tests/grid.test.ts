import { describe, it, expect, beforeEach } from 'vitest'
import { Grid, countElementType } from '../src/simulation/grid'
import { ElementType } from '../src/types'

describe('Grid', () => {
  let grid: Grid

  beforeEach(() => {
    grid = new Grid(10, 10)
  })

  it('initializes with all empty cells', () => {
    for (let y = 0; y < 10; y++) {
      for (let x = 0; x < 10; x++) {
        expect(grid.get(x, y)).toBe(ElementType.EMPTY)
      }
    }
  })

  it('correctly sets and gets elements', () => {
    grid.set(5, 5, ElementType.SAND)
    expect(grid.get(5, 5)).toBe(ElementType.SAND)
  })

  it('returns STONE for out-of-bounds coordinates', () => {
    expect(grid.get(-1, 0)).toBe(ElementType.STONE)
    expect(grid.get(0, -1)).toBe(ElementType.STONE)
    expect(grid.get(10, 0)).toBe(ElementType.STONE)
    expect(grid.get(0, 10)).toBe(ElementType.STONE)
    expect(grid.get(100, 100)).toBe(ElementType.STONE)
  })

  it('correctly identifies in-bounds positions', () => {
    expect(grid.inBounds(0, 0)).toBe(true)
    expect(grid.inBounds(9, 9)).toBe(true)
    expect(grid.inBounds(5, 5)).toBe(true)
    expect(grid.inBounds(-1, 0)).toBe(false)
    expect(grid.inBounds(10, 0)).toBe(false)
    expect(grid.inBounds(0, 10)).toBe(false)
  })

  it('swaps elements correctly', () => {
    grid.set(0, 0, ElementType.SAND)
    grid.set(1, 0, ElementType.WATER)
    grid.swap(0, 0, 1, 0)
    expect(grid.get(0, 0)).toBe(ElementType.WATER)
    expect(grid.get(1, 0)).toBe(ElementType.SAND)
  })

  it('clears all cells', () => {
    grid.set(0, 0, ElementType.SAND)
    grid.set(5, 5, ElementType.WATER)
    grid.clear()
    expect(grid.get(0, 0)).toBe(ElementType.EMPTY)
    expect(grid.get(5, 5)).toBe(ElementType.EMPTY)
    expect(grid.countNonEmpty()).toBe(0)
  })

  it('correctly counts non-empty cells', () => {
    expect(grid.countNonEmpty()).toBe(0)
    grid.set(0, 0, ElementType.SAND)
    expect(grid.countNonEmpty()).toBe(1)
    grid.set(1, 1, ElementType.WATER)
    expect(grid.countNonEmpty()).toBe(2)
    grid.set(0, 0, ElementType.EMPTY)
    expect(grid.countNonEmpty()).toBe(1)
  })

  it('tracks update flags correctly', () => {
    expect(grid.isUpdated(0, 0)).toBe(false)
    grid.markUpdated(0, 0)
    expect(grid.isUpdated(0, 0)).toBe(true)
    grid.clearUpdated()
    expect(grid.isUpdated(0, 0)).toBe(false)
  })

  it('sets temperature correctly', () => {
    grid.setTemperature(3, 3, 200)
    expect(grid.getTemperature(3, 3)).toBe(200)
    // Clamps at 255
    grid.setTemperature(3, 3, 300)
    expect(grid.getTemperature(3, 3)).toBe(255)
    // Clamps at 0
    grid.setTemperature(3, 3, -10)
    expect(grid.getTemperature(3, 3)).toBe(0)
  })

  it('draws a circle of elements', () => {
    grid.drawCircle(5, 5, 2, ElementType.SAND)
    // Center should be sand
    expect(grid.get(5, 5)).toBe(ElementType.SAND)
    // Far outside should not be sand
    expect(grid.get(0, 0)).toBe(ElementType.EMPTY)
  })

  it('computes idx correctly', () => {
    expect(grid.idx(0, 0)).toBe(0)
    expect(grid.idx(1, 0)).toBe(1)
    expect(grid.idx(0, 1)).toBe(10)
    expect(grid.idx(9, 9)).toBe(99)
  })

  it('counts specific element type', () => {
    grid.set(0, 0, ElementType.SAND)
    grid.set(1, 0, ElementType.SAND)
    grid.set(2, 0, ElementType.WATER)
    expect(countElementType(grid, ElementType.SAND)).toBe(2)
    expect(countElementType(grid, ElementType.WATER)).toBe(1)
    expect(countElementType(grid, ElementType.FIRE)).toBe(0)
  })

  it('width and height are correct', () => {
    const g = new Grid(20, 15)
    expect(g.width).toBe(20)
    expect(g.height).toBe(15)
    expect(g.size).toBe(300)
  })

  it('lifetime decrements correctly', () => {
    grid.set(3, 3, ElementType.FIRE)
    const initial = grid.getLifetime(3, 3)
    expect(initial).toBeGreaterThan(0)
    grid.decrementLifetime(3, 3)
    expect(grid.getLifetime(3, 3)).toBe(initial - 1)
  })
})
