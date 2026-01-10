import { useSceneStore } from '../../store/sceneStore'
import MaterialPanel from './MaterialPanel'

export default function PropertiesPanel() {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)

    const selectedArray = Array.from(selectedIds)
    const firstSelected = selectedArray[0]
    const selectedObject = firstSelected ? objects.get(firstSelected) : null

    return (
        <div>
            <h2>Properties</h2>

            {!selectedObject ? (
                <p style={{ color: '#666', fontSize: '0.85rem', fontStyle: 'italic' }}>
                    No object selected. Click an object in the viewport to see its properties.
                </p>
            ) : (
                <div>
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>
                            Name
                        </label>
                        <div style={{ fontSize: '1rem', color: '#e0e0e0', fontWeight: 600 }}>
                            {selectedObject.name}
                        </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>
                            Type
                        </label>
                        <div style={{ fontSize: '0.9rem', color: '#e0e0e0' }}>
                            {selectedObject.type}
                        </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#999', marginBottom: '0.25rem' }}>
                            ID
                        </label>
                        <div style={{ fontSize: '0.8rem', color: '#888', fontFamily: 'monospace' }}>
                            {selectedObject.id}
                        </div>
                    </div>

                    <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1rem 0' }} />

                    <MaterialPanel />
                </div>
            )}
        </div>
    )
}
