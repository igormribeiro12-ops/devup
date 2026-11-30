/**
 * Animações da página inicial: entrada, rolagem suave, sequência do símbolo 3D e revelações.
 *
 * Regras:
 * - Tudo que começa escondido só fica escondido com a classe `motion` no <html>,
 *   adicionada aqui. Sem JS, ou com prefers-reduced-motion, o conteúdo aparece normalmente.
 * - O Three.js só é baixado se houver WebGL; senão o SVG da logo fica no lugar.
 * - Estilos só via CSSOM (element.style), o que a CSP permite.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { NavApi } from "./nav";
import { createPose, type Pose, type SceneInput } from "./scene/pose";

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const EASE_OUT = "expo.out";

/**
 * Só usa a cena 3D com GPU de verdade. Renderização por software (SwiftShader, llvmpipe)
 * roda a poucos quadros por segundo e trava a página: nesses casos fica a logo em SVG.
 */
function webglSupport(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software/i.test(renderer);
  } catch {
    return false;
  }
}

function saveData(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return c?.saveData === true;
}

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

async function startScene(input: SceneInput, lite: boolean): Promise<boolean> {
  const canvas = document.getElementById("logo-3d");
  if (!(canvas instanceof HTMLCanvasElement) || !webglSupport() || saveData()) {
    root.classList.add("no-webgl");
    return false;
  }
  try {
    const { createLogoScene } = await import("./scene/logo");
    const scene = createLogoScene(canvas, input, { lite });
    const tick = (time: number): void => scene.render(time);
    gsap.ticker.add(tick);
    root.classList.add("has-webgl");
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      gsap.ticker.remove(tick);
      root.classList.replace("has-webgl", "no-webgl");
    });
    window.addEventListener("pagehide", (e) => {
      if (!e.persisted) scene.dispose();
    });
    return true;
  } catch (err) {
    console.warn("Cena 3D indisponível, usando a logo em SVG.", err);
    root.classList.add("no-webgl");
    return false;
  }
}

/** Palavras que sobem por trás de uma máscara. */
function wordsIn(el: Element, opts: gsap.TweenVars = {}): gsap.core.Tween {
  return gsap.fromTo(
    el.querySelectorAll(".wi"),
    { yPercent: 150, opacity: 1 },
    { yPercent: 0, duration: 1.1, ease: EASE_OUT, stagger: 0.06, ...opts },
  );
}

function setupReveals(): void {
  // Blocos: sobem e aparecem em grupo.
  ScrollTrigger.batch("[data-reveal]:not([data-reveal='words']):not([data-reveal='mask'])", {
    start: "top 88%",
    once: true,
    onEnter: (batch) =>
      gsap.fromTo(batch, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: EASE_OUT, stagger: 0.08, overwrite: true }),
  });

  // Títulos: palavra por palavra.
  for (const el of document.querySelectorAll("[data-reveal='words']")) {
    ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => void wordsIn(el) });
  }

  // Imagens: máscara que abre de baixo para cima e zoom que assenta.
  for (const fig of document.querySelectorAll<HTMLElement>("[data-reveal='mask']")) {
    const img = fig.querySelector("img");
    ScrollTrigger.create({
      trigger: fig,
      start: "top 85%",
      once: true,
      onEnter: () => {
        gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
        if (img) gsap.fromTo(img, { scale: 1.35 }, { scale: 1.12, duration: 1.8, ease: EASE_OUT });
      },
    });
  }
}

/** Mostra de uma vez o que já ficou acima da tela (ex.: recarregar a página no meio). */
function revealPassed(): void {
  for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
    if (el.getBoundingClientRect().bottom > 0) continue;
    gsap.set(el, { opacity: 1, y: 0, clipPath: "none" });
    gsap.set(el.querySelectorAll(".wi"), { yPercent: 0, opacity: 1 });
  }
}

