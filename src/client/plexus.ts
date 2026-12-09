/**
 * Fundo da abertura: partículas ligadas por linhas (efeito "constelação"), em Canvas 2D.
 *
 * - O canvas tem pointer-events: none; o ponteiro é lido na janela e convertido para
 *   coordenadas do canvas a cada quadro (assim continua certo enquanto a página rola).
 * - Só anima com a abertura na tela e a aba visível. Com prefers-reduced-motion,
 *   desenha um único quadro parado.
 * - Nítido em telas Retina (devicePixelRatio, limitado a 2) e redimensionado junto com a seção.
 */

const LINK_DISTANCE = 140; // px: partículas mais próximas que isso se ligam
const POINTER_RADIUS = 160; // px: alcance do ponteiro
const REPEL_RADIUS = 48; // px: perto demais do ponteiro, a partícula se afasta
const LINE_WIDTH = 0.7;
const LINE_RGB = "150, 190, 240";
const LINE_ALPHA = 0.32; // intensidade máxima das ligações entre partículas
const POINTER_RGB = "0, 174, 255";
const POINTER_ALPHA = 0.55; // intensidade máxima das ligações com o ponteiro
const DOT_WHITE = "rgba(255, 255, 255, 0.45)";
const DOT_CYAN = "rgba(0, 174, 255, 0.65)";
const SPEED_MIN = 8; // px/s
const SPEED_MAX = 22; // px/s
const MAX_DPR = 2;
/** Em celulares e aparelhos modestos, 30 quadros por segundo bastam e poupam bateria. */
const LITE = matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency || 8) <= 4;
const FRAME_MS = LITE ? 1000 / 30 : 0;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Velocidade de cruzeiro: depois de mexida pelo ponteiro, a partícula volta a ela. */
  bx: number;
  by: number;
  r: number;
  color: string;
}

export interface Plexus {
  dispose(): void;
}

function particleCount(width: number): number {
  return width < 768 ? 35 : 80;
}

function createParticle(w: number, h: number, i: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = SPEED_MIN + Math.random() * (SPEED_MAX - SPEED_MIN);
  const bx = Math.cos(angle) * speed;
  const by = Math.sin(angle) * speed;
  return {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: bx,
    vy: by,
    bx,
    by,
    r: 1 + Math.random() * 1.2,
    color: i % 2 === 0 ? DOT_WHITE : DOT_CYAN,
  };
}

export function setupPlexus(canvas: HTMLCanvasElement): Plexus | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const c: CanvasRenderingContext2D = ctx;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 0;
  let height = 0;
  let particles: Particle[] = [];
  let frame = 0;
  let last = 0;
  let visible = true;
  // Posição do ponteiro na janela (clientX/Y); null quando fora da janela ou sem mouse.
  let pointer: { x: number; y: number } | null = null;

  function resize(): void {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === width && h === height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Mantém as partículas onde estavam (proporcionalmente) e ajusta a quantidade.
    const sx = width ? w / width : 1;
    const sy = height ? h / height : 1;
    for (const p of particles) {
      p.x *= sx;
      p.y *= sy;
    }
    const target = particleCount(w);
    while (particles.length < target) particles.push(createParticle(w, h, particles.length));
    particles.length = target;

    width = w;
    height = h;
    if (reduced) draw(null);
  }

  function step(dt: number, mx: number | null, my: number | null): void {
    for (const p of particles) {
      if (mx !== null && my !== null) {
        const dx = mx - p.x;
        const dy = my - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.01 && d < POINTER_RADIUS) {
          // Atração suave que vira repulsão bem perto do ponteiro.
          const pull = d < REPEL_RADIUS ? -(1 - d / REPEL_RADIUS) * 260 : (1 - d / POINTER_RADIUS) * 60;
          p.vx += (dx / d) * pull * dt;
          p.vy += (dy / d) * pull * dt;
        }
      }
      // Volta aos poucos para a velocidade de cruzeiro.
      const ease = Math.min(1, dt * 1.4);
      p.vx += (p.bx - p.vx) * ease;
      p.vy += (p.by - p.vy) * ease;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Rebote nas bordas.
      if (p.x < 0 || p.x > width) {
        p.x = Math.min(width, Math.max(0, p.x));
        p.vx = -p.vx;
        p.bx = Math.sign(p.vx) * Math.abs(p.bx);
      }
      if (p.y < 0 || p.y > height) {
        p.y = Math.min(height, Math.max(0, p.y));
        p.vy = -p.vy;
        p.by = Math.sign(p.vy) * Math.abs(p.by);
      }
    }
  }

  function draw(mx: number | null, my: number | null = null): void {
    c.clearRect(0, 0, width, height);
    c.lineWidth = LINE_WIDTH;

    // Ligações entre partículas: opacidade = 1 - distância / 140.
    const max2 = LINK_DISTANCE * LINK_DISTANCE;
    for (let i = 0; i < particles.length; i++) {
      const a = particles[i]!;
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= max2) continue;
        const alpha = (1 - Math.sqrt(d2) / LINK_DISTANCE) * LINE_ALPHA;
        c.strokeStyle = `rgba(${LINE_RGB}, ${alpha.toFixed(3)})`;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }
    }

    // Ligações com o ponteiro, em azul.
    if (mx !== null && my !== null) {
      for (const p of particles) {
        const d = Math.hypot(mx - p.x, my - p.y);
        if (d >= POINTER_RADIUS) continue;
        const alpha = (1 - d / POINTER_RADIUS) * POINTER_ALPHA;
        c.strokeStyle = `rgba(${POINTER_RGB}, ${alpha.toFixed(3)})`;
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(mx, my);
        c.stroke();
      }
    }

    for (const p of particles) {
      c.fillStyle = p.color;
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fill();
    }
  }

  function loop(time: number): void {
    frame = requestAnimationFrame(loop);
    if (last && time - last < FRAME_MS - 1) return;
    // Limita o passo: ao voltar de outra aba, nada dá um salto.
    const dt = last ? Math.min((time - last) / 1000, 0.05) : 1 / 60;
    last = time;

    let mx: number | null = null;
    let my: number | null = null;
    if (pointer) {
      const rect = canvas.getBoundingClientRect();
      mx = pointer.x - rect.left;
      my = pointer.y - rect.top;
    }
    step(dt, mx, my);
    draw(mx, my);
  }

  function start(): void {
    if (reduced || frame || !visible || document.hidden) return;
    last = 0;
    frame = requestAnimationFrame(loop);
  }

  function stop(): void {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  const onMove = (e: MouseEvent): void => {
    pointer = { x: e.clientX, y: e.clientY };
  };
  const onLeave = (e: MouseEvent): void => {
    if (!e.relatedTarget) pointer = null;
  };
  const onVisibility = (): void => (document.hidden ? stop() : start());

  const resizeObserver = new ResizeObserver(() => resize());
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) start();
    else stop();
  });

  resize();
  resizeObserver.observe(canvas);
  window.addEventListener("resize", resize, { passive: true });
  if (!reduced) {
    viewObserver.observe(canvas);
    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseout", onLeave, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    start();
  }

  return {
    dispose(): void {
      stop();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
