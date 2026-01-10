import { useSceneStore } from '../../store/sceneStore'
import { extrudeFaces } from '../../wasm/manifold-wrapper'
import * as THREE from 'three'
import { useState } from 'react'
import { useToolStore } from '../../store/toolStore'

export default function ExtrudeTool() {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const updateObject = useSceneStore(state => state.updateObject)

    const extrudeDistance = useToolStore(state => state.extrudeDistance)
    const setExtrudeDistance = useToolStore(state => state.setExtrudeDistance)

    const [isProcessing, setIsProcessing] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const selectedArray = Array.from(selectedIds)
    const canExecute = selectedArray.length === 1

    const executeExtrude = async () => {
        if (!canExecute) return

        setIsProcessing(true)
        setError(null)

        try {
            const obj = objects.get(selectedArray[0])

            if (!obj?.object3D) {
                throw new Error('Selected object not found')
            }

            const mesh = obj.object3D as THREE.Mesh

            if (!mesh.geometry) {
                throw new Error('Selected object has no geometry')
            }

            // Perform extrusion
            const extrudedGeometry = await extrudeFaces(mesh.geometry, extrudeDistance)

            // Update mesh geometry
            mesh.geometry.dispose() // Clean up old geometry
            mesh.geometry = extrudedGeometry

            // Trigger store update to refresh UI
            updateObject(obj.id, { name: obj.name + ' (Extruded)' })

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Extrusion failed')
            console.error('Extrusion error:', err)
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: '#b0b0b0' }}>
                Extrude Tool
            </h3>

            <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                    Extrude Distance: {extrudeDistance.toFixed(2)}
                </label>
                <input
                    type="range"
                    min="0.1"
                    max="5"
                    step="0.1"
                    value={extrudeDistance}
                    onChange={(e) => setExtrudeDistance(parseFloat(e.target.value))}
                    style={{
                        width: '100%',
                        cursor: 'pointer'
                    }}
                />
            </div>

            <button
                onClick={executeExtrude}
                disabled={!canExecute || isProcessing}
                style={{
                    width: '100%',
                    padding: '0.75rem',
                    background: canExecute && !isProcessing ? '#3a7f3a' : '#2a2a2a',
                    border: '1px solid #4a4a4a',
                    color: canExecute && !isProcessing ? '#fff' : '#666',
                    cursor: canExecute && !isProcessing ? 'pointer' : 'not-allowed',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                    if (canExecute && !isProcessing) {
                        e.currentTarget.style.background = '#4a9f4a'
                    }
                }}
                onMouseLeave={(e) => {
                    if (canExecute && !isProcessing) {
                        e.currentTarget.style.background = '#3a7f3a'
                    }
                }}
            >
                {isProcessing ? 'Processing...' : 'Extrude'}
            </button>

            {!canExecute && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#999', fontStyle: 'italic' }}>
                    Select 1 object to extrude
                </p>
            )}

            {error && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#ff6b6b' }}>
                    ⚠️ {error}
                </p>
            )}

            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: '#666' }}>
                <p>💡 Tip: Select a mesh and adjust the distance slider, then click Extrude to extend the geometry.</p>
            </div>
        </div>
    )
}
