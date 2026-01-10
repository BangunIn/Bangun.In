import { usePerformanceMonitor } from '../../renderer/usePerformanceMonitor'

/**
 * Performance Monitor Overlay
 * 
 * Displays real-time performance stats (FPS, frame time, etc.)
 * Toggle with 'P' key
 */

export default function PerformanceMonitor() {
    const { stats, isVisible } = usePerformanceMonitor()

    if (!isVisible) return null

    const getFPSColor = (fps: number) => {
        if (fps >= 55) return '#4ade80' // Green
        if (fps >= 30) return '#fbbf24' // Yellow
        return '#f87171' // Red
    }

    return (
        <div style={{
            position: 'absolute',
            top: '50px',
            right: '10px',
            background: 'rgba(0, 0, 0, 0.8)',
            color: '#fff',
            padding: '12px 16px',
            borderRadius: '8px',
            fontFamily: 'monospace',
            fontSize: '12px',
            zIndex: 1000,
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            minWidth: '200px'
        }}>
            <div style={{
                marginBottom: '8px',
                fontWeight: 'bold',
                fontSize: '13px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                paddingBottom: '6px'
            }}>
                ⚡ Performance
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>FPS:</span>
                    <span style={{ color: getFPSColor(stats.fps), fontWeight: 'bold' }}>
                        {stats.fps}
                    </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Frame Time:</span>
                    <span style={{ color: '#a0aec0' }}>
                        {stats.frameTime.toFixed(2)}ms
                    </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Renderer:</span>
                    <span style={{
                        color: stats.rendererType === 'webgpu' ? '#60a5fa' : '#a0aec0',
                        fontWeight: stats.rendererType === 'webgpu' ? 'bold' : 'normal'
                    }}>
                        {stats.rendererType.toUpperCase()}
                    </span>
                </div>

                <div style={{
                    marginTop: '4px',
                    paddingTop: '6px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                        <span>Triangles:</span>
                        <span style={{ color: '#a0aec0' }}>
                            {stats.triangles.toLocaleString()}
                        </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                        <span>Draw Calls:</span>
                        <span style={{ color: '#a0aec0' }}>
                            {stats.drawCalls}
                        </span>
                    </div>

                    {stats.memoryUsage > 0 && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                            <span>Memory:</span>
                            <span style={{ color: '#a0aec0' }}>
                                {(stats.memoryUsage / 1024 / 1024).toFixed(0)}MB
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div style={{
                marginTop: '8px',
                paddingTop: '6px',
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '10px',
                color: '#6b7280',
                textAlign: 'center'
            }}>
                Press 'P' to toggle
            </div>
        </div>
    )
}
