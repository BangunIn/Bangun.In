import { useRef, useEffect } from 'react'
import { ThreeEvent } from '@react-three/fiber'
import { TransformControls } from '@react-three/drei'
import * as THREE from 'three'
import { useSceneStore } from '../../store/sceneStore'
import { createAppleGeometry, createOrangeGeometry, createBananaGeometry } from '../../utils/proceduralGeometry'

interface SceneObjectsProps {
    selectedTool: 'select' | 'move' | 'rotate' | 'scale'
}

export default function SceneObjects({ selectedTool }: SceneObjectsProps) {
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const selectObject = useSceneStore(state => state.selectObject)
    const updateObject = useSceneStore(state => state.updateObject)

    const selectedArray = Array.from(selectedIds)
    const firstSelected = selectedArray[0]

    const handleClick = (e: ThreeEvent<MouseEvent>, id: string) => {
        e.stopPropagation()
        selectObject(id, e.shiftKey)
    }

    return (
        <>
            {Array.from(objects.values()).map((obj) => {
                if (obj.type !== 'mesh') return null

                const isSelected = selectedIds.has(obj.id)

                return (
                    <MeshObject
                        key={obj.id}
                        obj={obj}
                        isSelected={isSelected}
                        onClick={(e) => handleClick(e, obj.id)}
                        onMeshCreated={(mesh) => {
                            if (!obj.object3D) {
                                updateObject(obj.id, { object3D: mesh })
                            }
                        }}
                    />
                )
            })}

            {firstSelected && objects.get(firstSelected)?.object3D && (
                <TransformControls
                    object={objects.get(firstSelected)!.object3D!}
                    mode={selectedTool === 'select' ? 'translate' : selectedTool === 'move' ? 'translate' : selectedTool === 'rotate' ? 'rotate' : 'scale'}
                />
            )}
        </>
    )
}

interface MeshObjectProps {
    obj: any
    isSelected: boolean
    onClick: (e: ThreeEvent<MouseEvent>) => void
    onMeshCreated: (mesh: THREE.Mesh) => void
}

function MeshObject({ obj, isSelected, onClick, onMeshCreated }: MeshObjectProps) {
    const meshRef = useRef<THREE.Mesh | THREE.Group>(null)

    useEffect(() => {
        if (meshRef.current && !obj.object3D) {
            onMeshCreated(meshRef.current as THREE.Mesh)
        }
    }, [meshRef.current, obj.object3D, onMeshCreated])

    if (obj.object3D && meshRef.current !== obj.object3D) {
        return (
            <primitive
                object={obj.object3D}
                onClick={onClick}
            />
        )
    }

    const primitiveType = obj.primitiveType || 'cube'
    const color = obj.color || '#888888'
    const proceduralType = obj.proceduralType

    // Check if we need to render a procedural geometry
    if (proceduralType) {
        let geometry: THREE.Group | null = null

        if (proceduralType === 'apple') {
            geometry = createAppleGeometry(color)
        } else if (proceduralType === 'orange') {
            geometry = createOrangeGeometry(color)
        } else if (proceduralType === 'banana') {
            geometry = createBananaGeometry(color)
        }

        if (geometry) {
            return (
                <primitive
                    ref={meshRef}
                    object={geometry}
                    onClick={onClick}
                />
            )
        }
    }

    // Regular primitive rendering
    return (
        <mesh ref={meshRef as React.RefObject<THREE.Mesh>} onClick={onClick}>
            {primitiveType === 'cube' && <boxGeometry args={[1, 1, 1]} />}
            {primitiveType === 'sphere' && <sphereGeometry args={[0.5, 32, 32]} />}
            {primitiveType === 'cylinder' && <cylinderGeometry args={[0.5, 0.5, 1, 32]} />}
            {primitiveType === 'cone' && <coneGeometry args={[0.5, 1, 32]} />}
            {primitiveType === 'torus' && <torusGeometry args={[0.4, 0.15, 16, 32]} />}

            <meshStandardMaterial
                color={isSelected ? '#4a9eff' : color}
                emissive={isSelected ? '#2a5eff' : '#000000'}
                emissiveIntensity={isSelected ? 0.3 : 0}
            />
        </mesh>
    )
}
