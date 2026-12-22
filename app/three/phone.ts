import type { PhoneLook } from '~~/shared/types/store'
import * as THREE from 'three'

export const W = 0.72
export const H = 1.5
const RADIUS = 0.115
const DEPTH = 0.052
const BEVEL = 0.013
const FACE = DEPTH / 2 + BEVEL

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2, y = h / 2
  const s = new THREE.Shape()
  s.moveTo(-x + r, -y)
  s.lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r)
  s.lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
  s.lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
  s.lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
  return s
}

/** Face plana com cantos arredondados e UV de 0 a 1. */
function plate(w: number, h: number, r: number) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 14)
  const p = g.attributes.position!, uv = g.attributes.uv!
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5)
  return g
}

function block(w: number, h: number, r: number, depth: number, bevel = 0.006) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14,
  })
  return g
}

type Petal = [x: number, y: number, r: number, from: string, to: string]
const WALLPAPERS: Record<PhoneLook['camera'], { base: string, petals: Petal[] }> = {
  triple: { base: '#04281b', petals: [[0.18, 0.98, 0.95, '#0b7a4b', '#04281b'], [0.95, 0.82, 0.78, '#4fc583', '#0a5a3a'], [0.42, 0.72, 0.56, '#c9f27b', '#1f9d62'], [0.78, 0.48, 0.34, '#e9fbf0', '#4fc583']] },
  stack: { base: '#c9f27b', petals: [[0.8, 0.95, 1.05, '#8fe3b0', '#1f9d62'], [0.1, 0.86, 0.8, '#0b7a4b', '#06402b'], [0.62, 0.6, 0.46, '#f4ffe0', '#8fe3b0']] },
  bar: { base: '#0b7a4b', petals: [[0.5, 1.02, 1.2, '#06402b', '#032618'], [0.2, 0.66, 0.6, '#8fe3b0', '#0b7a4b'], [0.82, 0.74, 0.66, '#c9f27b', '#4fc583']] },
  dual: { base: '#06402b', petals: [[0.75, 0.9, 1, '#1f9d62', '#0a5a3a'], [0.25, 0.7, 0.6, '#e9fbf0', '#8fe3b0']] },
  single: { base: '#8fe3b0', petals: [[0.3, 0.95, 1, '#0b7a4b', '#06402b'], [0.75, 0.68, 0.55, '#c9f27b', '#4fc583']] },
}

/** Papel de parede abstrato em verdes, com relógio. Usado quando o admin não envia uma imagem de tela. */
function paintWallpaper(ctx: CanvasRenderingContext2D, w: number, h: number, kind: PhoneLook['camera']) {
  const { base, petals } = WALLPAPERS[kind]
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)
  for (const [x, y, r, from, to] of petals) {
    const g = ctx.createLinearGradient(x * w - r * w, y * h - r * w, x * w + r * w * 0.4, y * h + r * w)
    g.addColorStop(0, from)
    g.addColorStop(1, to)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(x * w, y * h + r * w)
    ctx.bezierCurveTo(x * w - r * w * 1.3, y * h, x * w - r * w * 0.3, y * h - r * w, x * w + r * w * 0.55, y * h - r * w * 1.15)
    ctx.bezierCurveTo(x * w + r * w * 1.1, y * h - r * w * 0.2, x * w + r * w * 0.9, y * h + r * w * 0.6, x * w, y * h + r * w)
    ctx.fill()
  }
  ctx.fillStyle = kind === 'stack' || kind === 'single' ? '#05301f' : '#e9fbf0'
  ctx.textAlign = 'center'
  ctx.font = `600 ${w * 0.25}px "Onest Variable", system-ui, sans-serif`
  ctx.fillText('9:41', w / 2, h * 0.21)
}

export type Phone = { group: THREE.Group, setBody: (hex: string) => void, setScreen: (url: string) => void, dispose: () => void }

