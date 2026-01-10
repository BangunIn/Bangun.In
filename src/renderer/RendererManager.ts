import * as THREE from 'three'
import { getPreferredRenderer } from './webgpu-detection'

/**
 * Renderer Manager
 * 
 * Creates and manages WebGL or WebGPU renderers with automatic fallback.
 * Provides a unified interface regardless of which renderer is active.
 */

export type RendererType = 'webgpu' | 'webgl'

export interface RendererInfo {
    type: RendererType
    version: string
    capabilities: {
        maxTextureSize: number
        maxCubemapSize: number
        supportsCompute: boolean
    }
}

class RendererManager {
    private renderer: THREE.WebGLRenderer | null = null
    private currentType: RendererType = 'webgl'
    private canvas: HTMLCanvasElement | null = null

    /**
     * Create a renderer based on browser capabilities
     */
    async createRenderer(canvas: HTMLCanvasElement): Promise<THREE.WebGLRenderer> {
        this.canvas = canvas
        const preferredType = await getPreferredRenderer()

        // For now, we'll use WebGLRenderer as Three.js r160 doesn't have stable WebGPU
        // In Three.js r161+, we would use WebGPURenderer
        // TODO: Upgrade to Three.js r161+ for native WebGPU support

        console.log(`Creating ${preferredType} renderer (using WebGLRenderer for compatibility)`)

        this.renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
            stencil: false,
            depth: true
        })

        this.currentType = 'webgl' // Will be 'webgpu' when we upgrade Three.js

        // Configure renderer for best performance
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        this.renderer.shadowMap.enabled = true
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping
        this.renderer.toneMappingExposure = 1.0

        console.log('✅ Renderer created:', this.getInfo())

        return this.renderer
    }

    /**
     * Get current renderer instance
     */
    getRenderer(): THREE.WebGLRenderer | null {
        return this.renderer
    }

    /**
     * Get renderer information
     */
    getInfo(): RendererInfo {
        if (!this.renderer) {
            return {
                type: 'webgl',
                version: 'Not initialized',
                capabilities: {
                    maxTextureSize: 0,
                    maxCubemapSize: 0,
                    supportsCompute: false
                }
            }
        }

        const gl = this.renderer.getContext() as WebGLRenderingContext

        return {
            type: this.currentType,
            version: gl.getParameter(gl.VERSION),
            capabilities: {
                maxTextureSize: this.renderer.capabilities.maxTextureSize,
                maxCubemapSize: this.renderer.capabilities.maxCubemapSize,
                supportsCompute: this.currentType === 'webgpu'
            }
        }
    }

    /**
     * Resize renderer to match canvas
     */
    resize(width: number, height: number) {
        if (this.renderer) {
            this.renderer.setSize(width, height)
        }
    }

    /**
     * Clean up resources
     */
    dispose() {
        if (this.renderer) {
            this.renderer.dispose()
            this.renderer = null
        }
    }
}

// Singleton instance
export const rendererManager = new RendererManager()

/**
 * Helper: Create renderer for React Three Fiber
 * 
 * Usage:
 * <Canvas gl={createR3FRenderer}>
 */
export async function createR3FRenderer(canvas: HTMLCanvasElement): Promise<THREE.WebGLRenderer> {
    return rendererManager.createRenderer(canvas)
}
