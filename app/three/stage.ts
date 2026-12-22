import type { PhoneLook, View } from '~~/shared/types/store'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { buildPhone, H, type Phone } from './phone'

type Pose = { ry: number, rx: number, rz: number, x: number, y: number, zoom: number }

/** Enquadramento de cada vista. ry gira, zoom aproxima, x e y deslocam o aparelho. */
const POSES: Record<View, Pose> = {
  front: { ry: -0.42, rx: 0.08, rz: 0.06, x: 0, y: 0, zoom: 1 },
  screen: { ry: -0.12, rx: 0, rz: 0, x: 0, y: 0, zoom: 1.05 },
  camera: { ry: Math.PI + 0.36, rx: 0.1, rz: -0.04, x: 0.08, y: -0.4, zoom: 1.6 },
  side: { ry: Math.PI * 1.5 + 0.16, rx: 0.04, rz: 0.1, x: 0, y: 0, zoom: 1.05 },
  back: { ry: Math.PI + 0.4, rx: 0.06, rz: -0.06, x: 0, y: 0, zoom: 1 },
}
const FOV = 26

export class PhoneStage {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30)
  private pivot = new THREE.Group()
  private phone?: Phone
  private env: THREE.Texture
  private now: Pose = { ...POSES.front }
  private goal: Pose = { ...POSES.front }
  private drag = { on: false, x: 0, y: 0, ry: 0, rx: 0, speed: 0 }
  private spin = 0
  private pending?: { look: PhoneLook, at: number }
  private frame = 0
  private last = 0
  private clock = 0
  private visible = true
  private dirty = true
  private observers: { disconnect: () => void }[] = []
  private off: (() => void)[] = []

  constructor(private canvas: HTMLCanvasElement, look: PhoneLook, private options: { still: boolean, idle: boolean, fill: number }) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.toneMappingExposure = 0.82
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
    pmrem.dispose()
    this.scene.environment = this.env
    const key = new THREE.DirectionalLight('#ffffff', 1.5)
    key.position.set(2, 3, 4)
    const rim = new THREE.DirectionalLight('#c9f27b', 1.6)
    rim.position.set(-3, 1, -3)
    this.scene.add(key, rim, this.pivot)
    this.mount(look)

    const resize = new ResizeObserver(() => this.resize())
    resize.observe(canvas.parentElement!)
    const seen = new IntersectionObserver(([e]) => { this.visible = !!e?.isIntersecting; this.wake() })
    seen.observe(canvas)
    this.observers.push(resize, seen)
    this.listen()
    this.resize()
    // Entrada única: o aparelho chega girando.
    if (!options.still) this.now.ry -= Math.PI * 1.1
    this.wake()
  }

  private mount(look: PhoneLook) {
    if (this.phone) { this.pivot.remove(this.phone.group); this.phone.dispose() }
    this.phone = buildPhone(look, () => { this.dirty = true; this.wake() })
    this.pivot.add(this.phone.group)
    this.dirty = true
  }

  /** Troca de aparelho durante um giro, no instante em que ele está de lado. */
  setLook(look: PhoneLook) {
    if (this.options.still) { this.mount(look); return this.wake() }
    const total = this.spin || Math.PI * 2
    this.spin = total
    // De lado = ângulo final menos o giro que falta caindo em múltiplo ímpar de 90 graus.
    const base = this.goal.ry + this.drag.ry
    let at = Math.PI
    for (let k = -12; k < 12; k++) {
      const left = base - (Math.PI / 2 + k * Math.PI)
      if (left > total * 0.45 && left < total * 0.96) at = left
    }
    this.pending = { look, at }
    this.wake()
  }

  setBody(hex: string) { this.phone?.setBody(hex); this.dirty = true; this.wake() }

  setView(view: View) {
    this.goal = { ...POSES[view] }
    this.drag.ry = 0
    this.drag.rx = 0
    this.drag.speed = 0
    if (this.options.still) this.now = { ...this.goal }
    this.dirty = true
    this.wake()
  }

  /** Gira pelo teclado. */
  nudge(angle: number) { this.drag.ry += angle; this.dirty = true; this.wake() }

  private listen() {
    const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      this.canvas.addEventListener(type, fn)
      this.off.push(() => this.canvas.removeEventListener(type, fn))
    }
    on('pointerdown', (e) => {
      if (e.button) return
      this.canvas.setPointerCapture(e.pointerId)
      Object.assign(this.drag, { on: true, x: e.clientX, y: e.clientY, speed: 0 })
    })
    on('pointermove', (e) => {
      if (!this.drag.on) return
      const dx = (e.clientX - this.drag.x) * 0.011
      this.drag.ry += dx
      this.drag.speed = dx * 60
      this.drag.rx = THREE.MathUtils.clamp(this.drag.rx + (e.clientY - this.drag.y) * 0.004, -0.5, 0.5)
      this.drag.x = e.clientX
      this.drag.y = e.clientY
      this.dirty = true
      this.wake()
    })
    const end = () => { this.drag.on = false; this.wake() }
    on('pointerup', end)
    on('pointercancel', end)
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas.parentElement!
    if (!w || !h) return
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    // Cabe em altura e também em largura, com folga para o giro.
    this.camera.position.z = Math.max(H / this.options.fill / 2 / tan, 1 / this.options.fill / 2 / tan / this.camera.aspect)
    this.camera.updateProjectionMatrix()
    this.dirty = true
    this.wake()
  }

  private wake() {
    if (!this.frame && this.visible) { this.last = performance.now(); this.frame = requestAnimationFrame(this.tick) }
  }

  private tick = (time: number) => {
    this.frame = 0
    if (!this.visible) return
    const dt = Math.min((time - this.last) / 1000, 0.05)
    this.last = time
    this.clock += dt
    const ease = this.options.still ? 1 : 1 - Math.exp(-dt * 5)
    let moving = 0
    for (const k of Object.keys(this.goal) as (keyof Pose)[]) {
      const diff = this.goal[k] - this.now[k]
      this.now[k] += diff * ease
      moving += Math.abs(diff)
    }
    if (!this.drag.on && Math.abs(this.drag.speed) > 0.01) {
      this.drag.ry += this.drag.speed * dt
      this.drag.speed *= Math.exp(-dt * 3)
      moving += 1
    }
    if (this.spin) {
      this.spin = Math.max(0, this.spin - (this.spin * 4.2 + 0.4) * dt)
      if (this.pending && this.spin <= this.pending.at) { this.mount(this.pending.look); this.pending = undefined }
      moving += 1
    }
    const idle = this.options.idle && !this.options.still
    const sway = idle ? Math.sin(this.clock * 0.7) : 0
    const { ry, rx, rz, x, y, zoom } = this.now
    this.pivot.rotation.set(rx + this.drag.rx + sway * 0.02, ry + this.drag.ry - this.spin + sway * 0.09, rz)
    this.pivot.position.set(x * zoom, y * zoom + sway * 0.012, 0)
    this.pivot.scale.setScalar(zoom)
    this.renderer.render(this.scene, this.camera)
    this.dirty = false
    if (idle || this.dirty || moving > 0.0005) this.frame = requestAnimationFrame(this.tick)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.visible = false
    this.observers.forEach(o => o.disconnect())
    this.off.forEach(f => f())
    this.phone?.dispose()
    this.env.dispose()
    this.renderer.dispose()
  }
}
