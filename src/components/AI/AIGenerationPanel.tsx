import { useState } from 'react'
import { aiGenerationManager, GenerationOptions } from '../../ai/GenerationManager'
import { useSceneStore } from '../../store/sceneStore'

/**
 * AI Generation Panel
 * 
 * UI for AI-powered 3D generation, texturing, and optimization
 */

export default function AIGenerationPanel() {
    const [activeTab, setActiveTab] = useState<'text-to-3d' | 'texture' | 'optimize'>('text-to-3d')
    const [prompt, setPrompt] = useState('')
    const [style, setStyle] = useState<'realistic' | 'cartoon' | 'low-poly' | 'stylized'>('realistic')
    const [isGenerating, setIsGenerating] = useState(false)
    const [progress, setProgress] = useState(0)
    const [currentJobId, setCurrentJobId] = useState<string | null>(null)

    const addObject = useSceneStore(state => state.addObject)

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            alert('Please enter a prompt')
            return
        }

        setIsGenerating(true)
        setProgress(0)

        const options: GenerationOptions = { style }

        try {
            const jobId = await aiGenerationManager.generateFromText(prompt, options)
            setCurrentJobId(jobId)

            // Poll for progress
            const pollInterval = setInterval(() => {
                const job = aiGenerationManager.getJobStatus(jobId)

                if (job) {
                    setProgress(job.progress)

                    if (job.status === 'completed') {
                        clearInterval(pollInterval)
                        setIsGenerating(false)

                        // Add generated object to scene
                        if (job.result && job.result.primitive) {
                            const id = `ai-${Date.now()}`
                            const color = job.result.color || '#888888'

                            // Check if it's a special procedural geometry (fruit)
                            const isProceduralFruit = job.result.proceduralType

                            addObject({
                                id,
                                name: `AI: ${prompt.substring(0, 20)}`,
                                type: 'mesh',
                                visible: true,
                                locked: false,
                                primitiveType: job.result.primitive,
                                proceduralType: job.result.proceduralType, // e.g., 'apple', 'orange', 'banana'
                                color: color
                            })

                            console.log('✅ AI-generated object added to scene!')
                        }

                        setPrompt('')
                        setProgress(0)
                    }

                    if (job.status === 'failed') {
                        clearInterval(pollInterval)
                        setIsGenerating(false)
                        alert(`Generation failed: ${job.error}`)
                        setProgress(0)
                    }
                }
            }, 500)

        } catch (error) {
            setIsGenerating(false)
            alert(error instanceof Error ? error.message : 'Generation failed')
        }
    }

    const promptSuggestions = [
        'a wooden chair',
        'a red apple',
        'a sci-fi helmet',
        'a cartoon car',
        'a medieval sword'
    ]

    return (
        <div>
            <h2>🤖 AI Generation</h2>

            {aiGenerationManager.isDemoMode() && (
                <div style={{
                    padding: '8px 12px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    border: '1px solid rgba(59, 130, 246, 0.3)',
                    borderRadius: '6px',
                    marginBottom: '12px',
                    fontSize: '0.75rem',
                    color: '#60a5fa'
                }}>
                    💡 <strong>Demo Mode</strong>: AI generation simulated with primitives
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
                <TabButton
                    active={activeTab === 'text-to-3d'}
                    onClick={() => setActiveTab('text-to-3d')}
                    label="Text to 3D"
                />
                <TabButton
                    active={activeTab === 'texture'}
                    onClick={() => setActiveTab('texture')}
                    label="AI Texture"
                    disabled
                />
                <TabButton
                    active={activeTab === 'optimize'}
                    onClick={() => setActiveTab('optimize')}
                    label="Optimize"
                    disabled
                />
            </div>

            {/* Text-to-3D Tab */}
            {activeTab === 'text-to-3d' && (
                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#999' }}>
                        Describe your 3D model:
                    </label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="a wooden chair with carved details"
                        disabled={isGenerating}
                        style={{
                            width: '100%',
                            height: '80px',
                            padding: '10px',
                            background: '#1e1e1e',
                            border: '1px solid #3a3a3a',
                            borderRadius: '6px',
                            color: '#e0e0e0',
                            fontSize: '0.9rem',
                            fontFamily: 'inherit',
                            resize: 'vertical',
                            marginBottom: '12px'
                        }}
                    />

                    {/* Prompt Suggestions */}
                    <div style={{ marginBottom: '12px' }}>
                        <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '6px' }}>
                            Quick prompts:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {promptSuggestions.map(suggestion => (
                                <button
                                    key={suggestion}
                                    onClick={() => setPrompt(suggestion)}
                                    disabled={isGenerating}
                                    style={{
                                        padding: '4px 10px',
                                        background: '#2a2a2a',
                                        border: '1px solid #3a3a3a',
                                        borderRadius: '4px',
                                        color: '#a0a0a0',
                                        fontSize: '0.75rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = '#3a3a3a'
                                        e.currentTarget.style.color = '#e0e0e0'
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = '#2a2a2a'
                                        e.currentTarget.style.color = '#a0a0a0'
                                    }}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Style Selection */}
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.85rem', color: '#999' }}>
                        Style:
                    </label>
                    <select
                        value={style}
                        onChange={(e) => setStyle(e.target.value as any)}
                        disabled={isGenerating}
                        style={{
                            width: '100%',
                            padding: '8px',
                            background: '#1e1e1e',
                            border: '1px solid #3a3a3a',
                            borderRadius: '6px',
                            color: '#e0e0e0',
                            fontSize: '0.9rem',
                            marginBottom: '16px'
                        }}
                    >
                        <option value="realistic">Realistic</option>
                        <option value="cartoon">Cartoon</option>
                        <option value="low-poly">Low-Poly</option>
                        <option value="stylized">Stylized</option>
                    </select>

                    {/* Generate Button */}
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || !prompt.trim()}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: isGenerating || !prompt.trim() ? '#2a2a2a' : '#3b82f6',
                            border: 'none',
                            borderRadius: '6px',
                            color: isGenerating || !prompt.trim() ? '#666' : '#fff',
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            cursor: isGenerating || !prompt.trim() ? 'not-allowed' : 'pointer',
                            transition: 'background 0.2s',
                            marginBottom: '12px'
                        }}
                        onMouseEnter={(e) => {
                            if (!isGenerating && prompt.trim()) {
                                e.currentTarget.style.background = '#2563eb'
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!isGenerating && prompt.trim()) {
                                e.currentTarget.style.background = '#3b82f6'
                            }
                        }}
                    >
                        {isGenerating ? `Generating... ${progress}%` : '🚀 Generate 3D Model'}
                    </button>

                    {/* Progress Bar */}
                    {isGenerating && (
                        <div style={{
                            width: '100%',
                            height: '4px',
                            background: '#2a2a2a',
                            borderRadius: '2px',
                            overflow: 'hidden'
                        }}>
                            <div style={{
                                width: `${progress}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
                                transition: 'width 0.3s ease'
                            }} />
                        </div>
                    )}
                </div>
            )}

            {/* Other tabs (disabled for now) */}
            {activeTab !== 'text-to-3d' && (
                <div style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#666',
                    fontSize: '0.85rem'
                }}>
                    Coming soon! 🚧
                </div>
            )}
        </div>
    )
}

interface TabButtonProps {
    active: boolean
    onClick: () => void
    label: string
    disabled?: boolean
}

function TabButton({ active, onClick, label, disabled }: TabButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                flex: 1,
                padding: '8px 12px',
                background: active ? '#3a3a3a' : 'transparent',
                border: 'none',
                borderBottom: active ? '2px solid #3b82f6' : '2px solid transparent',
                color: active ? '#e0e0e0' : disabled ? '#4a4a4a' : '#888',
                fontSize: '0.85rem',
                fontWeight: active ? 600 : 400,
                cursor: disabled ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s'
            }}
        >
            {label}
        </button>
    )
}
