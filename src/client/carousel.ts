/**
 * Carrossel automático das Soluções: anda um cartão por vez, sozinho e sem fim.
 *
 * Funcionamento:
 * - O trilho desliza até o próximo cartão; o cartão que saiu pela esquerda vai para o fim da fila
 *   e a rolagem volta a posição na mesma hora, então o loop não dá "pulo" de volta ao início.
 * - Pausa com o mouse em cima (para dar tempo de ler), fora da tela e com a aba escondida.
 * - Com prefers-reduced-motion (ou sem JS) não anda: fica a rolagem lateral nativa.
 */

const INTERVAL_MS = 3200;
const SLIDE_MS = 1100;

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function setupCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-carousel-track]");
  if (!track) return;
  const el: HTMLElement = track;
  if (el.children.length < 2) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  el.classList.add("is-auto");
  el.removeAttribute("tabindex");
  el.scrollLeft = 0;

  let hovering = false;
  let visible = false;
  let sliding = false;
  let waited = 0;
  let last = 0;
  let frame = 0;

  const first = (): HTMLElement | null => el.firstElementChild as HTMLElement | null;
  /** Distância do início de um cartão ao do seguinte (largura + espaço entre eles). */
  function step(): number {
    const a = first();
    const b = a?.nextElementSibling as HTMLElement | null;
    return a && b ? b.offsetLeft - a.offsetLeft : 0;
  }
  function markActive(): void {
    [...el.children].forEach((c, i) => c.classList.toggle("is-active", i === 0));
  }

  function slide(): void {
    const distance = step();
    if (distance <= 0) return;
    sliding = true;
    const start = performance.now();
    const move = (now: number): void => {
      const t = Math.min(1, (now - start) / SLIDE_MS);
      el.scrollLeft = distance * ease(t);
      if (t < 1) {
        requestAnimationFrame(move);
        return;
      }
      // O primeiro cartão vai para o fim e a rolagem volta ao zero: visualmente nada muda.
      const head = first();
      if (head) el.append(head);
      el.scrollLeft = 0;
      markActive();
      sliding = false;
    };
    requestAnimationFrame(move);
  }

  function tick(now: number): void {
    frame = requestAnimationFrame(tick);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (sliding || hovering || document.hidden) return;
    waited += dt;
    if (waited >= INTERVAL_MS) {
      waited = 0;
      slide();
    }
  }

  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") hovering = true;
  });
  root.addEventListener("pointerleave", () => {
    hovering = false;
  });
  new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      } else if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    { threshold: 0.25 },
  ).observe(root);

  markActive();
}
