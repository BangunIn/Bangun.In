import * as THREE from 'three'

/**
 * Procedural Geometry Generators
 * Custom geometry for realistic 3D models
 */

/**
 * Create a realistic apple geometry
 * Features: proper apple shape with indentations, stem on top
 */
export function createAppleGeometry(color: string = '#ff0000'): THREE.Group {
    const appleGroup = new THREE.Group()

    // Main apple body - modified sphere with apple shape
    const appleGeometry = new THREE.SphereGeometry(0.5, 32, 32)

    // Modify vertices to create apple shape
    const position = appleGeometry.attributes.position
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        const y = position.getY(i)
        const z = position.getZ(i)

        // Get spherical coordinates
        const radius = Math.sqrt(x * x + y * y + z * z)
        const theta = Math.atan2(z, x)
        const phi = Math.acos(y / radius)

        // Create apple shape: wider in middle, indented at top and bottom
        let scale = 1.0

        // Top indentation (stem area)
        if (phi < 0.3) {
            scale = 0.85 - (0.3 - phi) * 0.5
        }
        // Bottom indentation (blossom end)
        else if (phi > 2.8) {
            scale = 0.9 - (phi - 2.8) * 0.8
        }
        // Wider middle
        else if (phi > 1.2 && phi < 2.0) {
            scale = 1.1
        }

        // Apply the scale
        position.setXYZ(i, x * scale, y * scale, z * scale)
    }

    position.needsUpdate = true
    appleGeometry.computeVertexNormals()

    const appleMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.6,
        metalness: 0.1
    })

    const appleMesh = new THREE.Mesh(appleGeometry, appleMaterial)
    appleGroup.add(appleMesh)

    // Stem (brown cylinder on top)
    const stemGeometry = new THREE.CylinderGeometry(0.02, 0.03, 0.15, 8)
    const stemMaterial = new THREE.MeshStandardMaterial({
        color: '#4a3520',
        roughness: 0.9
    })
    const stem = new THREE.Mesh(stemGeometry, stemMaterial)
    stem.position.y = 0.5
    appleGroup.add(stem)

    // Optional: Small leaf
    const leafGeometry = new THREE.CircleGeometry(0.08, 16)
    const leafMaterial = new THREE.MeshStandardMaterial({
        color: '#2d5016',
        side: THREE.DoubleSide,
        roughness: 0.8
    })
    const leaf = new THREE.Mesh(leafGeometry, leafMaterial)
    leaf.position.set(0.05, 0.55, 0)
    leaf.rotation.x = Math.PI / 6
    leaf.rotation.z = Math.PI / 4
    appleGroup.add(leaf)

    return appleGroup
}

/**
 * Create other fruit geometries
 */

export function createOrangeGeometry(color: string = '#ffa500'): THREE.Group {
    const orangeGroup = new THREE.Group()

    // Main orange body with bumpy texture
    const orangeGeometry = new THREE.SphereGeometry(0.45, 32, 32)

    // Add bumpy texture to surface
    const position = orangeGeometry.attributes.position
    for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        const y = position.getY(i)
        const z = position.getZ(i)

        // Add noise to create bumpy orange peel effect
        const noise = (Math.sin(x * 20) + Math.cos(y * 20) + Math.sin(z * 20)) * 0.01
        const scale = 1.0 + noise

        position.setXYZ(i, x * scale, y * scale, z * scale)
    }

    position.needsUpdate = true
    orangeGeometry.computeVertexNormals()

    const orangeMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.8,
        metalness: 0.0
    })

    const orangeMesh = new THREE.Mesh(orangeGeometry, orangeMaterial)
    orangeGroup.add(orangeMesh)

    // Small stem indent on top
    const stemGeometry = new THREE.CylinderGeometry(0.03, 0.02, 0.06, 8)
    const stemMaterial = new THREE.MeshStandardMaterial({
        color: '#3d2817',
        roughness: 0.9
    })
    const stem = new THREE.Mesh(stemGeometry, stemMaterial)
    stem.position.y = 0.45
    orangeGroup.add(stem)

    return orangeGroup
}

/**
 * Create a banana geometry
 */
export function createBananaGeometry(color: string = '#ffeb3b'): THREE.Group {
    const bananaGroup = new THREE.Group()

    // Curved banana shape using a curved cylinder
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.1, 0.05, 0.1),
        new THREE.Vector3(0.2, 0.08, 0.15),
        new THREE.Vector3(0.3, 0.1, 0.15),
        new THREE.Vector3(0.4, 0.08, 0.1)
    ])

    const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.08, 8, false)
    const bananaMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.5
    })

    const banana = new THREE.Mesh(tubeGeometry, bananaMaterial)
    banana.rotation.z = -Math.PI / 6
    bananaGroup.add(banana)

    // Stem on one end
    const stemGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.05, 6)
    const stemMaterial = new THREE.MeshStandardMaterial({
        color: '#7a5c3d'
    })
    const stem = new THREE.Mesh(stemGeometry, stemMaterial)
    stem.position.set(0, 0, 0)
    stem.rotation.z = Math.PI / 3
    bananaGroup.add(stem)

    return bananaGroup
}
