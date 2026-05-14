import { describe, it, expect, beforeEach } from 'vitest'
import { Simulator } from '../src/simulation/simulator'
import { ElementType } from '../src/types'

describe('Simulator', () => {
  let sim: Simulator

  beforeEach(() => {
    sim = new Simulator(20, 20)
  })

  it('initializes with empty grid', () => {
    expect(sim.grid.countNonEmpty()).toBe(0)
    expect(sim.generation).toBe(0)
  })

  it('increments generation on step', () => {
    sim.step()
    expect(sim.generation).toBe(1)
    sim.step()
    expect(sim.generation).toBe(2)
  })

  it('sand falls down over multiple steps', () => {
    // Place sand at top-center
    sim.grid.set(10, 0, ElementType.SAND)
    expect(sim.grid.get(10, 0)).toBe(ElementType.SAND)

    // Run several steps
    for (let i = 0; i < 5; i++) {
      sim.step()
    }

    // Sand should have moved down (not still at row 0)
    expect(sim.grid.get(10, 0)).toBe(ElementType.EMPTY)
  })

  it('sand settles at the bottom', () => {
    // Place sand near bottom
    sim.grid.set(10, 18, ElementType.SAND)

    for (let i = 0; i < 10; i++) {
      sim.step()
    }

    // Sand should be at row 19 (bottom)
    expect(sim.grid.get(10, 19)).toBe(ElementType.SAND)
  })

  it('sand sits on stone', () => {
    // Create a stone cup so sand can't slide off diagonally
    sim.grid.set(10, 15, ElementType.STONE)
    sim.grid.set(9, 15, ElementType.STONE)
    sim.grid.set(11, 15, ElementType.STONE)
    sim.grid.set(9, 14, ElementType.STONE)
    sim.grid.set(11, 14, ElementType.STONE)
    sim.grid.set(10, 13, ElementType.SAND)

    for (let i = 0; i < 20; i++) {
      sim.step()
    }

    // Sand should rest at (10, 14) — on top of the stone floor, inside the cup
    expect(sim.grid.get(10, 14)).toBe(ElementType.SAND)
    expect(sim.grid.get(10, 15)).toBe(ElementType.STONE)
  })

  it('water flows to lower positions', () => {
    sim.grid.set(10, 0, ElementType.WATER)

    for (let i = 0; i < 10; i++) {
      sim.step()
    }

    // Water should have moved down
    expect(sim.grid.get(10, 0)).toBe(ElementType.EMPTY)
  })

  it('reset clears the grid and generation', () => {
    sim.grid.set(5, 5, ElementType.SAND)
    sim.step()
    sim.step()
    expect(sim.generation).toBeGreaterThan(0)

    sim.reset()
    expect(sim.grid.countNonEmpty()).toBe(0)
    expect(sim.generation).toBe(0)
  })

  it('fire burns out over time', () => {
    // Place fire surrounded by empty space
    sim.grid.set(10, 10, ElementType.FIRE)
    expect(sim.grid.get(10, 10)).toBe(ElementType.FIRE)

    // Run many steps - fire should eventually disappear
    let fireGone = false
    for (let i = 0; i < 300; i++) {
      sim.step()
      const center = sim.grid.get(10, 10)
      if (center !== ElementType.FIRE) {
        fireGone = true
        break
      }
    }
    expect(fireGone).toBe(true)
  })

  it('stone does not move', () => {
    sim.grid.set(10, 5, ElementType.STONE)

    for (let i = 0; i < 50; i++) {
      sim.step()
    }

    expect(sim.grid.get(10, 5)).toBe(ElementType.STONE)
  })

  it('metal does not move', () => {
    sim.grid.set(5, 5, ElementType.METAL)

    for (let i = 0; i < 50; i++) {
      sim.step()
    }

    expect(sim.grid.get(5, 5)).toBe(ElementType.METAL)
  })

  it('void destroys neighboring elements', () => {
    sim.grid.set(10, 10, ElementType.VOID)
    sim.grid.set(11, 10, ElementType.SAND)

    for (let i = 0; i < 5; i++) {
      sim.step()
    }

    // The sand next to void should be destroyed
    expect(sim.grid.get(11, 10)).toBe(ElementType.EMPTY)
    // Void itself remains
    expect(sim.grid.get(10, 10)).toBe(ElementType.VOID)
  })

  it('snow falls slower than sand', () => {
    // Place both snow and sand at same height, track how far they fall
    const testSim = new Simulator(10, 30)
    testSim.grid.set(3, 0, ElementType.SAND)
    testSim.grid.set(7, 0, ElementType.SNOW)

    // Run 3 steps
    for (let i = 0; i < 3; i++) {
      testSim.step()
    }

    // Find where sand and snow ended up
    let sandRow = 0
    let snowRow = 0
    for (let y = 0; y < 30; y++) {
      if (testSim.grid.get(3, y) === ElementType.SAND) sandRow = y
      if (testSim.grid.get(7, y) === ElementType.SNOW) snowRow = y
    }

    // Sand should generally be at least as far down as snow
    // (snow has 0.7 chance, sand is deterministic)
    expect(sandRow).toBeGreaterThanOrEqual(snowRow)
  })
})
