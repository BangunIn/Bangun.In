/**
 * WebGPU Detection and Capability Check
 * 
 * Detects if the browser supports WebGPU and what features are available.
 * Provides graceful fallback to WebGL when WebGPU is not available.
 */

export interface WebGPUCapabilities {
    supported: boolean
    adapter: GPUAdapter | null
    device: GPUDevice | null
    features: {
        hasComputeShaders: boolean
        hasStorageBuffers: boolean
        hasBindlessTextures: boolean
        maxBufferSize: number
        maxTextureDimension: number
    }
}

let cachedCapabilities: WebGPUCapabilities | null = null

/**
 * Detect if WebGPU is supported in the current browser
 */
export async function detectWebGPUSupport(): Promise<boolean> {
    if (typeof navigator === 'undefined' || !navigator.gpu) {
        console.warn('WebGPU not supported: navigator.gpu not available')
        return false
    }

    try {
        const adapter = await navigator.gpu.requestAdapter()
        if (!adapter) {
            console.warn('WebGPU not supported: No adapter found')
            return false
        }

        // Try to get a device
        const device = await adapter.requestDevice()
        if (!device) {
            console.warn('WebGPU not supported: Could not create device')
            return false
        }

        // Clean up test device
        device.destroy()

        console.log('✅ WebGPU is supported!')
        return true
    } catch (error) {
        console.warn('WebGPU detection failed:', error)
        return false
    }
}

/**
 * Get detailed WebGPU capabilities
 */
export async function getWebGPUCapabilities(): Promise<WebGPUCapabilities> {
    if (cachedCapabilities) {
        return cachedCapabilities
    }

    const defaultCapabilities: WebGPUCapabilities = {
        supported: false,
        adapter: null,
        device: null,
        features: {
            hasComputeShaders: false,
            hasStorageBuffers: false,
            hasBindlessTextures: false,
            maxBufferSize: 0,
            maxTextureDimension: 0
        }
    }

    if (typeof navigator === 'undefined' || !navigator.gpu) {
        cachedCapabilities = defaultCapabilities
        return cachedCapabilities
    }

    try {
        const adapter = await navigator.gpu.requestAdapter()
        if (!adapter) {
            cachedCapabilities = defaultCapabilities
            return cachedCapabilities
        }

        const device = await adapter.requestDevice()
        const limits = device.limits

        cachedCapabilities = {
            supported: true,
            adapter,
            device,
            features: {
                hasComputeShaders: true, // WebGPU always has compute
                hasStorageBuffers: true,
                hasBindlessTextures: adapter.features.has('texture-binding-array'),
                maxBufferSize: limits.maxBufferSize,
                maxTextureDimension: limits.maxTextureDimension2D
            }
        }

        console.log('WebGPU Capabilities:', {
            maxBufferSize: `${(limits.maxBufferSize / 1024 / 1024).toFixed(0)}MB`,
            maxTextureDimension: limits.maxTextureDimension2D,
            features: Array.from(adapter.features.values())
        })

        return cachedCapabilities
    } catch (error) {
        console.error('Failed to get WebGPU capabilities:', error)
        cachedCapabilities = defaultCapabilities
        return cachedCapabilities
    }
}

/**
 * Get the preferred renderer type based on browser capabilities
 */
export async function getPreferredRenderer(): Promise<'webgpu' | 'webgl'> {
    // Check user preference from localStorage
    const userPref = localStorage.getItem('preferred-renderer')
    if (userPref === 'webgl') {
        console.log('User prefers WebGL (from localStorage)')
        return 'webgl'
    }

    // Auto-detect best option
    const isSupported = await detectWebGPUSupport()

    if (isSupported) {
        console.log('🚀 Using WebGPU renderer')
        return 'webgpu'
    } else {
        console.log('📊 Falling back to WebGL renderer')
        return 'webgl'
    }
}

/**
 * Get browser information for debugging
 */
export function getBrowserInfo() {
    const ua = navigator.userAgent
    let browserName = 'Unknown'
    let browserVersion = 'Unknown'

    if (ua.includes('Chrome') && !ua.includes('Edg')) {
        browserName = 'Chrome'
        const match = ua.match(/Chrome\/(\d+)/)
        browserVersion = match ? match[1] : 'Unknown'
    } else if (ua.includes('Edg')) {
        browserName = 'Edge'
        const match = ua.match(/Edg\/(\d+)/)
        browserVersion = match ? match[1] : 'Unknown'
    } else if (ua.includes('Firefox')) {
        browserName = 'Firefox'
        const match = ua.match(/Firefox\/(\d+)/)
        browserVersion = match ? match[1] : 'Unknown'
    } else if (ua.includes('Safari') && !ua.includes('Chrome')) {
        browserName = 'Safari'
        const match = ua.match(/Version\/(\d+)/)
        browserVersion = match ? match[1] : 'Unknown'
    }

    const webgpuSupported = browserName === 'Chrome' && parseInt(browserVersion) >= 113 ||
        browserName === 'Edge' && parseInt(browserVersion) >= 113

    return {
        browserName,
        browserVersion,
        webgpuExpectedSupport: webgpuSupported,
        userAgent: ua
    }
}

/**
 * Force a specific renderer (useful for testing)
 */
export function setPreferredRenderer(type: 'webgpu' | 'webgl') {
    localStorage.setItem('preferred-renderer', type)
    console.log(`Preferred renderer set to: ${type}. Reload page to apply.`)
}

/**
 * Clear renderer preference (auto-detect on next load)
 */
export function clearRendererPreference() {
    localStorage.removeItem('preferred-renderer')
    console.log('Renderer preference cleared. Will auto-detect on next load.')
}
