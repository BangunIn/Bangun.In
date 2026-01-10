import { create } from 'zustand'

export interface CollaborationState {
    isConnected: boolean
    roomName: string
    username: string
    userColor: string
    onlineUsers: Array<{
        clientId: number
        name: string
        color: string
        selection: string[]
    }>

    // Actions
    setConnected: (connected: boolean) => void
    setRoomName: (room: string) => void
    setUsername: (name: string) => void
    setUserColor: (color: string) => void
    setOnlineUsers: (users: any[]) => void
    addUser: (user: any) => void
    removeUser: (clientId: number) => void
    updateUserSelection: (clientId: number, selection: string[]) => void
}

export const useCollaborationStore = create<CollaborationState>((set) => ({
    isConnected: false,
    roomName: 'default-room',
    username: `User-${Math.floor(Math.random() * 1000)}`,
    userColor: `hsl(${Math.floor(Math.random() * 360)}, 70%, 60%)`,
    onlineUsers: [],

    setConnected: (connected) => set({ isConnected: connected }),
    setRoomName: (room) => set({ roomName: room }),
    setUsername: (name) => set({ username: name }),
    setUserColor: (color) => set({ userColor: color }),

    setOnlineUsers: (users) => set({ onlineUsers: users }),

    addUser: (user) => set((state) => ({
        onlineUsers: [...state.onlineUsers, user]
    })),

    removeUser: (clientId) => set((state) => ({
        onlineUsers: state.onlineUsers.filter(u => u.clientId !== clientId)
    })),

    updateUserSelection: (clientId, selection) => set((state) => ({
        onlineUsers: state.onlineUsers.map(u =>
            u.clientId === clientId ? { ...u, selection } : u
        )
    }))
}))
