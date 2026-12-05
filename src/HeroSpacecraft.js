import * as THREE from 'three'

/**
 * Sleek Low-Profile Enclosed "SS-92 Saturn Clipper" Zero-Fuel Starcruiser.
 * Local coordinate convention:
 *   Nose points toward -Z, Stern thrusters at +Z, Dorsal up +Y, Wings along +/-X.
 * Updated per user feedback:
 *   - Keeps its signature low-slung aerodynamic lifting-body silhouette ("扁平流线特色")
 *   - Restores the sleek dark obsidian panoramic canopy dome on top ("飞机上面的黑色部分留下来")
 *   - Replaces mechanical boarding ladders with a glowing ventral UFO-style starlight
 *     tractor-beam aperture under the belly so animals float gracefully aboard!
 */
export function createHeroSpacecraft(trackedDisposables, options = {}) {
  const { lightParent = null } = options
  const root = new THREE.Group()

  const reg = (item) => {
    if (trackedDisposables) trackedDisposables.push(item)
    return item
  }

  const hullMat = reg(
    new THREE.MeshStandardMaterial({
      color: '#f4f0e8',
      roughness: 0.25,
      metalness: 0.24,
    }),
  )

  const champagneFairingMat = reg(
    new THREE.MeshStandardMaterial({
      color: '#efe3cc',
      roughness: 0.22,
      metalness: 0.34,
    }),
  )

  // Sleek glossy obsidian-black dorsal canopy ("飞机上面的黑色部分留下来")
  const blackCanopyMat = reg(
    new THREE.MeshPhysicalMaterial({
      color: '#080b13',
      emissive: '#050914',
      emissiveIntensity: 0.22,
      roughness: 0.08,
      metalness: 0.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
    }),
  )

  const darkCarbonMat = reg(
    new THREE.MeshStandardMaterial({
      color: '#222a3e',
      emissive: '#090d18',
      emissiveIntensity: 0.16,
      roughness: 0.42,
      metalness: 0.34,
    }),
  )

  const goldTrimMat = reg(
    new THREE.MeshStandardMaterial({
      color: '#e8cfa4',
      emissive: '#6e5430',
      emissiveIntensity: 0.24,
      roughness: 0.26,
      metalness: 0.52,
    }),
  )

  const cyanGlowMat = reg(
    new THREE.MeshStandardMaterial({
      color: '#b8deff',
      emissive: '#66b5ff',
      emissiveIntensity: 1.45,
      roughness: 0.14,
      metalness: 0.22,
    }),
  )

  const emitterCoreMat = reg(
    new THREE.MeshBasicMaterial({
      color: '#d8f8ff',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    }),
  )

  // ---------------------------------------------------------------------------
  // 1. LOW-SLUNG LIFTING-BODY FUSELAGE + GLOSSY BLACK DORSAL CANOPY
  // ---------------------------------------------------------------------------
  const profilePts = []
  const steps = 32
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    const radius =
      Math.sin(Math.pow(t, 0.6) * Math.PI) * 0.58 + (t > 0.74 ? (t - 0.74) * 0.28 : 0)
    const y = (t - 0.5) * 3.9
    profilePts.push(new THREE.Vector2(Math.max(0.012, radius), y))
  }

  const latheGeo = reg(new THREE.LatheGeometry(profilePts, 42))
  latheGeo.rotateX(Math.PI * 0.5)
  latheGeo.scale(0.98, 0.54, 1.0)

  const fuselage = new THREE.Mesh(latheGeo, hullMat)
  fuselage.castShadow = true
  fuselage.receiveShadow = true
  root.add(fuselage)

  // Enclosed Glossy Black Obsidian Canopy Dome on the forward upper deck
  const canopyGeo = reg(new THREE.SphereGeometry(0.405, 38, 24, 0, Math.PI * 2, 0, Math.PI * 0.48))
  canopyGeo.scale(0.84, 0.42, 2.22)
  const canopy = new THREE.Mesh(canopyGeo, blackCanopyMat)
  canopy.position.set(0, 0.155, -0.56)
  canopy.castShadow = true
  root.add(canopy)

  // Delicate Champagne-Gold Canopy Rim Collar framing the black canopy
  const canopyRimGeo = reg(new THREE.TorusGeometry(0.335, 0.014, 10, 48))
  canopyRimGeo.rotateX(Math.PI * 0.5)
  canopyRimGeo.scale(1.0, 1.0, 2.62)
  const canopyRim = new THREE.Mesh(canopyRimGeo, goldTrimMat)
  canopyRim.position.set(0, 0.175, -0.56)
  root.add(canopyRim)

  // Subtle Lower Belly Contour
  const bellyGeo = reg(latheGeo.clone())
  bellyGeo.scale(0.94, 0.44, 0.98)
  const belly = new THREE.Mesh(bellyGeo, darkCarbonMat)
  belly.position.y = -0.09
  root.add(belly)

  // Ventral UFO-Style Tractor-Beam Portal Emitter under the belly!
  const bellyEmitterGroup = new THREE.Group()
  bellyEmitterGroup.position.set(0, -0.24, -0.15)
  root.add(bellyEmitterGroup)

  const emitterRimGeo = reg(new THREE.TorusGeometry(0.32, 0.024, 12, 36))
  emitterRimGeo.rotateX(Math.PI * 0.5)
  bellyEmitterGroup.add(new THREE.Mesh(emitterRimGeo, goldTrimMat))

  const emitterDiskGeo = reg(new THREE.CircleGeometry(0.3, 32))
  emitterDiskGeo.rotateX(Math.PI * 0.5)
  const emitterDisk = new THREE.Mesh(emitterDiskGeo, emitterCoreMat)
  emitterDisk.position.y = -0.008
  bellyEmitterGroup.add(emitterDisk)

  // Precision Champagne-Gold Nose Cone & Dorsal Spine
  const noseConeGeo = reg(new THREE.ConeGeometry(0.125, 0.54, 28))
  noseConeGeo.rotateX(-Math.PI * 0.5)
  const noseCone = new THREE.Mesh(noseConeGeo, goldTrimMat)
  noseCone.position.set(0, -0.008, -2.06)
  root.add(noseCone)

  const spineGeo = reg(new THREE.BoxGeometry(0.048, 0.052, 1.95))
  const spine = new THREE.Mesh(spineGeo, goldTrimMat)
  spine.position.set(0, 0.275, 0.58)
  root.add(spine)

  // Illuminated Flank Portholes
  ;[-1, 1].forEach((side) => {
    for (let w = 0; w < 3; w += 1) {
      const winGeo = reg(new THREE.SphereGeometry(0.032, 12, 10))
      winGeo.scale(0.35, 0.58, 1.35)
      const winMesh = new THREE.Mesh(winGeo, cyanGlowMat)
      winMesh.position.set(side * 0.49, 0.085, -0.28 + w * 0.24)
      root.add(winMesh)
    }
  })

  // ---------------------------------------------------------------------------
  // 2. SWEPT AFT DELTA WINGS & TWIN CANTED V-TAILS
  // ---------------------------------------------------------------------------
  const wingShape = new THREE.Shape()
  wingShape.moveTo(0.34, -0.25)
  wingShape.lineTo(1.94, 0.68)
  wingShape.lineTo(2.02, 1.12)
  wingShape.lineTo(0.42, 1.22)
  wingShape.closePath()

  const wingExtrude = reg(
    new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.028,
      bevelSegments: 3,
    }),
  )
  wingExtrude.rotateX(Math.PI * 0.5)

  const rightWing = new THREE.Mesh(wingExtrude, hullMat)
  rightWing.position.set(0, -0.02, 0.22)
  rightWing.rotation.z = -0.04
  rightWing.castShadow = true
  root.add(rightWing)

  const leftWing = new THREE.Mesh(wingExtrude, hullMat)
  leftWing.scale.x = -1
  leftWing.position.set(0, -0.02, 0.22)
  leftWing.rotation.z = 0.04
  leftWing.castShadow = true
  root.add(leftWing)

  ;[-1, 1].forEach((side) => {
    const finGeo = reg(new THREE.BoxGeometry(0.042, 0.42, 0.56))
    const fin = new THREE.Mesh(finGeo, champagneFairingMat)
    fin.position.set(side * 1.96, 0.15, 1.08)
    fin.rotation.z = side * -0.32
    fin.rotation.x = 0.22
    root.add(fin)

    const trimGeo = reg(new THREE.CylinderGeometry(0.018, 0.018, 1.86, 10))
    const trim = new THREE.Mesh(trimGeo, goldTrimMat)
    trim.position.set(side * 1.14, 0.0, 0.42)
    trim.rotation.z = Math.PI * 0.5
    trim.rotation.y = side * -0.54
    root.add(trim)

    const navLightGeo = reg(new THREE.SphereGeometry(0.04, 10, 10))
    const navMat = reg(
      new THREE.MeshBasicMaterial({
        color: side > 0 ? '#72d6ff' : '#8ee8c8',
      }),
    )
    const nav = new THREE.Mesh(navLightGeo, navMat)
    nav.position.set(side * 2.02, 0.33, 1.2)
    root.add(nav)
  })

  ;[-1, 1].forEach((side) => {
    const vTailShape = new THREE.Shape()
    vTailShape.moveTo(0, 0)
    vTailShape.lineTo(0.52, 0)
    vTailShape.lineTo(0.78, 0.54)
    vTailShape.lineTo(0.42, 0.56)
    vTailShape.closePath()

    const vTailGeo = reg(
      new THREE.ExtrudeGeometry(vTailShape, {
        depth: 0.032,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.014,
      }),
    )
    vTailGeo.rotateY(-Math.PI * 0.5)
    const vTail = new THREE.Mesh(vTailGeo, champagneFairingMat)
    vTail.position.set(side * 0.38, 0.15, 1.08)
    vTail.rotation.z = side * -0.36
    root.add(vTail)
  })

  // ---------------------------------------------------------------------------
  // 3. SIGNATURE GYROSCOPIC "SATURN-92" ZERO-FUEL STARLIGHT RING
  // ---------------------------------------------------------------------------
  const warpRingGroup = new THREE.Group()
  warpRingGroup.position.set(0, 0.02, 0.92)
  warpRingGroup.rotation.x = 0.22
  root.add(warpRingGroup)

  const outerWarpGeo = reg(new THREE.TorusGeometry(1.06, 0.03, 14, 64))
  warpRingGroup.add(new THREE.Mesh(outerWarpGeo, goldTrimMat))

  const innerWarpGeo = reg(new THREE.TorusGeometry(0.96, 0.015, 10, 56))
  warpRingGroup.add(new THREE.Mesh(innerWarpGeo, cyanGlowMat))

  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2
    const nodeGeo = reg(new THREE.SphereGeometry(0.052, 12, 10))
    const node = new THREE.Mesh(nodeGeo, cyanGlowMat)
    node.position.set(Math.cos(a) * 1.01, Math.sin(a) * 1.01, 0)
    warpRingGroup.add(node)
  }

  // ---------------------------------------------------------------------------
  // 4. TRIPLE ZERO-FUEL PHOTONIC THRUSTER NACELLES
  // ---------------------------------------------------------------------------
  const plumeOuterMat = reg(
    new THREE.MeshBasicMaterial({
      color: '#5eaaff',
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )
  const plumeCoreMat = reg(
    new THREE.MeshBasicMaterial({
      color: '#fff4d8',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  )

  const plumes = []
  const enginePositions = [
    { x: 0, y: 0.0, z: 1.85, r: 0.23, plumeLen: 2.3 },
    { x: -0.58, y: -0.02, z: 1.52, r: 0.155, plumeLen: 1.65 },
    { x: 0.58, y: -0.02, z: 1.52, r: 0.155, plumeLen: 1.65 },
  ]

  enginePositions.forEach((ep) => {
    const bellGeo = reg(new THREE.CylinderGeometry(ep.r * 0.78, ep.r, 0.42, 24))
    bellGeo.rotateX(Math.PI * 0.5)
    const bell = new THREE.Mesh(bellGeo, darkCarbonMat)
    bell.position.set(ep.x, ep.y, ep.z)
    root.add(bell)

    const rimGeo = reg(new THREE.TorusGeometry(ep.r, 0.02, 10, 24))
    const rim = new THREE.Mesh(rimGeo, goldTrimMat)
    rim.position.set(ep.x, ep.y, ep.z + 0.21)
    root.add(rim)

    const coreDiskGeo = reg(new THREE.CircleGeometry(ep.r * 0.82, 20))
    const coreDisk = new THREE.Mesh(coreDiskGeo, cyanGlowMat)
    coreDisk.position.set(ep.x, ep.y, ep.z + 0.2)
    root.add(coreDisk)

    const plumeHolder = new THREE.Group()
    plumeHolder.position.set(ep.x, ep.y, ep.z + 0.21)
    root.add(plumeHolder)

    const outGeo = reg(new THREE.ConeGeometry(ep.r * 0.95, ep.plumeLen, 20))
    outGeo.translate(0, -ep.plumeLen * 0.5, 0)
    outGeo.rotateX(-Math.PI * 0.5)
    plumeHolder.add(new THREE.Mesh(outGeo, plumeOuterMat))

    const inGeo = reg(new THREE.ConeGeometry(ep.r * 0.52, ep.plumeLen * 0.68, 16))
    inGeo.translate(0, -ep.plumeLen * 0.34, 0)
    inGeo.rotateX(-Math.PI * 0.5)
    plumeHolder.add(new THREE.Mesh(inGeo, plumeCoreMat))

    plumes.push(plumeHolder)
  })

  const engineLight = new THREE.PointLight('#74b8ff', lightParent ? 0 : 3.5, 12)
  const engineLocalOffset = new THREE.Vector3(0, 0, 2.5)
  if (lightParent) {
    // Attach directly to scene so toggling starship.group.visible NEVER mutates
    // NUM_POINT_LIGHTS or triggers mid-flight WebGL shader recompilation!
    lightParent.add(engineLight)
  } else {
    engineLight.position.copy(engineLocalOffset)
    root.add(engineLight)
  }

  return {
    group: root,
    warpRingGroup,
    bellyEmitterGroup,
    plumes,
    engineLight,
    setTractorEmitter(power = 0) {
      const p = Math.max(0, Math.min(1.5, power))
      emitterCoreMat.opacity = 0.22 + p * 0.78
      emitterDisk.scale.setScalar(0.85 + p * 0.32)
    },
    setThrottle(power = 1, timeSec = 0) {
      const flicker = 0.92 + Math.sin(timeSec * 36) * 0.08
      const p = Math.max(0, power)
      plumeOuterMat.opacity = Math.min(0.88, p * 0.78) * flicker
      plumeCoreMat.opacity = Math.min(1, p * 0.96) * flicker
      plumes.forEach((pl, idx) => {
        const s = Math.max(0.01, (0.35 + p * 0.85) * (idx === 0 ? flicker : 2 - flicker))
        pl.scale.set(1, 1, s)
      })
      if (lightParent) {
        if (root.visible && p > 0.001) {
          root.updateMatrixWorld()
          engineLight.position.copy(engineLocalOffset).applyMatrix4(root.matrixWorld)
          engineLight.intensity = p * 5.2
        } else {
          engineLight.intensity = 0
        }
      } else {
        engineLight.intensity = p * 5.2
      }
      warpRingGroup.rotation.z = timeSec * (0.9 + p * 1.1)
    },
  }
}
