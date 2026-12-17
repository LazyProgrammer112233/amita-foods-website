"use client";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loopWhileVisible, isCoarse } from "./loop";

const PW = 1.4, PH = 2.0, DEPTH = 0.34;

const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * One face of a filled pillow pouch: crimped flat at the top and bottom seals, a full rounded belly,
 * and the creases a real filled pack gets where the film is pulled tight (fan folds under the top seal,
 * small shrink ripples along the sides, a soft settle at the bottom). Built once and shared.
 */
let FACE: THREE.BufferGeometry | null = null, BACK: THREE.BufferGeometry | null = null;
function faces() {
  if (FACE && BACK) return [FACE, BACK] as const;
  const g = new THREE.PlaneGeometry(PW, PH, 84, 120);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const u = Math.abs(x / (PW / 2)), v = y / (PH / 2), sx = Math.sign(x) || 1;
    // the belly: round across, fuller low down where the contents settle
    const across = Math.pow(Math.max(0, 1 - Math.pow(u, 2.1)), 0.55);
    const topSeal = 1 - sstep(0.8, 0.9, v);
    const botSeal = 1 - sstep(0.88, 0.97, -v);
    const settle = 1 + 0.12 * sstep(0.2, -0.7, v);
    let z = DEPTH * across * Math.pow(topSeal, 1.3) * Math.pow(botSeal, 0.9) * settle;
    // fan folds: the film gathers into a few soft ridges under the top seal, strongest near the corners
    const fanZone = sstep(0.45, 0.8, v) * topSeal;
    z += fanZone * 0.022 * (0.35 + 0.65 * u) * Math.sin(u * 15 + v * 4 + sx * 0.6);
    // a diagonal pull crease from each top corner
    const d = Math.abs((1 - u) - (0.9 - v) * 0.9);
    z -= 0.03 * Math.exp(-d * d * 160) * sstep(0.3, 0.75, v) * topSeal * sstep(0.35, 0.8, u);
    // shrink ripples along both sides, where the film wraps round the edge
    z += 0.012 * sstep(0.62, 0.95, u) * Math.sin(y * 21 + sx * 1.7) * topSeal * botSeal;
    // the bottom gusset sags a little and puckers
    z += sstep(-0.55, -0.88, v) * botSeal * 0.014 * Math.sin(x * 19 + 0.8);
    // the crimped seals: fine ridges you can catch the light on
    const seal = Math.max(1 - topSeal, 1 - botSeal);
    z += seal * 0.0045 * Math.sin(y * 260);
    // the body pulls in at the sides as it fills
    pos.setX(i, x * (1 - 0.085 * across * topSeal * botSeal));
    pos.setZ(i, z);
  }
  g.computeVertexNormals();
  FACE = g;
  BACK = g.clone();
  BACK.rotateY(Math.PI);
  return [FACE, BACK] as const;
}

/** A fine crinkle on the film, as a bump map: a few soft random creases. Drawn once. */
let CRINKLE: THREE.CanvasTexture | null = null;
function crinkle() {
  if (CRINKLE) return CRINKLE;
  const c = document.createElement("canvas");
  c.width = 256; c.height = 366;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, c.width, c.height);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = rnd() * c.width, y = rnd() * c.height, a = (rnd() - 0.5) * 1.6 + (rnd() < 0.5 ? 0 : Math.PI / 2), l = 20 + rnd() * 70;
    const grad = g.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l);
    const tone = rnd() < 0.5 ? "255,255,255" : "0,0,0";
    grad.addColorStop(0, `rgba(${tone},0)`); grad.addColorStop(0.5, `rgba(${tone},${0.18 + rnd() * 0.2})`); grad.addColorStop(1, `rgba(${tone},0)`);
    g.strokeStyle = grad; g.lineWidth = 1 + rnd() * 2.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  CRINKLE = new THREE.CanvasTexture(c);
  return CRINKLE;
}

export type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number };
const pose = (p: Partial<Pose> = {}): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, ...p });

