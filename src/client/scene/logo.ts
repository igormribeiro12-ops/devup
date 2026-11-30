/**
 * Símbolo da DevUp em 3D.
 *
 * A geometria sai do próprio /img/logo.svg (viewBox 40×40), sem inventar formas:
 * - placa: <rect width="40" height="40" rx="11">
 * - borda: <rect x=".75" y=".75" width="38.5" height="38.5" rx="10.25" stroke-width="1.5">
 * - chevron: "M14 13 8 20l6 7" (traço 3, pontas e junções arredondadas)
 * - barra: "M17 29 30 11"
 * - ponta da seta: "M23.2 12.7 30 11l.5 7"
 * Cada traço vira um contorno com a mesma espessura (3) e é extrudado com chanfro.
 */
import {
  ACESFilmicToneMapping,
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Path,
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

type V = readonly [number, number];

const HALF = Math.PI / 2;
const STROKE = 3;
const FOV = 35;
/** Tamanho do símbolo na cena: 40 unidades do SVG viram 3,2. */
const UNIT = 0.08;

/** Converte coordenadas do SVG (origem no canto, y para baixo) para a cena (origem no centro, y para cima). */
const svg = (x: number, y: number): V => [x - 20, 20 - y];

/** Traço reto com pontas arredondadas (stroke-linecap: round). */
function capsule(a: V, b: V, r: number): Shape {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nx = Math.cos(t + HALF);
  const ny = Math.sin(t + HALF);
  const s = new Shape();
  s.moveTo(a[0] - nx * r, a[1] - ny * r);
  s.lineTo(b[0] - nx * r, b[1] - ny * r);
  s.absarc(b[0], b[1], r, t - HALF, t + HALF, false);
  s.lineTo(a[0] + nx * r, a[1] + ny * r);
  s.absarc(a[0], a[1], r, t + HALF, t + 3 * HALF, false);
  return s;
}

/** Traço com uma dobra, junção e pontas arredondadas (stroke-linejoin: round). */
function bentStroke(a: V, b: V, c: V, r: number): Shape {
  const t1 = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const t2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
  const n1: V = [Math.cos(t1 + HALF), Math.sin(t1 + HALF)];
  const n2: V = [Math.cos(t2 + HALF), Math.sin(t2 + HALF)];
  const turnsLeft = Math.cos(t1) * Math.sin(t2) - Math.sin(t1) * Math.cos(t2) > 0;
  // Ponto de encontro dos dois lados internos.
  const k = r / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
  const inner: V = turnsLeft
    ? [b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k]
    : [b[0] - (n1[0] + n2[0]) * k, b[1] - (n1[1] + n2[1]) * k];

  const s = new Shape();
  s.moveTo(a[0] - n1[0] * r, a[1] - n1[1] * r);
  if (turnsLeft) {
    s.lineTo(b[0] - n1[0] * r, b[1] - n1[1] * r);
    s.absarc(b[0], b[1], r, t1 - HALF, t2 - HALF, false);
  } else {
    s.lineTo(inner[0], inner[1]);
  }
  s.lineTo(c[0] - n2[0] * r, c[1] - n2[1] * r);
  s.absarc(c[0], c[1], r, t2 - HALF, t2 + HALF, false);
  if (turnsLeft) {
    s.lineTo(inner[0], inner[1]);
  } else {
    s.lineTo(b[0] + n2[0] * r, b[1] + n2[1] * r);
    s.absarc(b[0], b[1], r, t2 + HALF, t1 + HALF, false);
  }
  s.lineTo(a[0] + n1[0] * r, a[1] + n1[1] * r);
  s.absarc(a[0], a[1], r, t1 + HALF, t1 + 3 * HALF, false);
  return s;
}

/** Retângulo arredondado centrado na origem. */
function roundedRect(p: Path, half: number, r: number): void {
  p.moveTo(-half + r, -half);
  p.lineTo(half - r, -half);
  p.absarc(half - r, -half + r, r, -HALF, 0, false);
  p.lineTo(half, half - r);
  p.absarc(half - r, half - r, r, 0, HALF, false);
  p.lineTo(-half + r, half);
  p.absarc(-half + r, half - r, r, HALF, Math.PI, false);
  p.lineTo(-half, -half + r);
  p.absarc(-half + r, -half + r, r, Math.PI, 3 * HALF, false);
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
  renderer.toneMapping = ACESFilmicToneMapping;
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

  // Materiais nas cores do SVG.
  const silver = new MeshPhysicalMaterial({ color: 0xedf2fb, metalness: 1, roughness: 0.17, clearcoat: 0.4, clearcoatRoughness: 0.12 });
  const blue = new MeshPhysicalMaterial({ color: 0x3d8bff, metalness: 0.9, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.08 });
  // Placa: esmalte escuro com pouco reflexo, para o azul-marinho da marca não lavar de frente.
  const tile = new MeshPhysicalMaterial({ color: 0x0a1430, metalness: 0.1, roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.08, envMapIntensity: 0.15 });
  const rim = new MeshStandardMaterial({ color: 0x213d7f, emissive: 0x3d6fe0, emissiveIntensity: 0.45, metalness: 0.7, roughness: 0.28 });
  const materials: Material[] = [silver, blue, tile, rim];
  const geometries: BufferGeometry[] = [];

  function extrude(shape: Shape, depth: number, bevel: number, segments: number): ExtrudeGeometry {
    const g = new ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.9,
      bevelSegments: segments,
      curveSegments: 28,
    });
    geometries.push(g);
    return g;
  }

  // O chanfro "engorda" o contorno; descontamos para manter a espessura original do traço.
  const strokeBevel = 0.45;
  const r = STROKE / 2 - strokeBevel * 0.9;
  const chevronG = extrude(bentStroke(svg(14, 13), svg(8, 20), svg(14, 27), r), 1, strokeBevel, 6);
  const slashG = extrude(capsule(svg(17, 29), svg(30, 11), r), 1, strokeBevel, 6);
  // Profundidade um pouco diferente: evita faces coplanares onde a barra encontra a ponta.
  const headG = extrude(bentStroke(svg(23.2, 12.7), svg(30, 11), svg(30.5, 18), r), 1.06, strokeBevel, 6);

  const plateShape = new Shape();
  const plateBevel = 0.75;
  roundedRect(plateShape, 20 - plateBevel * 0.9, 11 - plateBevel * 0.9);
  const plateDepth = 2.4;
  const plateG = extrude(plateShape, plateDepth, plateBevel, 8);
  plateG.translate(0, 0, -(plateDepth + plateBevel)); // face da frente em z = 0
  const plateBack = -(plateDepth + 2 * plateBevel);

  const ringShape = new Shape();
  roundedRect(ringShape, 19.1, 10.1);
  const ringHole = new Path();
  roundedRect(ringHole, 17.9, 8.9);
  ringShape.holes.push(ringHole);
  const ringG = new ExtrudeGeometry(ringShape, { depth: 0.14, bevelEnabled: false, curveSegments: 28 });
  geometries.push(ringG);

  function face(): Group {
    const g = new Group();
    const parts: [BufferGeometry, Material][] = [
      [chevronG, silver],
      [slashG, blue],
      [headG, blue],
    ];
    for (const [geometry, material] of parts) {
      const m = new Mesh(geometry, material);
      m.castShadow = true;
      g.add(m);
    }
    const ring = new Mesh(ringG, rim);
    ring.position.z = 0.01;
    ring.receiveShadow = true;
    g.add(ring);
    return g;
  }

  const plate = new Mesh(plateG, tile);
  plate.receiveShadow = true;
  const front = face();
  // O verso também mostra o símbolo: a rolagem gira o objeto a ponto de revelar as costas.
  const back = face();
  back.rotation.y = Math.PI;
  back.position.z = plateBack;

  const body = new Group();
  body.add(plate, front, back);
  body.position.z = -plateBack / 2; // gira em torno do centro da placa
  const logo = new Group();
  logo.add(body);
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
