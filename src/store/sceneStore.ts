import { create } from 'zustand'
import * as THREE from 'three'
import { CommandHistory, AddObjectCommand, RemoveObjectCommand } from './commandHistory'

export interface SceneObject {
    id: string
    name: string
    type: 'mesh' | 'light' | 'camera' | 'group'
    object3D?: THREE.Object3D
    visible: boolean
    locked: boolean
    children?: string[]
    primitiveType?: 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus'
    proceduralType?: 'apple' | 'orange' | 'banana'
    color?: string
}

interface SceneState {
    objects: Map<string, SceneObject>
    selectedIds: Set<string>
    commandHistory: CommandHistory

    // Actions
    addObject: (object: SceneObject) => void
    removeObject: (id: string) => void
    updateObject: (id: string, updates: Partial<SceneObject>) => void
    selectObject: (id: string, multi?: boolean) => void
    clearSelection: () => void
    getSelected: () => SceneObject[]

    // Undo/Redo
    undo: () => void
    redo: () => void
    canUndo: () => boolean
    canRedo: () => boolean
}

export const useSceneStore = create<SceneState>((set, get) => ({
    objects: new Map(),
    selectedIds: new Set(),
    commandHistory: new CommandHistory(),

    addObject: (object) => {
        const state = get()
        const command = new AddObjectCommand(
            object.id,
            object,
            (obj) => {
                console.log('AddObject execute:', obj.id)
                set((state) => {
                    const newObjects = new Map(state.objects)
                    newObjects.set(obj.id, obj)
                    return { objects: newObjects }
                })
            },
            (id) => {
                console.log('AddObject undo:', id)
                set((state) => {
                    const newObjects = new Map(state.objects)
                    newObjects.delete(id)
                    return { objects: newObjects }
                })
            }
        )
        console.log('Executing AddObjectCommand, history before:', state.commandHistory.canUndo())
        state.commandHistory.execute(command)
        console.log('History after:', state.commandHistory.canUndo())
    },

    removeObject: (id) => {
        const state = get()
        const object = state.objects.get(id)
        if (!object) return

        const command = new RemoveObjectCommand(
            id,
            object,
            (obj) => set((state) => {
                const newObjects = new Map(state.objects)
                newObjects.set(obj.id, obj)
                return { objects: newObjects }
            }),
            (id) => set((state) => {
                const newObjects = new Map(state.objects)
                newObjects.delete(id)
                const newSelected = new Set(state.selectedIds)
                newSelected.delete(id)
                return { objects: newObjects, selectedIds: newSelected }
            })
        )
        state.commandHistory.execute(command)
    },

    updateObject: (id, updates) => set((state) => {
        const object = state.objects.get(id)
        if (!object) return state

        const newObjects = new Map(state.objects)
        newObjects.set(id, { ...object, ...updates })
        return { objects: newObjects }
    }),

    selectObject: (id, multi = false) => set((state) => {
        const newSelected = multi ? new Set(state.selectedIds) : new Set<string>()

        if (newSelected.has(id)) {
            newSelected.delete(id)
        } else {
            newSelected.add(id)
        }

        return { selectedIds: newSelected }
    }),

    clearSelection: () => set({ selectedIds: new Set() }),

    getSelected: () => {
        const state = get()
        const selected: SceneObject[] = []
        state.selectedIds.forEach(id => {
            const obj = state.objects.get(id)
            if (obj) selected.push(obj)
        })
        return selected
    },

    undo: () => {
        const state = get()
        console.log('Undo called, can undo:', state.commandHistory.canUndo())
        state.commandHistory.undo()
    },

    redo: () => {
        const state = get()
        console.log('Redo called, can redo:', state.commandHistory.canRedo())
        state.commandHistory.redo()
    },

    canUndo: () => {
        const state = get()
        return state.commandHistory.canUndo()
    },

    canRedo: () => {
        const state = get()
        return state.commandHistory.canRedo()
    }
}))
