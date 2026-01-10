import { useState } from 'react'
import { useSceneStore } from '../../store/sceneStore'
import * as THREE from 'three'

export default function MaterialPanel() {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const updateObject = useSceneStore(state => state.updateObject)

    const [customColor, setCustomColor] = useState('#888888')

    const selectedArray = Array.from(selectedIds)
    const hasSelection = selectedArray.length > 0

    const applyColor = (color: string) => {
        selectedIds.forEach(id => {
            const obj = objects.get(id)
            if (obj?.object3D) {
                const mesh = obj.object3D as THREE.Mesh
                if (mesh.material) {
                    (mesh.material as THREE.MeshStandardMaterial).color.set(color)
                }
            }
            updateObject(id, { color })
        })
    }

    const presetColors = [
        { name: 'Red', color: '#ff5555' },
        { name: 'Green', color: '#55ff55' },
        { name: 'Blue', color: '#5555ff' },
        { name: 'Yellow', color: '#ffff55' },
        { name: 'Orange', color: '#ff8855' },
        { name: 'Purple', color: '#ff55ff' },
        { name: 'Cyan', color: '#55ffff' },
        { name: 'Gray', color: '#888888' }
    ]

    return (
        <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem', color: '#b0b0b0' }}>
                Material
            </h3>

            {!hasSelection ? (
                <p style={{ fontSize: '0.8rem', color: '#666', fontStyle: 'italic' }}>
                    Select an object to change its color
                </p>
            ) : (
                <>
                    {/* Custom Color Picker */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                            Custom Color
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="color"
                                value={customColor}
                                onChange={(e) => {
                                    setCustomColor(e.target.value)
                                    applyColor(e.target.value)
                                }}
                                style={{
                                    width: '50px',
                                    height: '36px',
                                    border: '1px solid #4a4a4a',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    background: '#1e1e1e'
                                }}
                            />
                            <input
                                type="text"
                                value={customColor}
                                onChange={(e) => {
                                    setCustomColor(e.target.value)
                                    applyColor(e.target.value)
                                }}
                                style={{
                                    flex: 1,
                                    padding: '0.5rem',
                                    background: '#1e1e1e',
                                    border: '1px solid #3a3a3a',
                                    color: '#e0e0e0',
                                    borderRadius: '4px',
                                    fontSize: '0.85rem',
                                    fontFamily: 'monospace'
                                }}
                            />
                        </div>
                    </div>

                    {/* Preset Colors */}
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                            Quick Presets
                        </label>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '0.5rem'
                        }}>
                            {presetColors.map(preset => (
                                <button
                                    key={preset.name}
                                    onClick={() => {
                                        setCustomColor(preset.color)
                                        applyColor(preset.color)
                                    }}
                                    title={preset.name}
                                    style={{
                                        width: '100%',
                                        aspectRatio: '1',
                                        background: preset.color,
                                        border: '2px solid #4a4a4a',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, border-color 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.1)'
                                        e.currentTarget.style.borderColor = '#6a6a6a'
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)'
                                        e.currentTarget.style.borderColor = '#4a4a4a'
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    <p style={{
                        marginTop: '0.75rem',
                        fontSize: '0.75rem',
                        color: '#666',
                        fontStyle: 'italic'
                    }}>
                        💡 Select multiple objects to change color together
                    </p>
                </>
            )}
        </div>
    )
}
