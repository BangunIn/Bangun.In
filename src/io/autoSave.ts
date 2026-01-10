// Auto-save functionality using localStorage

const AUTO_SAVE_KEY = 'bangun-in-autosave'
const AUTO_SAVE_INTERVAL = 30000 // 30 seconds

export interface SceneSnapshot {
    timestamp: number
    objects: any[]
    camera: {
        position: [number, number, number]
        target: [number, number, number]
    }
}

// Save scene to localStorage
export function saveToLocalStorage(snapshot: SceneSnapshot): void {
    try {
        const serialized = JSON.stringify(snapshot)
        localStorage.setItem(AUTO_SAVE_KEY, serialized)
        console.log('Scene auto-saved at:', new Date(snapshot.timestamp).toLocaleTimeString())
    } catch (error) {
        console.error('Failed to auto-save:', error)
        // Handle quota exceeded error
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
            console.warn('LocalStorage quota exceeded. Clearing old saves...')
            clearAutoSave()
        }
    }
}

// Load scene from localStorage
export function loadFromLocalStorage(): SceneSnapshot | null {
    try {
        const serialized = localStorage.getItem(AUTO_SAVE_KEY)
        if (!serialized) return null

        const snapshot = JSON.parse(serialized) as SceneSnapshot
        console.log('Scene loaded from auto-save:', new Date(snapshot.timestamp).toLocaleString())
        return snapshot
    } catch (error) {
        console.error('Failed to load auto-save:', error)
        return null
    }
}

// Clear auto-save
export function clearAutoSave(): void {
    localStorage.removeItem(AUTO_SAVE_KEY)
    console.log('Auto-save cleared')
}

// Check if auto-save exists
export function hasAutoSave(): boolean {
    return localStorage.getItem(AUTO_SAVE_KEY) !== null
}

// Get auto-save timestamp
export function getAutoSaveTimestamp(): number | null {
    const snapshot = loadFromLocalStorage()
    return snapshot?.timestamp ?? null
}

// Auto-save manager class
export class AutoSaveManager {
    private intervalId: number | null = null
    private getSnapshot: () => SceneSnapshot

    constructor(getSnapshot: () => SceneSnapshot) {
        this.getSnapshot = getSnapshot
    }

    start(): void {
        if (this.intervalId !== null) {
            console.warn('Auto-save already running')
            return
        }

        console.log('Auto-save enabled (every 30 seconds)')

        // Save immediately
        this.save()

        // Then save periodically
        this.intervalId = window.setInterval(() => {
            this.save()
        }, AUTO_SAVE_INTERVAL)
    }

    stop(): void {
        if (this.intervalId !== null) {
            clearInterval(this.intervalId)
            this.intervalId = null
            console.log('Auto-save disabled')
        }
    }

    save(): void {
        const snapshot = this.getSnapshot()
        saveToLocalStorage(snapshot)
    }

    isRunning(): boolean {
        return this.intervalId !== null
    }
}

// Project file format (extends glTF with app-specific metadata)
export interface ProjectFile {
    version: string
    metadata: {
        name: string
        created: number
        modified: number
        author?: string
    }
    scene: any // glTF JSON or reference
    appState: {
        camera: {
            position: [number, number, number]
            target: [number, number, number]
        }
        selection: string[]
        ui?: {
            activeTool?: string
            panelStates?: any
        }
    }
}

// Create project file
export function createProjectFile(
    name: string,
    sceneData: any,
    appState: ProjectFile['appState']
): ProjectFile {
    return {
        version: '1.0.0',
        metadata: {
            name,
            created: Date.now(),
            modified: Date.now()
        },
        scene: sceneData,
        appState
    }
}

// Save project file
export function saveProjectFile(projectFile: ProjectFile, filename: string = 'project.bangun') {
    const json = JSON.stringify(projectFile, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()

    setTimeout(() => URL.revokeObjectURL(url), 100)
}

// Load project file
export async function loadProjectFile(file: File): Promise<ProjectFile> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()

        reader.onload = (event) => {
            try {
                const json = event.target?.result as string
                const projectFile = JSON.parse(json) as ProjectFile
                resolve(projectFile)
            } catch (error) {
                reject(new Error('Invalid project file format'))
            }
        }

        reader.onerror = () => reject(new Error('Failed to read file'))
        reader.readAsText(file)
    })
}
