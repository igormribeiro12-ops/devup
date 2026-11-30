/**
 * Símbolo "D" da DevUp em 3D.
 *
 * A geometria sai das mesmas formas de /img/logo-d.svg:
 * - faixa: barra superior com corte inclinado, arco e base ("M390 377H690A207 237.5 ...")
 * - diagonal: paralelogramo que forma a haste ("M487 543H697L488 852H278Z")
 * Cada forma é extrudada com chanfro; o degradê ciano → azul vem de cores por vértice.
 */
import {
  NeutralToneMapping,
  Color,
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  PointLight,
  Scene,
  Shape,
  SRGBColorSpace,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Pose, SceneInput } from "./pose";

const FOV = 35;
/** Escala do símbolo na cena: as ~40 unidades de altura viram 3,2. */
const UNIT = 0.08;

/** Coordenadas do SVG (pixels, y para baixo) → unidades da cena (centro do D na origem, y para cima, 40 de altura). */
const K = 40 / 475;
const CX = 587.5;
const CY = 614.5;
const px = (x: number): number => (x - CX) * K;
const py = (y: number): number => (CY - y) * K;

/** Faixa: barra superior, arco e base. */
function ribbonShape(): Shape {
  const s = new Shape();
  s.moveTo(px(390), py(377));
  s.lineTo(px(690), py(377));
  s.absellipse(px(690), py(614.5), 207 * K, 237.5 * K, Math.PI / 2, -Math.PI / 2, true, 0);
  s.lineTo(px(488), py(852));
  s.lineTo(px(568), py(727));
  s.lineTo(px(660), py(727));
  s.absellipse(px(660), py(609.5), 108 * K, 117.5 * K, -Math.PI / 2, Math.PI / 2, false, 0);
  s.lineTo(px(470), py(492));
  s.closePath();
  return s;
}

/** Diagonal que forma a haste. */
function diagonalShape(): Shape {
  const s = new Shape();
  s.moveTo(px(487), py(543));
  s.lineTo(px(697), py(543));
  s.lineTo(px(488), py(852));
  s.lineTo(px(278), py(852));
  s.closePath();
  return s;
}

const CYAN = new Color(0x16c6ff);
const MID = new Color(0x1e7bff);
const DEEP = new Color(0x0a3cff);

/** Degradê do canto superior direito (ciano) ao inferior esquerdo (azul profundo), como no SVG. */
function paintGradient(g: BufferGeometry): void {
  const pos = g.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();
  // Projeção na direção do degradê do SVG.
  const dx = -560;
  const dy = 475;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = -dy / len; // y da cena é invertido
  const span = 31;
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.max(0, (pos.getX(i) * ux + pos.getY(i) * uy) / span + 0.5));
    if (t < 0.55) c.lerpColors(CYAN, MID, t / 0.55);
    else c.lerpColors(MID, DEEP, (t - 0.55) / 0.45);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

export interface SceneOptions {
  /** Telas pequenas ou GPU modesta: menos pixels, sem sombras. */
  lite: boolean;
}

export interface LogoScene {
  render(time: number): void;
  dispose(): void;
}

export function createLogoScene(canvas: HTMLCanvasElement, input: SceneInput, options: SceneOptions): LogoScene {
  const dpr = Math.min(window.devicePixelRatio || 1, options.lite ? 1.25 : 1.75);
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: dpr < 2,
    powerPreference: options.lite ? "low-power" : "high-performance",
  });
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !options.lite;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);

  // Reflexos: ambiente de estúdio gerado em código (nenhum arquivo HDR baixado).
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  room.traverse((o) => {
    if (o instanceof Mesh) {
      (o.geometry as BufferGeometry).dispose();
      (o.material as Material).dispose();
    }
  });
  scene.environment = envMap;

  // Metal azul anodizado: a cor vem do degradê por vértice.
  const metal = new MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    metalness: 0.75,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const materials: Material[] = [metal];
  const geometries: BufferGeometry[] = [];

  const depth = 5;
  const bevel = 0.7;
  function extrude(shape: Shape): ExtrudeGeometry {
    const g = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.8,
      bevelSegments: 6,
      curveSegments: 48,
    });
    g.translate(0, 0, -depth / 2);
    paintGradient(g);
    geometries.push(g);
    return g;
  }

  const ribbon = new Mesh(extrude(ribbonShape()), metal);
  // A diagonal fica levemente atrás, como a dobra do logo.
  const diagonal = new Mesh(extrude(diagonalShape()), metal);
  diagonal.position.z = -0.9;
  for (const m of [ribbon, diagonal]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }

  const logo = new Group();
  logo.add(ribbon, diagonal);
  scene.add(logo);

  // Luz de recorte cinematográfica: principal fria, contraluz azul, preenchimento baixo.
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(-6, 7, 4);
  key.castShadow = !options.lite;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 25;
  key.shadow.normalBias = 0.02;
  const rimLight = new PointLight(0x3d8bff, 70, 30, 2);
  rimLight.position.set(4.5, 2.5, -3.5);
  const fill = new PointLight(0xbfd4ff, 18, 30, 2);
  fill.position.set(-3.5, -3, 4.5);
  const ambient = new AmbientLight(0x8fa6d6, 0.15);
  scene.add(key, rimLight, fill, ambient);

  let width = 0;
  let height = 0;
  function resize(): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === width && h === height) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const tilt = { x: 0, y: 0 };
  const tanHalf = Math.tan(MathUtils.degToRad(FOV / 2));
  let lastOpacity = -1;
  let start = -1;

  function activePose(): Pose {
    return input.impact.opacity > input.story.opacity ? input.impact : input.story;
  }

  function render(time: number): void {
    if (start < 0) start = time;
    const t = time - start;
    const p = activePose();
    const opacity = MathUtils.clamp(p.opacity * input.intro.opacity, 0, 1);

    if (Math.abs(opacity - lastOpacity) > 0.002) {
      canvas.style.opacity = opacity.toFixed(3);
      lastOpacity = opacity;
    }
    if (opacity < 0.01 || document.hidden) return;

    // Telas estreitas: o símbolo encolhe para caber.
    const fit = MathUtils.clamp(camera.aspect / 0.95, 0.56, 1);
    const cam = p.cam + input.intro.cam;
    const halfH = cam * tanHalf;
    const halfW = halfH * camera.aspect;

    tilt.x += (input.pointer.x - tilt.x) * 0.05;
    tilt.y += (input.pointer.y - tilt.y) * 0.05;
    const idle = input.idle ? 1 : 0;

    logo.position.set(p.x * halfW, p.y * halfH + Math.sin(t * 0.9) * 0.07 * idle, 0);
    logo.rotation.set(
      p.rx + Math.sin(t * 0.27) * 0.07 * idle - tilt.y * 0.12,
      p.ry + input.intro.ry + Math.sin(t * 0.35) * 0.26 * idle + tilt.x * 0.22,
      p.rz + Math.sin(t * 0.21) * 0.02 * idle,
    );
    logo.scale.setScalar(UNIT * p.scale * input.intro.scale * fit);
    camera.position.set(0, 0, cam);
    camera.lookAt(0, 0, 0);

    key.intensity = 2.4 * p.light;
    rimLight.intensity = 70 * p.light;
    scene.environmentIntensity = 0.75 + 0.25 * p.light;

    renderer.render(scene, camera);
  }

  function dispose(): void {
    observer.disconnect();
    for (const g of geometries) g.dispose();
    for (const m of materials) m.dispose();
    envMap.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return { render, dispose };
}
