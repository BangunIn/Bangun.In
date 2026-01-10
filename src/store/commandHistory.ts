import * as THREE from 'three'

// Base Command interface
export interface Command {
    execute(): void
    undo(): void
    redo(): void
}

// Add Object Command
export class AddObjectCommand implements Command {
    private objectId: string
    private objectData: any
    private addObject: (obj: any) => void
    private removeObject: (id: string) => void

    constructor(
        objectId: string,
        objectData: any,
        addObject: (obj: any) => void,
        removeObject: (id: string) => void
    ) {
        this.objectId = objectId
        this.objectData = objectData
        this.addObject = addObject
        this.removeObject = removeObject
    }

    execute(): void {
        this.addObject(this.objectData)
    }

    undo(): void {
        this.removeObject(this.objectId)
    }

    redo(): void {
        this.execute()
    }
}

// Remove Object Command
export class RemoveObjectCommand implements Command {
    private objectId: string
    private objectData: any
    private addObject: (obj: any) => void
    private removeObject: (id: string) => void

    constructor(
        objectId: string,
        objectData: any,
        addObject: (obj: any) => void,
        removeObject: (id: string) => void
    ) {
        this.objectId = objectId
        this.objectData = objectData
        this.addObject = addObject
        this.removeObject = removeObject
    }

    execute(): void {
        this.removeObject(this.objectId)
    }

    undo(): void {
        this.addObject(this.objectData)
    }

    redo(): void {
        this.execute()
    }
}

// Transform Object Command (for move/rotate/scale)
export class TransformObjectCommand implements Command {
    private objectId: string
    private previousTransform: THREE.Matrix4
    private newTransform: THREE.Matrix4
    private updateObject: (id: string, updates: any) => void
    private applyTransform: (id: string, matrix: THREE.Matrix4) => void

    constructor(
        objectId: string,
        previousTransform: THREE.Matrix4,
        newTransform: THREE.Matrix4,
        updateObject: (id: string, updates: any) => void,
        applyTransform: (id: string, matrix: THREE.Matrix4) => void
    ) {
        this.objectId = objectId
        this.previousTransform = previousTransform.clone()
        this.newTransform = newTransform.clone()
        this.updateObject = updateObject
        this.applyTransform = applyTransform
    }

    execute(): void {
        this.applyTransform(this.objectId, this.newTransform)
    }

    undo(): void {
        this.applyTransform(this.objectId, this.previousTransform)
    }

    redo(): void {
        this.execute()
    }
}

// Modify Geometry Command (for boolean ops, extrude, etc.)
export class ModifyGeometryCommand implements Command {
    private objectId: string
    private previousGeometry: THREE.BufferGeometry | null
    private newGeometry: THREE.BufferGeometry
    private updateObject: (id: string, updates: any) => void

    constructor(
        objectId: string,
        previousGeometry: THREE.BufferGeometry | null,
        newGeometry: THREE.BufferGeometry,
        updateObject: (id: string, updates: any) => void
    ) {
        this.objectId = objectId
        this.previousGeometry = previousGeometry?.clone() ?? null
        this.newGeometry = newGeometry.clone()
        this.updateObject = updateObject
    }

    execute(): void {
        this.updateObject(this.objectId, { geometry: this.newGeometry })
    }

    undo(): void {
        if (this.previousGeometry) {
            this.updateObject(this.objectId, { geometry: this.previousGeometry })
        }
    }

    redo(): void {
        this.execute()
    }

    // Clean up geometries to prevent memory leaks
    dispose(): void {
        this.previousGeometry?.dispose()
        this.newGeometry.dispose()
    }
}

// Command History Manager
export class CommandHistory {
    private undoStack: Command[] = []
    private redoStack: Command[] = []
    private maxHistorySize: number = 50

    execute(command: Command): void {
        command.execute()
        this.undoStack.push(command)

        // Clear redo stack when new command is executed
        this.redoStack = []

        // Limit history size
        if (this.undoStack.length > this.maxHistorySize) {
            const removed = this.undoStack.shift()
            // Dispose geometry commands to free memory
            if (removed && 'dispose' in removed) {
                (removed as any).dispose()
            }
        }
    }

    undo(): boolean {
        const command = this.undoStack.pop()
        if (command) {
            command.undo()
            this.redoStack.push(command)
            return true
        }
        return false
    }

    redo(): boolean {
        const command = this.redoStack.pop()
        if (command) {
            command.redo()
            this.undoStack.push(command)
            return true
        }
        return false
    }

    canUndo(): boolean {
        return this.undoStack.length > 0
    }

    canRedo(): boolean {
        return this.redoStack.length > 0
    }

    clear(): void {
        // Dispose all geometry commands
        this.undoStack.forEach(cmd => {
            if ('dispose' in cmd) {
                (cmd as any).dispose()
            }
        })
        this.redoStack.forEach(cmd => {
            if ('dispose' in cmd) {
                (cmd as any).dispose()
            }
        })

        this.undoStack = []
        this.redoStack = []
    }

    getUndoStackSize(): number {
        return this.undoStack.length
    }

    getRedoStackSize(): number {
        return this.redoStack.length
    }
}
