import { useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useSelectionStore } from '../../application/useSelectionStore'

const MODEL_URL = '/models/apartment-building.glb'

// 0: non-residential floor, 1..6: floor_1..floor_6, 7: roof
const RESIDENTIAL_FLOORS = 6
const ROOF_LEVEL = RESIDENTIAL_FLOORS + 1
const FLOOR_NAME = /^floor_(\d+)$/i

// Floor slab (0.15 m) + small margin so the slab moves along with its floor
const CUT_BELOW_FLOOR = 0.16
const EXPLODE_GAP = 2.2

type Vertex = number[]

/** Clips a polygon with a horizontal plane (Sutherland–Hodgman algorithm) */
function clipByHeight(
  polygon: Vertex[],
  yOffset: number,
  limit: number,
  keepAbove: boolean
): Vertex[] {
  const result: Vertex[] = []
  const distance = (v: Vertex) => (keepAbove ? v[yOffset] - limit : limit - v[yOffset])

  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length]
    const da = distance(a)
    const db = distance(b)

    if (da >= 0) result.push(a)
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db)
      result.push(a.map((value, k) => value + (b[k] - value) * t))
    }
  })

  return result
}

/** Splits mesh geometry into chunks by height ranges (in world coordinates) */
function splitMeshByHeight(mesh: THREE.Mesh, cuts: number[]): (THREE.Mesh | null)[] {
  const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone()
  source.applyMatrix4(mesh.matrixWorld)

  // Copy all attributes (specifically color), otherwise the material might become black.
  // position is always first, so Y lies at index 1
  const names = [
    'position',
    ...Object.keys(source.attributes).filter((name) => name !== 'position'),
  ]
  const attributes = names.map((name) => source.getAttribute(name))

  const readVertex = (index: number): Vertex =>
    attributes.flatMap((attr) =>
      // getX..getW correctly read normalized (integer) attributes
      [attr.getX, attr.getY, attr.getZ, attr.getW]
        .slice(0, attr.itemSize)
        .map((get) => get.call(attr, index))
    )

  const buckets: Vertex[][] = Array.from({ length: cuts.length + 1 }, () => [])
  const vertexCount = source.getAttribute('position').count

  for (let i = 0; i < vertexCount; i += 3) {
    const triangle = [readVertex(i), readVertex(i + 1), readVertex(i + 2)]
    const minY = Math.min(...triangle.map((v) => v[1]))
    const maxY = Math.max(...triangle.map((v) => v[1]))

    buckets.forEach((bucket, level) => {
      const low = level === 0 ? -Infinity : cuts[level - 1]
      const high = level === cuts.length ? Infinity : cuts[level]
      if (maxY < low || minY >= high) return

      const polygon = clipByHeight(clipByHeight(triangle, 1, low, true), 1, high, false)

      // After clipping, split the polygon back into triangles
      for (let k = 1; k < polygon.length - 1; k++) {
        bucket.push(polygon[0], polygon[k], polygon[k + 1])
      }
    })
  }

  source.dispose()

  return buckets.map((vertices, level) => {
    if (vertices.length === 0) return null

    const geometry = new THREE.BufferGeometry()
    let offset = 0

    names.forEach((name, a) => {
      const { itemSize } = attributes[a]
      const data = new Float32Array(vertices.length * itemSize)
      vertices.forEach((v, i) => {
        for (let k = 0; k < itemSize; k++) data[i * itemSize + k] = v[offset + k]
      })
      geometry.setAttribute(name, new THREE.BufferAttribute(data, itemSize))
      offset += itemSize
    })

    const part = new THREE.Mesh(geometry, mesh.material)
    part.name = `${mesh.name}__level_${level}`
    part.castShadow = mesh.castShadow
    part.receiveShadow = mesh.receiveShadow
    return part
  })
}

/** Rebuilds a copy of the scene: one group per level */
function buildLevels(scene: THREE.Object3D) {
  // Clone to avoid mutating the scene in useGLTF cache
  const source = scene.clone(true)
  source.updateMatrixWorld(true)

  const model = new THREE.Group()
  const levels = Array.from({ length: ROOF_LEVEL + 1 }, (_, level) => {
    const group = new THREE.Group()
    group.name = `level_${level}`
    group.userData.level = level
    model.add(group)
    return group
  })

  const floorNodes: { node: THREE.Object3D; level: number }[] = []
  const sharedMeshes: THREE.Mesh[] = []

  const collect = (node: THREE.Object3D) => {
    const level = Number(node.name.match(FLOOR_NAME)?.[1])

    if (level >= 1 && level <= RESIDENTIAL_FLOORS) {
      floorNodes.push({ node, level })
      return // child meshes of the floor travel along with the group
    }
    if (node instanceof THREE.Mesh) sharedMeshes.push(node)
    node.children.forEach(collect)
  }
  collect(source)

  // Level bounding boxes are taken directly from Floor_N groups
  const boxes = new Map(
    floorNodes.map(({ node, level }) => [level, new THREE.Box3().setFromObject(node)])
  )
  const cuts: number[] = []
  for (let level = 1; level <= RESIDENTIAL_FLOORS; level++) {
    const box = boxes.get(level)
    if (!box) throw new Error(`Model missing group Floor_${level}`)
    cuts.push(box.min.y - CUT_BELOW_FLOOR)
  }
  // Upper bound of the top floor = roof start
  cuts.push(boxes.get(RESIDENTIAL_FLOORS)!.max.y)

  // Walls, glazing, framework, etc. are continuous meshes across the whole building, so we cut them
  const parts: THREE.BufferGeometry[] = []
  sharedMeshes.forEach((mesh) => {
    splitMeshByHeight(mesh, cuts).forEach((part, level) => {
      if (!part) return
      levels[level].add(part)
      parts.push(part.geometry)
    })
  })

  floorNodes.forEach(({ node, level }) => levels[level].attach(node))

  return { model, levels, parts }
}

const isResidential = (level: number) => level >= 1 && level <= RESIDENTIAL_FLOORS

function findLevel(object: THREE.Object3D | null): number | null {
  while (object) {
    if (object.userData.level !== undefined) return object.userData.level
    object = object.parent
  }
  return null
}

export function BuildingModel() {
  const { scene } = useGLTF(MODEL_URL)
  const isExploded = useSelectionStore((s) => s.isExploded)
  const setSelectedFloorId = useSelectionStore((s) => s.setSelectedFloorId)

  const { model, levels, parts } = useMemo(() => buildLevels(scene), [scene])

  // Звільняємо лише ті геометрії, які створили самі
  useEffect(() => () => parts.forEach((geometry) => geometry.dispose()), [parts])

  useEffect(
    () => () => {
      document.body.style.cursor = 'default'
    },
    []
  )

  useFrame((_, delta) => {
    levels.forEach((group, level) => {
      const target = isExploded ? level * EXPLODE_GAP : 0
      group.position.y = THREE.MathUtils.damp(group.position.y, target, 6, delta)
    })
  })

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const level = findLevel(e.object)
    const clickable = level !== null && isResidential(level)
    document.body.style.cursor = clickable ? 'pointer' : 'default'
  }

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'default'
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 5) return

    const level = findLevel(e.object)
    setSelectedFloorId(level !== null && isResidential(level) ? `floor-${level}` : null)
  }

  return (
    <primitive
      object={model}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  )
}

useGLTF.preload(MODEL_URL)