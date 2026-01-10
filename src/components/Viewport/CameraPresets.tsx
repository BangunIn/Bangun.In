import { useThree } from '@react-three/fiber'
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

export default function CameraPresets() {
    const { camera, controls } = useThree()

    const setView = (position: [number, number, number], target: [number, number, number] = [0, 0, 0]) => {
        camera.position.set(...position)
        if (controls) {
            const orbitControls = controls as unknown as OrbitControlsImpl
            orbitControls.target.set(...target)
            orbitControls.update()
        }
    }

    return (
        <div style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            display: 'flex',
            gap: '8px',
            zIndex: 100
        }}>
            <ViewButton onClick={() => setView([0, 10, 0])} label="Top" />
            <ViewButton onClick={() => setView([0, 0, 10])} label="Front" />
            <ViewButton onClick={() => setView([10, 0, 0])} label="Side" />
            <ViewButton onClick={() => setView([10, 10, 10])} label="Iso" />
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
