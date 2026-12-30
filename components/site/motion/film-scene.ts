import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  DynamicDrawUsage,
  Fog,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

import { SHEET_COLS, SHEET_ROWS, tileOrder } from "@/components/site/motion/film-labels"

/**
 * The home page's scroll film, drawn live: 51 area code tiles (50 states and DC) drift in, set
 * down as the US map, then close up into a SIM card. The picture is a pure function of the scroll
 * (`u`, 0 to 1), so there is a true frame for every position in both directions, at the screen's
 * own sharpness. All tiles are one instanced mesh and all labels another: a few draw calls a frame.
 * It runs in the film's worker (film-worker.ts), so it may not touch the page.
 */

const clamp = (x: number) => Math.min(1, Math.max(0, x))
/** How far `u` is through the stretch from `a` to `b`, 0 to 1. */
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a))
/** Slow, quick, slow, with no kink in speed at either end. */
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export type FilmPicture = {
  /** Draws the film at `u`; `time` (seconds) keeps it breathing while the page is still. */
  draw: (u: number, time: number, lean: { x: number; y: number }) => void
  resize: (width: number, height: number, ratio: number) => void
}

/** Every label on one sheet, put together from the rows the page drew (film-labels.ts). */
function labelSheet(rows: ImageBitmap[]) {
  const { width, height } = rows[0]!
  const canvas = new OffscreenCanvas(width, height * SHEET_ROWS)
  const g = canvas.getContext("2d")!
  rows.forEach((row, i) => {
    g.drawImage(row, 0, i * height)
    row.close()
  })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** Throws when the device has no real 3D graphics; the page then plays the recorded film. Ending the worker frees it all. */
export async function createFilmPicture(canvas: OffscreenCanvas, { isPhone, labels: rows }: { isPhone: boolean; labels: ImageBitmap[] }): Promise<FilmPicture> {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true })
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true

  const night = new Color().setRGB(0.0056, 0.0118, 0.018)
  const scene = new Scene()
  const haze = new Fog(night, 18, 40)
  scene.fog = haze

  // The studio the tiles reflect: a dark room with long softboxes in emerald, cyan and white.
  const studio = new Scene()
  studio.background = new Color(0x02060a)
  const softbox = (color: number, power: number, [x, y, z]: [number, number, number], width: number, height: number) => {
    const panel = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: DoubleSide }))
    panel.position.set(x, y, z)
    panel.lookAt(0, 0, 0)
    studio.add(panel)
  }
  softbox(0xffffff, 7, [-3, 9, 5], 9, 1.6)
  softbox(0x18e0a0, 6, [-9, 1, 3], 2, 9)
  softbox(0x28b8ff, 7, [9, 2, 2], 2, 9)
  softbox(0xffffff, 3, [2, -8, 6], 8, 1)
  softbox(0x0fd0a8, 3, [0, 3, -9], 14, 2)
  const pmrem = new PMREMGenerator(renderer)
  const surroundings = pmrem.fromScene(studio, 0.02)
  pmrem.dispose()
  scene.environment = surroundings.texture
  scene.environmentIntensity = 0.85

  const key = new DirectionalLight(0xffffff, 1.3)
  key.position.set(-4, 8, 14)
  key.castShadow = true
  key.shadow.mapSize.setScalar(isPhone ? 1024 : 2048)
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 10, bottom: -10, near: 1, far: 40 })
  key.shadow.radius = 4
  key.shadow.bias = -0.0005
  key.shadow.normalBias = 0.02
  scene.add(key)
  const emerald = new PointLight(0x18f0a8, 260, 60)
  const cyan = new PointLight(0x2aa8ff, 300, 60)
  scene.add(emerald, cyan)

  const world = new Group()
  scene.add(world)

  // The card is 6 by 9 with its top right corner cut away: 51 cells for 51 tiles.
  const cells: [number, number][] = []
  for (let y = 0; y < 9; y++) for (let x = 0; x < 6; x++) if (!((y === 0 && x >= 4) || (y === 1 && x === 5))) cells.push([x, y])

  const count = tileOrder.length
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const from = new Color(0x0a9a70)
  const to = new Color(0x0b74bd)
  const tiles = tileOrder.map((tile, i) => {
    const angle = i * 2.39996
    const reach = 1.3 + Math.sqrt((i + 0.5) / count) * 7.6
    const map = [tile.col - 5, 3.5 - tile.row] as const
    return {
      isTexas: tile.code === "TX",
      color: from.clone().lerp(to, clamp((tile.col / 10) * 0.8 + (tile.row / 7) * 0.2)),
      map,
      card: [cells[i]![0] - 2.5, 4 - cells[i]![1]] as const,
      drift: [Math.cos(angle) * reach * 1.25, Math.sin(angle) * reach * 0.8, -9 + random() * 13] as const,
      turn: [(random() - 0.5) * 3.4, (random() - 0.5) * 3.6, (random() - 0.5) * 2] as const,
      late: random(),
      phase: random() * 6,
      /** Distance from the map's lower left, where each wave starts. */
      far: clamp(Math.hypot(map[0] + 2, map[1] + 3.5) / 11),
    }
  })

  const body: BufferGeometry = new RoundedBoxGeometry(0.94, 0.94, 0.26, isPhone ? 3 : 5, 0.09)
  const glow = new InstancedBufferAttribute(new Float32Array(count), 1).setUsage(DynamicDrawUsage)
  body.setAttribute("aGlow", glow)
  const skin = isPhone
    ? new MeshStandardMaterial({ metalness: 0.35, roughness: 0.34 })
    : new MeshPhysicalMaterial({ metalness: 0.35, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.22 })
  // Each tile lights from within on its own: its colour times its glow.
  skin.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;")
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vGlow;")
  }
  const block = new InstancedMesh(body, skin, count)
  block.castShadow = block.receiveShadow = true
  block.frustumCulled = false
  block.instanceMatrix.setUsage(DynamicDrawUsage)
  tiles.forEach((tile, i) => block.setColorAt(i, tile.color))
  world.add(block)

  const sheet = labelSheet(rows)
  sheet.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const face: BufferGeometry = new PlaneGeometry(0.9, 0.9).translate(0, 0, 0.1315)
  face.setAttribute("aCell", new InstancedBufferAttribute(new Float32Array(tileOrder.flatMap((_, i) => [i % SHEET_COLS, SHEET_ROWS - 1 - Math.floor(i / SHEET_COLS)])), 2))
  const print = new MeshBasicMaterial({ map: sheet, transparent: true, depthWrite: false, toneMapped: false })
  print.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aCell;")
      .replace("#include <uv_vertex>", `#include <uv_vertex>\nvMapUv = (uv + aCell) / vec2(${SHEET_COLS}.0, ${SHEET_ROWS}.0);`)
  }
  const labels = new InstancedMesh(face, print, count)
  labels.frustumCulled = false
  labels.instanceMatrix = block.instanceMatrix
  world.add(labels)

  // The gold contact pad, split like a real one.
  const pad = new Group()
  const gold = new MeshStandardMaterial({ color: 0xffb03a, metalness: 0.55, roughness: 0.28, envMapIntensity: 3, emissive: 0xb86a08, emissiveIntensity: 0.55 })
  const plate = (x: number, y: number, width: number, height: number) => {
    const part = new Mesh(new RoundedBoxGeometry(width, height, 0.1, 4, 0.05), gold)
    part.position.set(x, y, 0)
    part.castShadow = part.receiveShadow = true
    pad.add(part)
  }
  for (const y of [1.02, 0, -1.02]) {
    plate(-1.1, y, 0.88, 0.94)
    plate(1.1, y, 0.88, 0.94)
  }
  plate(0, 0.77, 1.2, 1.44)
  plate(0, -0.77, 1.2, 1.44)
  const bed = new Mesh(new RoundedBoxGeometry(3.3, 3.3, 0.08, 4, 0.04), new MeshStandardMaterial({ color: 0x07382f, roughness: 0.5 }))
  bed.position.z = -0.02
  pad.add(bed)
  world.add(pad)

  const camera = new PerspectiveCamera(32, 1, 0.1, 100)
  const dummy = new Object3D()
  let isTall = false

  const draw: FilmPicture["draw"] = (u, time, lean) => {
    const toCard = ease(seg(u, 0.56, 0.84))
    const tour = ease(seg(u, 0, 0.4))
    const seated = 1 + 0.06 * ease(seg(u, 0.8, 0.9))
    const texas = Math.sin(Math.PI * seg(u, 0.36, 0.6))

    tiles.forEach((tile, i) => {
      const land = ease(seg(u, 0.02 + tile.late * 0.12, 0.28 + tile.late * 0.12))
      const close = ease(seg(u, 0.54 + tile.far * 0.1, 0.76 + tile.far * 0.1))
      const wave = Math.sin(Math.PI * seg(u, 0.38 + tile.far * 0.12, 0.5 + tile.far * 0.12)) ** 2
      const loose = 1 - land
      const bob = Math.sin(time * 0.7 + tile.phase * 2)
      const x = lerp(tile.drift[0] * (1 - u * 0.4), tile.map[0], land)
      const y = lerp(tile.drift[1] + (Math.sin(u * 9 + tile.phase) * 0.25 + bob * 0.16) * loose, tile.map[1], land)
      const z = lerp(tile.drift[2] + u * 5, 0, land) + wave + bob * 0.035 * land * (1 - close)
      dummy.position.set(lerp(x, tile.card[0], close), lerp(y, tile.card[1], close), z + Math.sin(Math.PI * close) * (1.2 + tile.late * 2.2))
      const flip = Math.PI * 2 * close
      dummy.rotation.set(
        tile.turn[0] * loose + (Math.sin(u * 5 + tile.phase) * 0.3 + bob * 0.08) * loose - (tile.late > 0.5 ? flip : 0),
        tile.turn[1] * loose + (tile.late > 0.5 ? 0 : flip),
        tile.turn[2] * loose
      )
      dummy.scale.set(seated, seated, 1)
      dummy.updateMatrix()
      block.setMatrixAt(i, dummy.matrix)
      glow.setX(i, wave * 0.7 + (tile.isTexas ? texas : 0))
    })
    block.instanceMatrix.needsUpdate = true
    glow.needsUpdate = true
    print.opacity = 1 - ease(seg(u, 0.7, 0.82)) * 0.9

    const press = ease(seg(u, 0.82, 0.95))
    pad.visible = press > 0
    pad.position.set(0, -1.9, lerp(-0.4, 0.17, press))
    pad.scale.setScalar(lerp(0.82, 1, press))

    const show = ease(seg(u, 0.8, 1))
    const sway = Math.sin(time * 0.35) * 0.025
    world.rotation.set(
      lerp(-0.62 * tour, -0.28, toCard) + lean.y * 0.05,
      lerp(lerp(0.5, -0.12, tour), -0.62 + show * 0.95, toCard) + lean.x * 0.08 + sway,
      lerp(0.06 * (1 - tour), 0.1 - show * 0.05, toCard)
    )
    // Words sit on the left of a wide screen and at the foot of a tall one, so the subject makes room.
    const aside = ease(seg(u, 0.12, 0.36))
    if (isTall) {
      world.position.set(0, 1.9 * aside, 0)
      camera.position.z = lerp(lerp(15, 32, tour), 21, toCard)
    } else {
      world.position.set(lerp(0, lerp(5.1, 4.6, toCard), aside), 0, 0)
      camera.position.z = lerp(lerp(12, 24.5, tour), 19.8, toCard)
    }
    // The haze keeps its distance from the camera, so pulling back never dims the map.
    haze.near = camera.position.z + lerp(1, 6, tour)
    haze.far = camera.position.z + lerp(13, 22, tour)
    emerald.position.set(-9 + u * 8, 6 + Math.sin(u * 6) * 2, 15)
    cyan.position.set(12 - u * 5, -6 + u * 5, 16)
    renderer.render(scene, camera)
  }

  const resize: FilmPicture["resize"] = (width, height, ratio) => {
    isTall = height > width
    camera.fov = isTall ? 44 : 32
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
  }

  // Compiled side by side by the graphics driver where it can, before the first drawing asks for them.
  pad.visible = true
  await renderer.compileAsync(scene, camera)

  return { draw, resize }
}
