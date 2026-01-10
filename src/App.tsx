import { useState, useEffect } from 'react'
import './App.css'
import Viewport from './components/Viewport/Viewport'
import Outliner from './components/Panels/Outliner'
import PropertiesPanel from './components/Panels/PropertiesPanel'
import ToolsPanel from './components/Panels/ToolsPanel'
import FileMenu from './components/FileMenu/FileMenu'
import { useSceneStore } from './store/sceneStore'

function App() {
    const [selectedTool, setSelectedTool] = useState<'select' | 'move' | 'rotate' | 'scale'>('select')
    const undo = useSceneStore(state => state.undo)
    const redo = useSceneStore(state => state.redo)
    const canUndo = useSceneStore(state => state.canUndo())
    const canRedo = useSceneStore(state => state.canRedo())
    const objects = useSceneStore(state => state.objects)
    const selectedIds = useSceneStore(state => state.selectedIds)
    const addObject = useSceneStore(state => state.addObject)

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Undo: Ctrl+Z or Cmd+Z
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault()
                console.log('🔵 UNDO PRESSED - Can undo?', canUndo)
                undo()
            }

            // Redo: Ctrl+Y or Cmd+Y or Ctrl+Shift+Z
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault()
                console.log('🟢 REDO PRESSED - Can redo?', canRedo)
                redo()
            }

            // Duplicate: Ctrl+D or Cmd+D
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault()

                selectedIds.forEach(id => {
                    const obj = objects.get(id)
                    if (obj) {
                        const newId = `${obj.primitiveType || 'object'}-copy-${Date.now()}`
                        addObject({
                            ...obj,
                            id: newId,
                            name: `${obj.name} Copy`,
                            object3D: undefined
                        })
                    }
                })
            }

            // Delete: Delete key or Backspace
            if (e.key === 'Delete' || e.key === 'Backspace') {
                e.preventDefault()

                if (selectedIds.size > 0) {
                    console.log(`🗑️ Deleting ${selectedIds.size} object(s)`)
                    selectedIds.forEach(id => {
                        const removeObject = useSceneStore.getState().removeObject
                        removeObject(id)
                    })
                }
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [undo, redo, objects, selectedIds, addObject, canUndo, canRedo])

    return (
        <div className="app">
            <div className="toolbar">
                <h1>🏗️ Bangun.In - Web 3D Tool</h1>

                <FileMenu />

                <div style={{ width: '1px', height: '24px', background: '#4a4a4a', margin: '0 0.5rem' }} />

                {/* Manual Undo/Redo Buttons for Testing */}
                <button
                    onClick={() => {
                        console.log('Manual UNDO clicked')
                        undo()
                    }}
                    disabled={!canUndo}
                    style={{ opacity: canUndo ? 1 : 0.5 }}
                >
                    ↶ Undo
                </button>
                <button
                    onClick={() => {
                        console.log('Manual REDO clicked')
                        redo()
                    }}
                    disabled={!canRedo}
                    style={{ opacity: canRedo ? 1 : 0.5 }}
                >
                    ↷ Redo
                </button>

                <div style={{ width: '1px', height: '24px', background: '# 4a4a4a', margin: '0 0.5rem' }} />

                <button onClick={() => setSelectedTool('select')}>Select</button>
                <button onClick={() => setSelectedTool('move')}>Move</button>
                <button onClick={() => setSelectedTool('rotate')}>Rotate</button>
                <button onClick={() => setSelectedTool('scale')}>Scale</button>
            </div>

            <div className="tools-panel">
                <ToolsPanel />
            </div>

            <div className="viewport-container">
                <Viewport selectedTool={selectedTool} />
            </div>

            <div className="properties-panel">
                <PropertiesPanel />
            </div>

            <div className="outliner-panel">
                <Outliner />
            </div>
        </div>
    )
}

export default App