export class Pouch {
  group = new THREE.Group();
  target: Pose;
  current: Pose;
  constructor(public file: string, start: Partial<Pose>, loader: THREE.TextureLoader, maxAniso: number, onLoad: () => void) {
    this.target = pose(start);
    this.current = pose(start);
    const [gf, gb] = faces();
    const mk = (side: "front" | "back") => {
      const t = loader.load(`/pouch/${file}-${side}.webp`, onLoad);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, maxAniso);
      // laminated film: a clear glossy coat over a print that is itself fairly matte
      const m = new THREE.MeshPhysicalMaterial({
        // the back is metallised film: a little shinier, so the silver catches the light
        map: t, roughness: side === "back" ? 0.4 : 0.52, metalness: side === "back" ? 0.12 : 0, envMapIntensity: side === "back" ? 0.4 : 0.32,
        color: side === "back" ? 0xdedede : 0xffffff,
        clearcoat: side === "back" ? 0.55 : 0.9, clearcoatRoughness: side === "back" ? 0.22 : 0.16,
        bumpMap: crinkle(), bumpScale: 0.9,
      });
      // print the label a touch richer than the flat file: more saturation and a little more contrast
      m.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
          { float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
            diffuseColor.rgb = clamp(mix(vec3(l), diffuseColor.rgb, 1.32), 0.0, 1.0);
            diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.1)); }`);
      };
      return m;
    };
    for (const m of [new THREE.Mesh(gf, mk("front")), new THREE.Mesh(gb, mk("back"))]) {
      this.group.add(m);
    }
  }
  /** ease the pouch toward its target; the same speed at 60 Hz and at 180 Hz */
  step(dt: number, rate = 7) {
    const k = 1 - Math.exp((-dt / 1000) * rate);
    const c = this.current, t = this.target;
    (Object.keys(c) as (keyof Pose)[]).forEach((key) => { c[key] += (t[key] - c[key]) * k; });
    this.group.position.set(c.x, c.y, c.z);
    this.group.rotation.set(c.rx, c.ry, c.rz);
    this.group.scale.setScalar(c.s);
  }
  dispose() {
    this.group.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (m) { m.map?.dispose(); m.dispose(); }
    });
  }
}

/**
 * A small three.js stage for the pouches. It renders on the site's shared clock and only while it is
 * on screen, so a 180 Hz display gets 180 frames and an off-screen stage costs nothing.
 */
export class PouchStage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  pouches: Pouch[] = [];
  clock = 0;
  ready = false;
  private stops: (() => void)[] = [];

  constructor(private host: HTMLElement, files: { file: string; pose: Partial<Pose> }[], camZ: number, private onFrame?: (dt: number, s: PouchStage) => void) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCoarse() ? 1.5 : 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral keeps the print's own colours (ACES washed the labels out and greyed the oranges)
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    const cv = this.renderer.domElement;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    cv.setAttribute("aria-hidden", "true");
    host.appendChild(cv);

    this.camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    this.camera.position.set(0, 0, camZ);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.add(new THREE.HemisphereLight(0xfff4e2, 0x7a2e14, 0.22));
    // key light raking in from the upper left: it models the round belly and the creases
    const key = new THREE.DirectionalLight(0xfff0d8, 2.4);
    key.position.set(-4.5, 3.2, 3.4);
    this.scene.add(key);
    // a soft front fill so the label stays readable on the shadow side
    const fill = new THREE.DirectionalLight(0xffe6c8, 0.45);
    fill.position.set(2.5, -0.5, 6);
    this.scene.add(fill);
    // a warm rim from behind on the right picks out the edges against the sun
    const rim = new THREE.DirectionalLight(0xffb86a, 1.6);
    rim.position.set(4, 1.5, -3);
    this.scene.add(rim);
    const loader = new THREE.TextureLoader();
    let pending = files.length * 2;
    const loaded = () => { if (--pending === 0) { this.ready = true; host.dataset.ready = "1"; } };
    for (const f of files) {
      const p = new Pouch(f.file, f.pose, loader, this.renderer.capabilities.getMaxAnisotropy(), loaded);
      this.pouches.push(p);
      this.scene.add(p.group);
    }

    const ro = new ResizeObserver(() => this.resize());
    ro.observe(host);
    this.resize();
    this.stops.push(() => ro.disconnect());
    this.stops.push(loopWhileVisible(host, (dt) => this.frame(dt)));
  }

  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep the pouches whole on narrow screens: pull the camera back instead of cropping
    this.camera.zoom = Math.min(1, (w / h) / 0.62);
    this.camera.updateProjectionMatrix();
  }

  frame(dt: number) {
    if (!this.ready) return;
    this.clock += dt;
    this.onFrame?.(dt, this);
    for (const p of this.pouches) p.step(dt);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stops.forEach((s) => s());
    this.pouches.forEach((p) => p.dispose());
    this.scene.environment?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
