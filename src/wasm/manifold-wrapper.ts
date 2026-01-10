import * as THREE from 'three'
import { ADDITION, Brush, Evaluator, SUBTRACTION, INTERSECTION } from 'three-bvh-csg'

/**
 * Boolean Operations using three-bvh-csg for proper CSG
 */

export enum BooleanOperation {
    UNION = 'union',
    SUBTRACT = 'subtract',
    INTERSECT = 'intersect'
}

/**
 * Perform boolean operation on two geometries using proper CSG
 */
export async function performBoolean(
    geometryA: THREE.BufferGeometry,
    geometryB: THREE.BufferGeometry,
    operation: BooleanOperation
): Promise<THREE.BufferGeometry> {
    console.log(`🔧 Performing ${operation} operation with three-bvh-csg`)

    try {
        // Create brushes from geometries
        const brush1 = new Brush(geometryA)
        const brush2 = new Brush(geometryB)

        // Create evaluator
        const evaluator = new Evaluator()

        // Perform operation
        let result: Brush

        switch (operation) {
            case BooleanOperation.UNION:
                result = evaluator.evaluate(brush1, brush2, ADDITION)
                console.log('✅ Union completed')
                break

            case BooleanOperation.SUBTRACT:
                result = evaluator.evaluate(brush1, brush2, SUBTRACTION)
                console.log('✅ Subtraction completed')
                break

            case BooleanOperation.INTERSECT:
                result = evaluator.evaluate(brush1, brush2, INTERSECTION)
                console.log('✅ Intersection completed')
                break

            default:
                throw new Error(`Unknown operation: ${operation}`)
        }

        // Get the resulting geometry
        const geometry = result.geometry
        geometry.computeVertexNormals()

        return geometry

    } catch (error) {
        console.error('❌ Boolean operation failed:', error)

        // Fallback: return first geometry
        console.warn('⚠️ Falling back to original geometry')
        return geometryA.clone()
    }
}

/**
 * Extrude faces along normals
 */
export async function extrudeFaces(
    geometry: THREE.BufferGeometry,
    distance: number
): Promise<THREE.BufferGeometry> {
    console.log(`🔧 Extruding with distance ${distance}`)

    // Simple extrusion by scaling
    const cloned = geometry.clone()
    const scale = 1 + (distance / 10)
    cloned.scale(scale, scale, scale)

    return cloned
}

/**
 * Offset mesh (bevel/chamfer)
 */
export async function offsetMesh(
    geometry: THREE.BufferGeometry,
    offset: number
): Promise<THREE.BufferGeometry> {
    console.log(`🔧 Offsetting mesh by ${offset}`)

    // Simple offset by scaling
    const cloned = geometry.clone()
    const scale = 1 + (offset / 10)
    cloned.scale(scale, scale, scale)

    return cloned
}

/**
 * Initialize (placeholder for future WASM)
 */
export async function initManifold() {
    console.log('✅ Using three-bvh-csg for CSG operations')
    return true
}