function setupParallax(lite: boolean): void {
  // Parallax das imagens fica de fora em aparelhos mais modestos.
  for (const img of lite ? [] : document.querySelectorAll<HTMLElement>("[data-parallax]")) {
    gsap.fromTo(
      img,
      { yPercent: -5 },
      { yPercent: 5, ease: "none", scrollTrigger: { trigger: img.parentElement ?? img, start: "top bottom", end: "bottom top", scrub: true } },
    );
  }

  // Linha do processo preenche conforme a rolagem.
  gsap.fromTo(
    ".steps-line span",
    { scaleX: 0 },
    { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".steps", start: "top 80%", end: "bottom 60%", scrub: true } },
  );

  // Diferenciais: o contorno da palavra se preenche.
  for (const word of document.querySelectorAll<HTMLElement>(".pillar-word")) {
    gsap.fromTo(
      word,
      { "--fill": "0%" },
      { "--fill": "100%", ease: "none", scrollTrigger: { trigger: word, start: "top 85%", end: "top 45%", scrub: true } },
    );
  }
}

/** Inclinação 3D das ilustrações das soluções seguindo o ponteiro. */
function setupTilt(): void {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  for (const item of document.querySelectorAll<HTMLElement>(".solution")) {
    const art = item.querySelector<HTMLElement>(".solution-art svg");
    if (!art) continue;
    const rx = gsap.quickTo(art, "rotationX", { duration: 0.6, ease: "power3.out" });
    const ry = gsap.quickTo(art, "rotationY", { duration: 0.6, ease: "power3.out" });
    item.addEventListener("pointermove", (e) => {
      const r = item.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 30);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 30);
    });
    item.addEventListener("pointerleave", () => {
      rx(0);
      ry(0);
    });
  }
}

interface Keys {
  hero: Partial<Pose>;
  approach: Partial<Pose>;
  first: Partial<Pose>;
  second: Partial<Pose>;
  exit: Partial<Pose>;
}

const DESKTOP: Keys = {
  hero: { x: 0, y: 0.36, scale: 1, rx: 0, ry: 0, rz: 0, cam: 17.5, light: 1, opacity: 1 },
  approach: { y: 0, cam: 6.8, ry: 0.55, rx: -0.12 },
  first: { x: 0.44, cam: 10, ry: -0.5, rx: 0.08, rz: 0.04 },
  second: { x: -0.52, y: 0.02, cam: 12, ry: 0.8, rx: 0.3, rz: -0.1, light: 1.7 },
  exit: { x: 0, y: 0, cam: 30, ry: 0, rx: 0, rz: 0, light: 0.6, opacity: 0 },
};

const MOBILE: Keys = {
  hero: { x: 0, y: 0.38, scale: 1, rx: 0, ry: 0, rz: 0, cam: 12.5, light: 1, opacity: 1 },
  approach: { y: 0.2, cam: 8.5, ry: 0.5, rx: -0.12 },
  first: { y: 0.4, cam: 10.5, ry: -0.45, rx: 0.08 },
  second: { y: 0.4, cam: 10, ry: 0.9, rx: 0.3, rz: -0.1, light: 1.7 },
  exit: { x: 0, y: 0, cam: 30, ry: 0, rx: 0, rz: 0, light: 0.6, opacity: 0 },
};

