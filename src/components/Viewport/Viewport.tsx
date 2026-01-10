import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import SceneObjects from './SceneObjects'
import AwarenessCursors from '../Collaboration/AwarenessCursors'
import PerformanceMonitor from '../Performance/PerformanceMonitor'
import { useCollaborationSync } from '../../hooks/useCollaborationSync'

interface ViewportProps {
    selectedTool: 'select' | 'move' | 'rotate' | 'scale'
}

export default function Viewport({ selectedTool }: ViewportProps) {
    useCollaborationSync()

    const cameraRef = useRef<THREE.Camera>()
    const controlsRef = useRef<OrbitControlsImpl>()

    const setCameraView = (position: [number, number, number]) => {
        if (cameraRef.current && controlsRef.current) {
            cameraRef.current.position.set(...position)
            controlsRef.current.target.set(0, 0, 0)
            controlsRef.current.update()
        }
    }

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            {/* Performance Monitor Overlay */}
            <PerformanceMonitor />

            {/* Camera Preset Buttons */}
            <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                display: 'flex',
                gap: '8px',
                zIndex: 100
            }}>
                <ViewButton onClick={() => setCameraView([0, 10, 0])} label="Top" />
                <ViewButton onClick={() => setCameraView([0, 0, 10])} label="Front" />
                <ViewButton onClick={() => setCameraView([10, 0, 0])} label="Side" />
                <ViewButton onClick={() => setCameraView([10, 10, 10])} label="Iso" />
            </div>

            <Canvas
                camera={{ position: [10, 10, 10], fov: 50 }}
                style={{ width: '100%', height: '100%' }}
                onCreated={({ camera, controls }) => {
                    cameraRef.current = camera
                    if (controls) controlsRef.current = controls as OrbitControlsImpl

                    // Log WebGPU status on canvas creation
                    if (typeof navigator !== 'undefined' && navigator.gpu) {
                        console.log('🎮 WebGPU API available (future: will use for compute)')
                    } else {
                        console.log('📊 Using WebGL renderer')
                    }
                }}
            >
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} castShadow />

                <Grid
                    args={[100, 100]}
                    cellSize={1}
                    cellThickness={0.5}
                    cellColor="#444444"
                    sectionSize={10}
                    sectionThickness={1}
                    sectionColor="#666666"
                    fadeDistance={50}
                    fadeStrength={1}
                    infiniteGrid
                />

                <SceneObjects selectedTool={selectedTool} />
                <AwarenessCursors />
                <OrbitControls makeDefault ref={controlsRef as any} />
            </Canvas>
        </div>
    )
}

interface ViewButtonProps {
    onClick: () => void
    label: string
}

function ViewButton({ onClick, label }: ViewButtonProps) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: '6px 12px',
                background: 'rgba(58, 58, 58, 0.9)',
                border: '1px solid #4a4a4a',
                color: '#e0e0e0',
                cursor: 'pointer',
                borderRadius: '4px',
                fontSize: '0.8rem',
                fontWeight: 600,
                transition: 'background 0.2s',
                backdropFilter: 'blur(4px)'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(74, 74, 74, 0.95)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(58, 58, 58, 0.9)'}
        >
            {label}
        </button>
    )
}
