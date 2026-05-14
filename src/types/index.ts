export const enum ElementType {
  EMPTY = 0,
  SAND = 1,
  WATER = 2,
  STONE = 3,
  WOOD = 4,
  FIRE = 5,
  SMOKE = 6,
  STEAM = 7,
  LAVA = 8,
  ICE = 9,
  OIL = 10,
  ACID = 11,
  PLANT = 12,
  SOIL = 13,
  METAL = 14,
  SNOW = 15,
  GAS = 16,
  VOID = 17,
  CLONE = 18,
  SPARK = 19,
  ASH = 20,
}

export const ELEMENT_COUNT = 21

export interface ElementDef {
  name: string
  color: number
  colorVariants?: number[]
  category: 'solid' | 'liquid' | 'gas' | 'special' | 'empty'
  density: number
  flammable: number
  description: string
  emoji: string
}

export interface SimConfig {
  width: number
  height: number
  cellSize: number
}

export interface SimStats {
  fps: number
  cellCount: number
  activeCount: number
  generation: number
}

export interface BrushState {
  element: ElementType
  size: number
  active: boolean
}

export interface PaletteCategory {
  name: string
  elements: ElementType[]
}
