import { useCollaborationStore } from '../../store/collaborationStore'
import { Html } from '@react-three/drei'

// Display cursors/selections of other users in the 3D viewport
export default function AwarenessCursors() {
    const onlineUsers = useCollaborationStore(state => state.onlineUsers)

    return (
        <>
            {onlineUsers.map(user => (
                <group key={user.clientId}>
                    {/* Show indicator for each selected object */}
                    {user.selection.map((objectId: string) => (
                        <SelectionIndicator
                            key={`${user.clientId}-${objectId}`}
                            objectId={objectId}
                            userName={user.name}
                            userColor={user.color}
                        />
                    ))}
                </group>
            ))}
        </>
    )
}

interface SelectionIndicatorProps {
    objectId: string
    userName: string
    userColor: string
}

function SelectionIndicator({ objectId, userName, userColor }: SelectionIndicatorProps) {
    // In a full implementation, you'd get the actual object position
    // For now, we'll just show a label
    return (
        <Html position={[0, 2, 0]}>
            <div style={{
                background: userColor,
                color: '#fff',
                padding: '4px 8px',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                pointerEvents: 'none'
            }}>
                {userName} is editing
            </div>
        </Html>
    )
}
