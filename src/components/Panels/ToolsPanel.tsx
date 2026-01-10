import { useSceneStore } from '../../store/sceneStore'
import BooleanTool from '../Tools/BooleanTool'
import ExtrudeTool from '../Tools/ExtrudeTool'
import BevelTool from '../Tools/BevelTool'
import AIGenerationPanel from '../AI/AIGenerationPanel'

export default function ToolsPanel() {
    const addObject = useSceneStore(state => state.addObject)

    const createPrimitive = (type: 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus') => {
        const id = `${type}-${Date.now()}`
        addObject({
            id,
            name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${id.slice(-4)}`,
            type: 'mesh',
            visible: true,
            locked: false,
            primitiveType: type
        })
    }

    return (
        <div>
            {/* AI Generation */}
            <AIGenerationPanel />

            <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1.5rem 0' }} />

            <h2>Primitives</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.5rem',
                marginBottom: '1.5rem'
            }}>
                <PrimitiveButton onClick={() => createPrimitive('cube')} label="📦 Cube" />
                <PrimitiveButton onClick={() => createPrimitive('sphere')} label="⚪ Sphere" />
                <PrimitiveButton onClick={() => createPrimitive('cylinder')} label="🛢️ Cylinder" />
                <PrimitiveButton onClick={() => createPrimitive('cone')} label="🔺 Cone" />
                <PrimitiveButton
                    onClick={() => createPrimitive('torus')}
                    label="🍩 Torus"
                    fullWidth
                />
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1rem 0' }} />

            {/* Boolean Operations */}
            <BooleanTool />

            <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1rem 0' }} />

            {/* Extrude Tool */}
            <ExtrudeTool />

            <hr style={{ border: 'none', borderTop: '1px solid #3a3a3a', margin: '1rem 0' }} />

            {/* Bevel Tool */}
            <BevelTool />
        </div>
    )
}

interface PrimitiveButtonProps {
    onClick: () => void
    label: string
    fullWidth?: boolean
}

function PrimitiveButton({ onClick, label, fullWidth }: PrimitiveButtonProps) {
    return (
        <button
            onClick={onClick}
            style={{
                gridColumn: fullWidth ? '1 / -1' : 'auto',
                padding: '0.75rem',
                background: '#3a3a3a',
                border: '1px solid #4a4a4a',
                color: '#e0e0e0',
                cursor: 'pointer',
                borderRadius: '4px',
                fontSize: '0.85rem',
                transition: 'background 0.2s',
                fontWeight: 500
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#4a4a4a'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#3a3a3a'}
        >
            {label}
        </button>
    )
}
