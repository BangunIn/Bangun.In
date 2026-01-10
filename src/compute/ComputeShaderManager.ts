/**
 * Compute Shader Manager
 * 
 * Manages GPU compute shaders for high-performance geometry operations.
 * Note: Requires WebGPU support. Automatically falls back to CPU if unavailable.
 */

import { getWebGPUCapabilities } from '../renderer/webgpu-detection'

export interface ComputeBuffer {
    buffer: GPUBuffer
    size: number
}

export class ComputeShaderManager {
    private device: GPUDevice | null = null
    private isInitialized: boolean = false

    /**
     * Initialize WebGPU device for compute operations
     */
    async initialize(): Promise<boolean> {
        if (this.isInitialized) return true

        const capabilities = await getWebGPUCapabilities()

        if (!capabilities.supported || !capabilities.device) {
            console.warn('WebGPU not available. Compute shaders disabled.')
            return false
        }

        this.device = capabilities.device
        this.isInitialized = true

        console.log('✅ Compute Shader Manager initialized')
        return true
    }

    /**
     * Create a compute pipeline from WGSL shader code
     */
    async createComputePipeline(shaderCode: string, entryPoint: string = 'main'): Promise<GPUComputePipeline | null> {
        if (!this.device) {
            console.error('Compute device not initialized')
            return null
        }

        try {
            const shaderModule = this.device.createShaderModule({
                code: shaderCode
            })

            const pipeline = this.device.createComputePipeline({
                layout: 'auto',
                compute: {
                    module: shaderModule,
                    entryPoint
                }
            })

            return pipeline
        } catch (error) {
            console.error('Failed to create compute pipeline:', error)
            return null
        }
    }

    /**
     * Create a GPU buffer
     */
    createBuffer(data: Float32Array | Uint32Array, usage: GPUBufferUsageFlags): ComputeBuffer | null {
        if (!this.device) return null

        const buffer = this.device.createBuffer({
            size: data.byteLength,
            usage,
            mappedAtCreation: true
        })

        if (data instanceof Float32Array) {
            new Float32Array(buffer.getMappedRange()).set(data)
        } else {
            new Uint32Array(buffer.getMappedRange()).set(data)
        }

        buffer.unmap()

        return {
            buffer,
            size: data.byteLength
        }
    }

    /**
     * Execute a compute shader
     */
    async executeCompute(
        pipeline: GPUComputePipeline,
        buffers: GPUBuffer[],
        workgroupSize: { x: number; y: number; z: number }
    ): Promise<boolean> {
        if (!this.device) return false

        try {
            const commandEncoder = this.device.createCommandEncoder()
            const passEncoder = commandEncoder.beginComputePass()

            passEncoder.setPipeline(pipeline)

            // Set bind groups (simplified - in production would be more complex)
            // passEncoder.setBindGroup(0, bindGroup)

            passEncoder.dispatchWorkgroups(
                workgroupSize.x,
                workgroupSize.y, workgroupSize.z
            )

            passEncoder.end()

            this.device.queue.submit([commandEncoder.finish()])

            return true
        } catch (error) {
            console.error('Compute execution failed:', error)
            return false
        }
    }

    /**
     * Read back results from GPU buffer
     */
    async readBuffer(buffer: GPUBuffer, size: number): Promise<Float32Array | null> {
        if (!this.device) return null

        try {
            const stagingBuffer = this.device.createBuffer({
                size,
                usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST
            })

            const commandEncoder = this.device.createCommandEncoder()
            commandEncoder.copyBufferToBuffer(buffer, 0, stagingBuffer, 0, size)
            this.device.queue.submit([commandEncoder.finish()])

            await stagingBuffer.mapAsync(GPUMapMode.READ)
            const result = new Float32Array(stagingBuffer.getMappedRange().slice(0))
            stagingBuffer.unmap()
            stagingBuffer.destroy()

            return result
        } catch (error) {
            console.error('Buffer read failed:', error)
            return null
        }
    }

    /**
     * Clean up resources
     */
    dispose() {
        // WebGPU device cleanup if needed
        this.isInitialized = false
    }
}

// Singleton instance
export const computeShaderManager = new ComputeShaderManager()

/**
 * Example: Mesh subdivision compute shader (WGSL)
 */
export const SUBDIVISION_SHADER = `
@group(0) @binding(0) var<storage, read> inputVertices: array<vec3f>;
@group(0) @binding(1) var<storage, read_write> outputVertices: array<vec3f>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let index = global_id.x;
  
  // Simple midpoint subdivision
  if (index >= arrayLength(&inputVertices) / 2) {
    return;
  }
  
  let v1 = inputVertices[index * 2];
  let v2 = inputVertices[index * 2 + 1];
  
  outputVertices[index] = (v1 + v2) / 2.0;
}
`

/**
 * Example: Normal calculation compute shader
 */
export const NORMAL_CALC_SHADER = `
@group(0) @binding(0) var<storage, read> positions: array<vec3f>;
@group(0) @binding(1) var<storage, read> indices: array<u32>;
@group(0) @binding(2) var<storage, read_write> normals: array<vec3f>;

@compute @workgroup_size(64)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let triIndex = global_id.x;
  let indexCount = arrayLength(&indices);
  
  if (triIndex * 3 >= indexCount) {
    return;
  }
  
  let i0 = indices[triIndex * 3];
  let i1 = indices[triIndex * 3 + 1];
  let i2 = indices[triIndex * 3 + 2];
  
  let v0 = positions[i0];
  let v1 = positions[i1];
  let v2 = positions[i2];
  
  let edge1 = v1 - v0;
  let edge2 = v2 - v0;
  let faceNormal = normalize(cross(edge1, edge2));
  
  // Simple averaging (not weighted by area)
  normals[i0] += faceNormal;
  normals[i1] += faceNormal;
  normals[i2] += faceNormal;
}
`