export function buildPhone(look: PhoneLook, onUpdate: () => void): Phone {
  const group = new THREE.Group()
  const own: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T) => (own.push(x), x)
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(keep(g), m)
    parent.add(mesh)
    return mesh
  }

  const metal = keep(new THREE.MeshPhysicalMaterial({ color: look.frame, metalness: 0.95, roughness: 0.26 }))
  const back = keep(new THREE.MeshPhysicalMaterial({ color: look.body, metalness: 0.1, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.3 }))
  const plateMat = keep(new THREE.MeshPhysicalMaterial({ color: look.body, metalness: 0.15, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 }))
  const black = keep(new THREE.MeshPhysicalMaterial({ color: '#050706', metalness: 0.1, roughness: 0.12, clearcoat: 1 }))
  const lensGlass = keep(new THREE.MeshPhysicalMaterial({ color: '#12233a', metalness: 0.6, roughness: 0.05, clearcoat: 1 }))
  const flash = keep(new THREE.MeshStandardMaterial({ color: '#fff6dd', emissive: '#fff1c4', emissiveIntensity: 0.35, roughness: 0.4 }))

  // Corpo e botões
  const body = keep(new THREE.ExtrudeGeometry(roundedRect(W - BEVEL * 2, H - BEVEL * 2, RADIUS - BEVEL), {
    depth: DEPTH, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 18,
  }))
  body.translate(0, 0, -DEPTH / 2)
  group.add(new THREE.Mesh(body, metal))
  const button = (y: number, h: number, side: 1 | -1) => add(new THREE.BoxGeometry(0.012, h, 0.022), metal).position.set(side * (W / 2 + 0.003), y, 0)
  button(0.27, 0.2, 1)
  if (look.front === 'island') { button(0.33, 0.11, -1); button(0.18, 0.11, -1); button(0.47, 0.05, -1) }
  else button(0.47, 0.2, 1)
  const port = add(new THREE.CapsuleGeometry(0.011, 0.07, 4, 10), black)
  port.rotation.z = Math.PI / 2
  port.position.set(0, -H / 2 + 0.004, 0)

  // Frente
  add(plate(W - 0.022, H - 0.022, RADIUS - 0.012), black).position.z = FACE + 0.0012
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = Math.round(640 * (H - 0.066) / (W - 0.066))
  const ctx = canvas.getContext('2d')!
  const texture = keep(new THREE.CanvasTexture(canvas))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  // Sem tone mapping, para a tela parecer acesa e manter as cores da imagem.
  const screenMat = keep(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }))
  add(plate(W - 0.066, H - 0.066, RADIUS - 0.032), screenMat).position.z = FACE + 0.0024
  let screenUrl: string | undefined
  let disposed = false
  const setScreen = (url: string) => {
    if (url === screenUrl) return
    screenUrl = url
    paintWallpaper(ctx, canvas.width, canvas.height, look.camera)
    texture.needsUpdate = true
    onUpdate()
    if (!url) return
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed || screenUrl !== url) return
      const scale = Math.max(canvas.width / img.width, canvas.height / img.height)
      ctx.drawImage(img, (canvas.width - img.width * scale) / 2, (canvas.height - img.height * scale) / 2, img.width * scale, img.height * scale)
      texture.needsUpdate = true
      onUpdate()
    }
    img.src = url
  }
  setScreen(look.screen)
  const notch = add(look.front === 'island' ? plate(0.19, 0.054, 0.027) : new THREE.CircleGeometry(0.021, 28), black)
  notch.position.set(0, H / 2 - 0.092, FACE + 0.0036)

  // Traseira: neste grupo, +x é a direita de quem olha o celular por trás.
  const rear = new THREE.Group()
  rear.rotation.y = Math.PI
  rear.position.z = -FACE
  group.add(rear)
  add(plate(W - 0.02, H - 0.02, RADIUS - 0.011), back, rear).position.z = 0.0012

  const lens = (x: number, y: number, r: number, z = 0) => {
    const ring = add(new THREE.CylinderGeometry(r, r * 1.03, 0.026, 44), metal, rear)
    ring.rotation.x = Math.PI / 2
    ring.position.set(x, y, z + 0.013)
    const face = add(new THREE.CircleGeometry(r * 0.88, 44), black, rear)
    face.position.set(x, y, z + 0.0268)
    const glass = add(new THREE.SphereGeometry(r * 0.46, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lensGlass, rear)
    glass.rotation.x = Math.PI / 2
    glass.scale.y = 0.24
    glass.position.set(x, y, z + 0.0268)
  }
  const light = (x: number, y: number, r: number, z = 0) => add(new THREE.CircleGeometry(r, 24), flash, rear).position.set(x, y, z + 0.003)
  const left = -W / 2, top = H / 2

  if (look.camera === 'triple' || look.camera === 'dual') {
    const size = look.camera === 'triple' ? 0.35 : 0.3
    const cx = left + size / 2 + 0.04, cy = top - size / 2 - 0.04
    add(block(size, size, 0.085, 0.012), plateMat, rear).position.set(cx, cy, 0)
    const z = 0.018, d = size * 0.235, r = look.camera === 'triple' ? 0.072 : 0.066
    if (look.camera === 'triple') { lens(cx - d, cy + d, r, z); lens(cx - d, cy - d, r, z); lens(cx + d, cy, r, z); light(cx + d, cy + d * 1.35, 0.022, z) }
    else { lens(cx - d, cy + d, r, z); lens(cx + d, cy - d, r, z); light(cx + d, cy + d, 0.022, z) }
  }
  else if (look.camera === 'stack') {
    for (const i of [0, 1, 2]) lens(left + 0.13, top - 0.14 - i * 0.165, 0.064)
    light(left + 0.25, top - 0.14, 0.02)
  }
  else if (look.camera === 'bar') {
    add(block(W + 0.004, 0.2, 0.012, 0.014), metal, rear).position.set(0, top - 0.25, 0)
    const pill = add(plate(0.3, 0.125, 0.062), black, rear)
    pill.position.set(left + 0.24, top - 0.25, 0.0212)
    for (const dx of [-0.075, 0.075]) {
      const glass = add(new THREE.SphereGeometry(0.036, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), lensGlass, rear)
      glass.rotation.x = Math.PI / 2
      glass.scale.y = 0.24
      glass.position.set(left + 0.24 + dx, top - 0.25, 0.0214)
    }
    light(left + 0.47, top - 0.25, 0.02, 0.0205)
  }
  else {
    lens(left + 0.14, top - 0.15, 0.076)
    light(left + 0.27, top - 0.15, 0.02)
  }

  return {
    group,
    setScreen,
    setBody(hex) { back.color.set(hex); plateMat.color.set(hex) },
    dispose() { disposed = true; own.forEach(x => x.dispose()) },
  }
}
