import { useSceneStore } from '../../store/sceneStore'
import { performBoolean, BooleanOperation, extrudeFaces, offsetMesh } from '../../wasm/manifold-wrapper'
import * as THREE from 'three'
import { useState } from 'react'
import { useToolStore } from '../../store/toolStore'

export default function BooleanTool() {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const addObject = useSceneStore(state => state.addObject)
    const removeObject = useSceneStore(state => state.removeObject)

    const booleanOperation = useToolStore(state => state.booleanOperation)
    const setBooleanOperation = useToolStore(state => state.setBooleanOperation)

    const [isProcessing, setIsProcessing] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const selectedArray = Array.from(selectedIds)
    const canExecute = selectedArray.length === 2

    const executeBoolean = async () => {
        if (!canExecute) return

        setIsProcessing(true)
        setError(null)

        try {
            const objA = objects.get(selectedArray[0])
            const objB = objects.get(selectedArray[1])

            if (!objA?.object3D || !objB?.object3D) {
                throw new Error('Selected objects not found')
            }

            // Get geometries from meshes
            const meshA = objA.object3D as THREE.Mesh
            const meshB = objB.object3D as THREE.Mesh

            if (!meshA.geometry || !meshB.geometry) {
                throw new Error('Selected objects have no geometry')
            }

            // Perform boolean operation
            const resultGeometry = await performBoolean(
                meshA.geometry,
                meshB.geometry,
                booleanOperation as BooleanOperation
            )

            // Create new mesh with result
            const resultMesh = new THREE.Mesh(
                resultGeometry,
                new THREE.MeshStandardMaterial({ color: '#888888' })
            )

            // Add to scene
            const id = `boolean-result-${Date.now()}`
            addObject({
                id,
                name: `${booleanOperation.toUpperCase()} Result`,
                type: 'mesh',
                object3D: resultMesh,
                visible: true,
                locked: false
            })

            // Remove original objects
            removeObject(selectedArray[0])
            removeObject(selectedArray[1])

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Boolean operation failed')
            console.error('Boolean operation error:', err)
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: '#b0b0b0' }}>
                Boolean Operations
            </h3>

            <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                    Operation Type
                </label>
                <select
                    value={booleanOperation}
                    onChange={(e) => setBooleanOperation(e.target.value as any)}
                    style={{
                        width: '100%',
                        padding: '0.5rem',
                        background: '#1e1e1e',
                        border: '1px solid #3a3a3a',
                        color: '#e0e0e0',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    <option value="union">Union (A + B)</option>
                    <option value="subtract">Subtract (A - B)</option>
                    <option value="intersect">Intersect (A ∩ B)</option>
                </select>
            </div>

            <button
                onClick={executeBoolean}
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
                {isProcessing ? 'Processing...' : 'Execute Boolean'}
            </button>

            {!canExecute && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#999', fontStyle: 'italic' }}>
                    Select exactly 2 objects to perform boolean operation
                </p>
            )}

            {error && (
                <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#ff6b6b' }}>
                    ⚠️ {error}
                </p>
            )}
        </div>
    )
}
