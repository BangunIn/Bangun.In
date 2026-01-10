import { useSceneStore } from '../../store/sceneStore'
import CollaborationPanel from './CollaborationPanel'

export default function Outliner() {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const selectObject = useSceneStore(state => state.selectObject)
    const updateObject = useSceneStore(state => state.updateObject)

    return (
        <div>
            <CollaborationPanel />

            <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1rem 0' }} />

            <h2>Scene Outliner</h2>
            <div style={{ fontSize: '0.9rem' }}>
                {Array.from(objects.values()).map((obj) => (
                    <div
                        key={obj.id}
                        onClick={() => selectObject(obj.id)}
                        style={{
                            padding: '0.5rem',
                            cursor: 'pointer',
                            background: selectedIds.has(obj.id) ? '#3a5f9f' : 'transparent',
                            borderRadius: '4px',
                            marginBottom: '2px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        <span
                            onClick={(e) => {
                                e.stopPropagation()
                                updateObject(obj.id, { visible: !obj.visible })
                            }}
                            style={{ cursor: 'pointer', width: '20px' }}
                        >
                            {obj.visible ? '👁️' : '🚫'}
                        </span>
                        <span>{obj.name}</span>
                    </div>
                ))}

                {objects.size === 0 && (
                    <p style={{ color: '#666', fontSize: '0.85rem', fontStyle: 'italic' }}>
                        No objects in scene. Add some from the tools panel!
                    </p>
                )}
            </div>
        </div>
    )
}
