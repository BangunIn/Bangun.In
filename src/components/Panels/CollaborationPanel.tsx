import { useState } from 'react'
import { useCollaborationStore } from '../../store/collaborationStore'
import { initCollaboration, disconnectCollaboration, getProvider } from '../../collaboration/yjsProvider'

export default function CollaborationPanel() {
    const isConnected = useCollaborationStore(state => state.isConnected)
    const setConnected = useCollaborationStore(state => state.setConnected)
    const roomName = useCollaborationStore(state => state.roomName)
    const setRoomName = useCollaborationStore(state => state.setRoomName)
    const username = useCollaborationStore(state => state.username)
    const setUsername = useCollaborationStore(state => state.setUsername)
    const onlineUsers = useCollaborationStore(state => state.onlineUsers)

    const [wsUrl, setWsUrl] = useState('ws://localhost:1234')
    const [isConnecting, setIsConnecting] = useState(false)

    const handleConnect = async () => {
        setIsConnecting(true)
        try {
            const provider = initCollaboration({
                wsUrl,
                roomName,
                username,
                userColor: useCollaborationStore.getState().userColor
            })

            // Listen for connection status
            provider.on('status', (event: { status: string }) => {
                setConnected(event.status === 'connected')
            })

            console.log('Collaboration initialized')
        } catch (error) {
            console.error('Failed to connect:', error)
            alert('Failed to connect to collaboration server')
        } finally {
            setIsConnecting(false)
        }
    }

    const handleDisconnect = () => {
        disconnectCollaboration()
        setConnected(false)
    }

    return (
        <div>
            <h2>Collaboration</h2>

            {!isConnected ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: '#999' }}>
                            WebSocket Server
                        </label>
                        <input
                            type="text"
                            value={wsUrl}
                            onChange={(e) => setWsUrl(e.target.value)}
                            placeholder="ws://localhost:1234"
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                background: '#1e1e1e',
                                border: '1px solid #3a3a3a',
                                color: '#e0e0e0',
                                borderRadius: '4px',
                                fontSize: '0.85rem'
                            }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: '#999' }}>
                            Room Name
                        </label>
                        <input
                            type="text"
                            value={roomName}
                            onChange={(e) => setRoomName(e.target.value)}
                            placeholder="my-project"
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                background: '#1e1e1e',
                                border: '1px solid #3a3a3a',
                                color: '#e0e0e0',
                                borderRadius: '4px',
                                fontSize: '0.85rem'
                            }}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.85rem', color: '#999' }}>
                            Your Name
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="John Doe"
                            style={{
                                width: '100%',
                                padding: '0.5rem',
                                background: '#1e1e1e',
                                border: '1px solid #3a3a3a',
                                color: '#e0e0e0',
                                borderRadius: '4px',
                                fontSize: '0.85rem'
                            }}
                        />
                    </div>

                    <button
                        onClick={handleConnect}
                        disabled={isConnecting}
                        style={{
                            padding: '0.75rem',
                            background: '#3a7f3a',
                            border: '1px solid #4a9f4a',
                            color: '#fff',
                            cursor: isConnecting ? 'wait' : 'pointer',
                            borderRadius: '4px',
                            fontSize: '0.9rem',
                            fontWeight: 600
                        }}
                    >
                        {isConnecting ? '🔄 Connecting...' : '🔗 Connect to Room'}
                    </button>

                    <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.5rem' }}>
                        💡 Tip: All users in the same room can edit together in real-time!
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ padding: '0.75rem', background: '#2a4a2a', borderRadius: '4px', border: '1px solid #3a6a3a' }}>
                        <div style={{ fontSize: '0.85rem', color: '#90ff90', marginBottom: '0.25rem' }}>
                            ✓ Connected
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#ccc' }}>
                            Room: <strong>{roomName}</strong>
                        </div>
                    </div>

                    <div>
                        <h3 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#b0b0b0' }}>
                            Online Users ({onlineUsers.length + 1})
                        </h3>

                        {/* Current user */}
                        <div style={{
                            padding: '0.5rem',
                            background: '#2a2a2a',
                            borderRadius: '4px',
                            marginBottom: '0.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}>
                            <div style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                background: useCollaborationStore.getState().userColor
                            }} />
                            <span style={{ fontSize: '0.85rem' }}>{username} (You)</span>
                        </div>

                        {/* Other users */}
                        {onlineUsers.map(user => (
                            <div key={user.clientId} style={{
                                padding: '0.5rem',
                                background: '#2a2a2a',
                                borderRadius: '4px',
                                marginBottom: '0.25rem',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                            }}>
                                <div style={{
                                    width: '12px',
                                    height: '12px',
                                    borderRadius: '50%',
                                    background: user.color
                                }} />
                                <span style={{ fontSize: '0.85rem' }}>{user.name}</span>
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={handleDisconnect}
                        style={{
                            padding: '0.75rem',
                            background: '#7f3a3a',
                            border: '1px solid #9f4a4a',
                            color: '#fff',
                            cursor: 'pointer',
                            borderRadius: '4px',
                            fontSize: '0.9rem',
                            fontWeight: 600
                        }}
                    >
                        🔌 Disconnect
                    </button>
                </div>
            )}
        </div>
    )
}
