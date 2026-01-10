import { useState, useEffect } from 'react'
import { rendererManager } from './RendererManager'

/**
 * Performance Monitor Hook
 * 
 * Tracks FPS, frame time, and renderer stats in real-time
 */

export interface PerformanceStats {
    fps: number
    frameTime: number
    rendererType: 'webgpu' | 'webgl'
    triangles: number
    drawCalls: number
    memoryUsage: number
}

export function usePerformanceMonitor() {
    const [stats, setStats] = useState<PerformanceStats>({
        fps: 60,
        frameTime: 16.67,
        rendererType: 'webgl',
        triangles: 0,
        drawCalls: 0,
        memoryUsage: 0
    })

    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        let frameCount = 0
        let lastTime = performance.now()
        let animationId: number

        const updateStats = () => {
            const currentTime = performance.now()
            frameCount++

            // Update every second
            if (currentTime - lastTime >= 1000) {
                const fps = Math.round((frameCount * 1000) / (currentTime - lastTime))
                const frameTime = 1000 / fps

                const renderer = rendererManager.getRenderer()
                const info = rendererManager.getInfo()

                setStats({
                    fps,
                    frameTime: parseFloat(frameTime.toFixed(2)),
                    rendererType: info.type,
                    triangles: renderer?.info.render.triangles || 0,
                    drawCalls: renderer?.info.render.calls || 0,
                    memoryUsage: (performance as any).memory?.usedJSHeapSize || 0
                })

                frameCount = 0
                lastTime = currentTime
            }

            animationId = requestAnimationFrame(updateStats)
        }

        updateStats()

        // Keyboard shortcut: P to toggle performance overlay
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.key === 'p' || e.key === 'P') {
                setIsVisible(prev => !prev)
            }
        }

        window.addEventListener('keypress', handleKeyPress)

        return () => {
            cancelAnimationFrame(animationId)
            window.removeEventListener('keypress', handleKeyPress)
        }
    }, [])

    return { stats, isVisible, setIsVisible }
}
