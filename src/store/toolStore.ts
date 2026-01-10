import { create } from 'zustand'

export type ToolType =
    | 'select'
    | 'move'
    | 'rotate'
    | 'scale'
    | 'extrude'
    | 'boolean'
    | 'bevel'

export interface ToolState {
    activeTool: ToolType

    // Boolean operation settings
    booleanOperation: 'union' | 'subtract' | 'intersect'

    // Extrude settings
    extrudeDistance: number

    // Bevel settings
    bevelOffset: number

    // Actions
    setActiveTool: (tool: ToolType) => void
    setBooleanOperation: (op: 'union' | 'subtract' | 'intersect') => void
    setExtrudeDistance: (distance: number) => void
    setBevelOffset: (offset: number) => void
}

export const useToolStore = create<ToolState>((set) => ({
    activeTool: 'select',
    booleanOperation: 'union',
    extrudeDistance: 1,
    bevelOffset: 0.1,

    setActiveTool: (tool) => set({ activeTool: tool }),
    setBooleanOperation: (op) => set({ booleanOperation: op }),
    setExtrudeDistance: (distance) => set({ extrudeDistance: distance }),
    setBevelOffset: (offset) => set({ bevelOffset: offset })
}))