function setupStory(input: SceneInput): void {
  const mm = gsap.matchMedia();
  mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
    const k = ctx.conditions?.["desktop"] ? DESKTOP : MOBILE;
    const P = input.story;
    gsap.set(P, k.hero);

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: "#inicio", start: "top top", endTrigger: "#historia", end: "bottom bottom", scrub: 1.2 },
    });

    // 1 → 2: a câmera se aproxima.
    tl.to(P, { ...k.approach, duration: 0.25, ease: "power1.inOut" }, 0)
      .to(".hero-inner", { yPercent: -16, opacity: 0, duration: 0.16 }, 0)
      .to(".scroll-cue", { opacity: 0, duration: 0.05 }, 0)
      // 3: o símbolo vai para o lado e a primeira frase aparece.
      .to(P, { ...k.first, duration: 0.2, ease: "power2.inOut" }, 0.27)
      .fromTo(".story-a .wi", { yPercent: 150, opacity: 1 }, { yPercent: 0, duration: 0.1, stagger: 0.015, ease: "power3.out" }, 0.33)
      .to(".story-a", { opacity: 0, y: -50, duration: 0.07 }, 0.5)
      // 4: nova perspectiva, nova composição.
      .to(P, { ...k.second, duration: 0.22, ease: "power2.inOut" }, 0.52)
      .fromTo(".story-b .wi", { yPercent: 150, opacity: 1 }, { yPercent: 0, duration: 0.1, stagger: 0.04, ease: "power3.out" }, 0.6)
      .to(".story-b", { opacity: 0, y: -50, duration: 0.07 }, 0.86)
      // 5: o símbolo se afasta e abre caminho para a seção institucional.
      .to(P, { ...k.exit, duration: 0.2, ease: "power2.in" }, 0.8)
      .fromTo(".story-meter span", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
  });
}

/**
 * Sobre dentro do celular: o aparelho entra inclinado, abre com o "D" (o símbolo que
 * acabou de se afastar na sequência anterior) e o conteúdo rola dentro da tela.
 */
function setupPhone(): void {
  const section = document.getElementById("sobre");
  const body = section?.querySelector<HTMLElement>(".phone-body");
  const screen = section?.querySelector<HTMLElement>(".phone-screen");
  const content = section?.querySelector<HTMLElement>("[data-phone-content]");
  const splash = section?.querySelector<HTMLElement>(".phone-splash");
  if (!section || !body || !screen || !content || !splash) return;
  const box: HTMLElement = screen;
  const inner: HTMLElement = content;
  const facts = [...content.querySelectorAll<HTMLElement>("[data-phone-fact]")];
  const steps = [...section.querySelectorAll<HTMLElement>("[data-phone-step]")];
  const distance = (): number => Math.max(0, screen.scrollHeight - screen.clientHeight);

  /** Marca ao lado o tópico que está no centro da tela do celular (nenhum durante a abertura). */
  function markSteps(self: ScrollTrigger): void {
    const y = -Number(gsap.getProperty(inner, "y"));
    let active = -1;
    if (self.progress > 0.14) {
      facts.forEach((f, i) => {
        if (f.offsetTop + f.offsetHeight / 2 - y < box.clientHeight * 0.7) active = i;
      });
    }
    steps.forEach((s, i) => s.classList.toggle("is-active", i === active));
  }

  gsap.fromTo(
    body,
    { rotateX: 38, rotateZ: -5, y: 140, scale: 0.84 },
    { rotateX: 0, rotateZ: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top top", scrub: 1 } },
  );

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true, onUpdate: markSteps },
  });
  tl.to(splash.querySelector("img") ?? splash, { scale: 0.55, opacity: 0, duration: 0.08, ease: "power2.in" }, 0.02)
    .to(splash, { opacity: 0, duration: 0.06 }, 0.07)
    .fromTo(content, { y: 0 }, { y: () => -distance(), duration: 0.76 }, 0.13)
    .to(body, { scale: 0.94, rotateX: -8, duration: 0.1 }, 0.9);
}

function setupImpact(input: SceneInput): void {
  const P = input.impact;
  gsap.set(P, { x: 0, y: -0.15, scale: 1, rx: 0.25, ry: -1.3, rz: 0.05, cam: 20, light: 0.4, opacity: 0 });

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: "#impacto", start: "top bottom", end: "bottom bottom", scrub: 1.2 },
  });
  // Presença de fundo: translúcido e recuado, para não competir com as letras.
  tl.to(P, { opacity: 0.5, cam: 13, y: 0, ry: -0.3, rx: 0.06, light: 1.4, duration: 0.42, ease: "power2.out" }, 0.08)
    .fromTo(".impact .li", { yPercent: 150, opacity: 1 }, { yPercent: 0, duration: 0.2, stagger: 0.08, ease: "power3.out" }, 0.3)
    .fromTo(".impact .line-1", { xPercent: -6 }, { xPercent: 0, duration: 0.5 }, 0.3)
    .fromTo(".impact .line-3", { xPercent: 6 }, { xPercent: 0, duration: 0.5 }, 0.3)
    .to(P, { cam: 10.5, ry: 0.35, rz: -0.04, light: 1.8, duration: 0.38 }, 0.5)
    .fromTo(".impact-cta", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.1 }, 0.66)
    .to(P, { opacity: 0, cam: 6, duration: 0.1 }, 0.9);
}

