import { useState } from 'react'
import { importGLTF, exportSceneAsGLB, openFileDialog } from '../../io/gltfLoader'
import { useSceneStore } from '../../store/sceneStore'
import * as THREE from 'three'

export default function FileMenu() {
    const addObject = useSceneStore(state => state.addObject)
    const objects = useSceneStore(state => state.objects)
    const undo = useSceneStore(state => state.undo)
    const redo = useSceneStore(state => state.redo)
    const canUndo = useSceneStore(state => state.canUndo())
    const canRedo = useSceneStore(state => state.canRedo())

    const [isImporting, setIsImporting] = useState(false)
    const [isExporting, setIsExporting] = useState(false)

    const handleImport = async () => {
        setIsImporting(true)
        try {
            const file = await openFileDialog('.glb,.gltf')
            if (!file) return

            const group = await importGLTF(file)

            // Add imported model to scene
            const id = `imported-${Date.now()}`
            addObject({
                id,
                name: file.name.replace(/\.(glb|gltf)$/, ''),
                type: 'group',
                object3D: group,
                visible: true,
                locked: false
            })

            alert(`✅ Successfully imported: ${file.name}`)
        } catch (error) {
            console.error('Import failed:', error)
            alert(`❌ Import failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
        } finally {
            setIsImporting(false)
        }
    }

    const handleExport = async () => {
        setIsExporting(true)
        try {
            // Create a temporary scene with all objects
            const scene = new THREE.Scene()
            objects.forEach(obj => {
                if (obj.object3D) {
                    scene.add(obj.object3D)
                }
            })

            await exportSceneAsGLB(scene, 'bangun-scene.glb')
            alert('✅ Scene exported successfully!')
        } catch (error) {
            console.error('Export failed:', error)
            alert(`❌ Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
        } finally {
            setIsExporting(false)
        }
    }

    return (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            {/* Undo/Redo */}
            <button
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                style={{
                    padding: '0.5rem 0.75rem',
                    background: canUndo ? '#3a3a3a' : '#2a2a2a',
                    border: '1px solid #4a4a4a',
                    color: canUndo ? '#e0e0e0' : '#666',
                    cursor: canUndo ? 'pointer' : 'not-allowed',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                }}
            >
                ↶ Undo
            </button>

            <button
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Ctrl+Y)"
                style={{
                    padding: '0.5rem 0.75rem',
                    background: canRedo ? '#3a3a3a' : '#2a2a2a',
                    border: '1px solid #4a4a4a',
                    color: canRedo ? '#e0e0e0' : '#666',
                    cursor: canRedo ? 'pointer' : 'not-allowed',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                }}
            >
                ↷ Redo
            </button>

            <div style={{ width: '1px', height: '24px', background: '#4a4a4a', margin: '0 0.25rem' }} />

            {/* Import/Export */}
            <button
                onClick={handleImport}
                disabled={isImporting}
                style={{
                    padding: '0.5rem 0.75rem',
                    background: '#3a3a3a',
                    border: '1px solid #4a4a4a',
                    color: '#e0e0e0',
                    cursor: isImporting ? 'wait' : 'pointer',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                }}
            >
                {isImporting ? '⏳ Importing...' : '📥 Import glTF'}
            </button>

            <button
                onClick={handleExport}
                disabled={isExporting || objects.size === 0}
                style={{
                    padding: '0.5rem 0.75rem',
                    background: objects.size > 0 ? '#3a3a3a' : '#2a2a2a',
                    border: '1px solid #4a4a4a',
                    color: objects.size > 0 ? '#e0e0e0' : '#666',
                    cursor: isExporting ? 'wait' : objects.size > 0 ? 'pointer' : 'not-allowed',
                    borderRadius: '4px',
                    fontSize: '0.9rem'
                }}
            >
                {isExporting ? '⏳ Exporting...' : '📤 Export GLB'}
            </button>
        </div>
    )
}
