import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { IndexeddbPersistence } from 'y-indexeddb'
import { Awareness } from 'y-protocols/awareness'

// Y.js Document - the CRDT that holds our shared state
export const ydoc = new Y.Doc()

// Shared types for collaborative editing
export const yObjects = ydoc.getMap('objects') // Scene objects
export const ySelection = ydoc.getMap('selection') // User selections
export const yAwareness = ydoc.getMap('awareness') // User cursers/presence

// WebSocket provider for real-time sync
let websocketProvider: WebsocketProvider | null = null

// IndexedDB persistence for offline support
let indexeddbProvider: IndexeddbPersistence | null = null

export interface CollaborationConfig {
    wsUrl: string
    roomName: string
    username: string
    userColor?: string
}

// Initialize collaboration
export function initCollaboration(config: CollaborationConfig): WebsocketProvider {
    // Use provided WebSocket URL or default to localhost
    const wsUrl = config.wsUrl || 'ws://localhost:1234'

    // Create WebSocket provider
    websocketProvider = new WebsocketProvider(
        wsUrl,
        config.roomName,
        ydoc,
        {
            connect: true,
            // Awareness allows us to track cursor positions, selections, etc.
            awareness: new Awareness(ydoc)
        }
    )

    // Set local user info
    websocketProvider.awareness.setLocalStateField('user', {
        name: config.username,
        color: config.userColor || generateRandomColor()
    })

    // Create IndexedDB persistence for offline support
    indexeddbProvider = new IndexeddbPersistence(config.roomName, ydoc)

    // Connection event handlers
    websocketProvider.on('status', (event: { status: string }) => {
        console.log('WebSocket status:', event.status)
    })

    websocketProvider.on('sync', (isSynced: boolean) => {
        console.log('Sync status:', isSynced ? 'Synced ✓' : 'Syncing...')
    })

    return websocketProvider
}

// Disconnect from collaboration
export function disconnectCollaboration() {
    if (websocketProvider) {
        websocketProvider.destroy()
        websocketProvider = null
    }

    if (indexeddbProvider) {
        indexeddbProvider.destroy()
        indexeddbProvider = null
    }
}

// Get current provider (for accessing awareness, connection state, etc.)
export function getProvider(): WebsocketProvider | null {
    return websocketProvider
}

// Helper: Generate random color for users
function generateRandomColor(): string {
    const hue = Math.floor(Math.random() * 360)
    return `hsl(${hue}, 70%, 60%)`
}

// Sync scene object to Y.js
export function syncObjectToYjs(id: string, objectData: any) {
    yObjects.set(id, objectData)
}

// Remove object from Y.js
export function removeObjectFromYjs(id: string) {
    yObjects.delete(id)
}

// Update object in Y.js
export function updateObjectInYjs(id: string, updates: any) {
    const current = yObjects.get(id)
    if (current) {
        yObjects.set(id, { ...current, ...updates })
    }
}

// Sync selection to Y.js (for awareness)
export function syncSelectionToYjs(userId: string, selectedIds: string[]) {
    const provider = getProvider()
    if (provider && provider.awareness) {
        provider.awareness.setLocalStateField('selection', selectedIds)
    }
}

// Get all users' awareness states
export function getAwarenessStates() {
    const provider = getProvider()
    if (!provider || !provider.awareness) return []

    const states: any[] = []
    provider.awareness.getStates().forEach((state, clientId) => {
        states.push({ clientId, ...state })
    })

    return states
}

// Subscribe to Y.js changes
export function observeObjects(callback: (event: any) => void) {
    yObjects.observe(callback)
    return () => yObjects.unobserve(callback)
}

export function observeSelection(callback: (event: any) => void) {
    ySelection.observe(callback)
    return () => ySelection.unobserve(callback)
}

// Subscribe to awareness changes (other users joining, leaving, moving cursor)
export function observeAwareness(callback: (changed: number[], origin: any) => void) {
    const provider = getProvider()
    if (provider && provider.awareness) {
        provider.awareness.on('change', callback)
        return () => provider.awareness.off('change', callback)
    }
    return () => { }
}