/** Com movimento reduzido: o símbolo fica parado e só some quando a abertura sai da tela. */
function setupStatic(input: SceneInput): void {
  gsap.set(input.story, DESKTOP.hero);
  if (matchMedia("(max-width: 767px)").matches) gsap.set(input.story, { y: MOBILE.hero.y ?? 0 });
  ScrollTrigger.create({
    trigger: "#inicio",
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => {
      input.story.opacity = 1 - self.progress;
    },
  });
}

export function setupMotion(nav: NavApi): void {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lite = matchMedia("(max-width: 767px), (pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;

  const input: SceneInput = {
    story: createPose(),
    impact: createPose(),
    intro: reduced ? { opacity: 1, cam: 0, ry: 0, scale: 1 } : { opacity: 0, cam: 7, ry: -1.4, scale: 0.7 },
    pointer: { x: 0, y: 0 },
    idle: !reduced,
  };

  const sceneReady = startScene(input, lite);

  if (reduced) {
    setupStatic(input);
    root.classList.add("is-ready");
    return;
  }

  root.classList.add("motion");
  const finePointer = matchMedia("(pointer: fine)").matches;

  // Rolagem suave só com mouse/trackpad: no toque o Lenis não muda nada e só gasta CPU.
  if (finePointer) {
    try {
      const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      nav.setSmoothScroll({
        scrollTo: (el, offset) => lenis.scrollTo(el, { offset, duration: 1.4 }),
        stop: () => lenis.stop(),
        start: () => lenis.start(),
      });
    } catch (err) {
      console.error(err);
    }
    window.addEventListener(
      "pointermove",
      (e) => {
        input.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        input.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
  }
  gsap.ticker.lagSmoothing(0);

  void intro(input, sceneReady);
  void setupScroll(input, lite);
}

/** Espera o navegador ficar livre: cada etapa vira uma tarefa curta em vez de uma longa. */
function idle(): Promise<void> {
  return new Promise((resolve) => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 300 });
    else setTimeout(resolve, 16);
  });
}

/** Monta as animações ligadas à rolagem em etapas, depois que a abertura já começou. */
async function setupScroll(input: SceneInput, lite: boolean): Promise<void> {
  const steps: (() => void)[] = [
    () => setupStory(input),
    setupPhone,
    () => setupImpact(input),
    setupReveals,
    () => setupParallax(lite),
    setupTilt,
    () => {
      ScrollTrigger.refresh();
      revealPassed();
    },
  ];
  for (const step of steps) {
    await idle();
    try {
      step();
    } catch (err) {
      // Se algo falhar, nada fica escondido.
      console.error(err);
      root.classList.remove("motion");
      return;
    }
  }
}

async function intro(input: SceneInput, sceneReady: Promise<boolean>): Promise<void> {
  await Promise.race([Promise.all([document.fonts.ready, sceneReady]), wait(1800)]);
  root.classList.add("is-ready");

  const title = document.querySelector("[data-intro='words']");
  if (title) wordsIn(title, { delay: 0.35, duration: 1.3, stagger: 0.08 });
  gsap.fromTo(
    "[data-intro]:not([data-intro='words'])",
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 1.1, ease: EASE_OUT, stagger: 0.1, delay: 0.75 },
  );

  const logoIn = (): void => {
    gsap.to(input.intro, { opacity: 1, duration: 1.4, ease: "power2.out" });
    gsap.to(input.intro, { cam: 0, ry: 0, scale: 1, duration: 2.6, ease: EASE_OUT });
  };
  if (await sceneReady) logoIn();
}
