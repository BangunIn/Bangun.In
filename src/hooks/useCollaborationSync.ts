import { useEffect } from 'react'
import { useSceneStore } from '../store/sceneStore'
import { useCollaborationStore } from '../store/collaborationStore'
import {
    observeObjects,
    observeAwareness,
    syncObjectToYjs,
    getAwarenessStates
} from '../collaboration/yjsProvider'

// Hook to sync Zustand store with Y.js
export function useCollaborationSync() {
    const isConnected = useCollaborationStore(state => state.isConnected)
    const setOnlineUsers = useCollaborationStore(state => state.setOnlineUsers)
    const objects = useSceneStore(state => state.objects)

    useEffect(() => {
        if (!isConnected) return

        // Subscribe to Y.js object changes (from other users)
        const unsubscribeObjects = observeObjects((event: any) => {
            event.changes.keys.forEach((change: any, key: string) => {
                if (change.action === 'add' || change.action === 'update') {
                    const objectData = event.target.get(key)
                    const existingObject = useSceneStore.getState().objects.get(key)
                    if (!existingObject || JSON.stringify(existingObject) !== JSON.stringify(objectData)) {
                        useSceneStore.setState((state) => {
                            const newObjects = new Map(state.objects)
                            newObjects.set(key, objectData)
                            return { objects: newObjects }
                        })
                    }
                } else if (change.action === 'delete') {
                    useSceneStore.setState((state) => {
                        const newObjects = new Map(state.objects)
                        newObjects.delete(key)
                        return { objects: newObjects }
                    })
                }
            })
        })

        // Subscribe to awareness changes (users joining/leaving, cursor movements)
        const unsubscribeAwareness = observeAwareness(() => {
            const states = getAwarenessStates()
            const users = states
                .filter(s => s.user)
                .map(s => ({
                    clientId: s.clientId,
                    name: s.user.name,
                    color: s.user.color,
                    selection: s.selection || []
                }))

            setOnlineUsers(users)
        })

        return () => {
            unsubscribeObjects()
            unsubscribeAwareness()
        }
    }, [isConnected, setOnlineUsers])

    // Sync local changes to Y.js (when connected)
    useEffect(() => {
        if (!isConnected) return

        objects.forEach((obj, id) => {
            syncObjectToYjs(id, {
                id: obj.id,
                name: obj.name,
                type: obj.type,
                visible: obj.visible,
                locked: obj.locked
            })
        })
    }, [objects, isConnected])
}
