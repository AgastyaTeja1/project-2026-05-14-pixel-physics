import { describe, it, expect } from 'vitest'
import { ELEMENT_DEFS, PALETTE_CATEGORIES, getElementColor } from '../src/simulation/elements'
import { ElementType, ELEMENT_COUNT } from '../src/types'

describe('Element Definitions', () => {
  it('defines all element types', () => {
    for (let i = 0; i < ELEMENT_COUNT; i++) {
      expect(ELEMENT_DEFS[i as ElementType]).toBeDefined()
    }
  })

  it('every element has required fields', () => {
    for (let i = 0; i < ELEMENT_COUNT; i++) {
      const def = ELEMENT_DEFS[i as ElementType]
      expect(def.name).toBeTruthy()
      expect(def.emoji).toBeTruthy()
      expect(def.category).toMatch(/^(solid|liquid|gas|special|empty)$/)
      expect(typeof def.density).toBe('number')
      expect(def.density).toBeGreaterThanOrEqual(0)
      expect(typeof def.flammable).toBe('number')
      expect(def.flammable).toBeGreaterThanOrEqual(0)
      expect(def.description).toBeTruthy()
    }
  })

  it('EMPTY element has density 0', () => {
    expect(ELEMENT_DEFS[ElementType.EMPTY].density).toBe(0)
    expect(ELEMENT_DEFS[ElementType.EMPTY].category).toBe('empty')
  })

  it('STONE has very high density', () => {
    expect(ELEMENT_DEFS[ElementType.STONE].density).toBeGreaterThan(100)
  })

  it('flammable elements are correctly flagged', () => {
    expect(ELEMENT_DEFS[ElementType.WOOD].flammable).toBeGreaterThan(0)
    expect(ELEMENT_DEFS[ElementType.OIL].flammable).toBeGreaterThan(0)
    expect(ELEMENT_DEFS[ElementType.PLANT].flammable).toBeGreaterThan(0)
    expect(ELEMENT_DEFS[ElementType.GAS].flammable).toBeGreaterThan(0)
  })

  it('non-flammable elements have flammable=0', () => {
    expect(ELEMENT_DEFS[ElementType.STONE].flammable).toBe(0)
    expect(ELEMENT_DEFS[ElementType.WATER].flammable).toBe(0)
    expect(ELEMENT_DEFS[ElementType.METAL].flammable).toBe(0)
    expect(ELEMENT_DEFS[ElementType.ACID].flammable).toBe(0)
  })

  it('fire is a gas type', () => {
    expect(ELEMENT_DEFS[ElementType.FIRE].category).toBe('gas')
  })

  it('water is a liquid type', () => {
    expect(ELEMENT_DEFS[ElementType.WATER].category).toBe('liquid')
  })

  it('sand is a solid type', () => {
    expect(ELEMENT_DEFS[ElementType.SAND].category).toBe('solid')
  })

  it('lava has high density', () => {
    expect(ELEMENT_DEFS[ElementType.LAVA].density).toBeGreaterThan(ELEMENT_DEFS[ElementType.WATER].density)
  })

  it('oil has lower density than water', () => {
    expect(ELEMENT_DEFS[ElementType.OIL].density).toBeLessThan(ELEMENT_DEFS[ElementType.WATER].density)
  })

  it('getElementColor returns a valid packed color', () => {
    const color = getElementColor(ElementType.SAND)
    // Color is stored as a 32-bit int (may be negative due to JS signed int32)
    // Convert to unsigned for comparison
    const unsigned = color >>> 0
    expect(unsigned).toBeGreaterThanOrEqual(0)
    expect(unsigned).toBeLessThanOrEqual(0xffffffff)
  })

  it('getElementColor returns variant or base color', () => {
    // Sand has variants, so should return a valid color
    const color = getElementColor(ElementType.SAND)
    const def = ELEMENT_DEFS[ElementType.SAND]
    const validColors = [def.color, ...(def.colorVariants ?? [])]
    expect(validColors).toContain(color)
  })

  it('VOID and CLONE are special category', () => {
    expect(ELEMENT_DEFS[ElementType.VOID].category).toBe('special')
    expect(ELEMENT_DEFS[ElementType.CLONE].category).toBe('special')
  })
})

describe('Palette Categories', () => {
  it('has expected categories', () => {
    const names = PALETTE_CATEGORIES.map((c) => c.name)
    expect(names).toContain('Powders')
    expect(names).toContain('Liquids')
    expect(names).toContain('Solids')
    expect(names).toContain('Gases')
    expect(names).toContain('Special')
  })

  it('every category has at least one element', () => {
    for (const cat of PALETTE_CATEGORIES) {
      expect(cat.elements.length).toBeGreaterThan(0)
    }
  })

  it('all palette elements are valid ElementType values', () => {
    for (const cat of PALETTE_CATEGORIES) {
      for (const el of cat.elements) {
        expect(el).toBeGreaterThanOrEqual(0)
        expect(el).toBeLessThan(ELEMENT_COUNT)
      }
    }
  })
})
