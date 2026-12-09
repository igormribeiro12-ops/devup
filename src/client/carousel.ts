/**
 * Carrossel com rolagem nativa (scroll-snap). Sem JS ele continua rolando de lado;
 * aqui entram o cartão ativo, a troca automática, a barra de progresso, os botões e o arrastar.
 *
 * Troca automática:
 * - Acende um cartão por vez e só rola quando o cartão ativo não está inteiro na tela.
 * - Pausa com o mouse em cima, com o foco do teclado dentro, fora da tela e com a aba escondida.
 * - Depois de um clique nas setas, de arrastar ou de rolar, espera um pouco antes de voltar.
 * - O botão de pausa para de vez. Com prefers-reduced-motion ela nem começa.
 * A barra anda junto com o tempo: (cartão ativo + fração do tempo) / total.
 */

const AUTOPLAY_MS = 4800;
const RESUME_MS = 7000;
const PROGRAMMATIC_MS = 900;

export function setupCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-carousel-track]");
  const controls = root.querySelector<HTMLElement>("[data-carousel-controls]");
  const prevBtn = root.querySelector<HTMLButtonElement>("[data-carousel-prev]");
  const nextBtn = root.querySelector<HTMLButtonElement>("[data-carousel-next]");
  if (!track || !controls || !prevBtn || !nextBtn) return;
  const el: HTMLElement = track;
  const toggle = root.querySelector<HTMLButtonElement>("[data-carousel-toggle]");
  const current = root.querySelector<HTMLElement>("[data-carousel-current]");
  const bar = root.querySelector<HTMLElement>("[data-carousel-bar]");

  const cards = [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
  const total = cards.length;
  if (total === 0) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const smooth: ScrollBehavior = reduced ? "auto" : "smooth";

  let active = 0;
  let elapsed = 0;
  let hovering = false;
  let focused = false;
  let visible = false;
  let stopped = reduced;
  let holdUntil = 0;
  let ourScrollUntil = 0;
  let frame = 0;
  let last = 0;

  controls.hidden = false;
  if (toggle && !reduced) toggle.hidden = false;

  const pad = (): number => parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
  const maxScroll = (): number => Math.max(0, el.scrollWidth - el.clientWidth);

  /** O cartão está inteiro na área visível do trilho? */
  function inView(card: HTMLElement): boolean {
    const p = pad();
    return (
      card.offsetLeft - p >= el.scrollLeft - 2 &&
      card.offsetLeft + card.offsetWidth + p <= el.scrollLeft + el.clientWidth + 2
    );
  }

  /** Posição de encaixe do cartão (início do cartão, limitada ao fim do trilho). */
  const snapOf = (c: HTMLElement): number => Math.min(Math.max(0, c.offsetLeft - pad()), maxScroll());

  /** Rola o mínimo: vai ao encaixe mais próximo do atual em que o cartão aparece inteiro. */
  function scrollToCard(card: HTMLElement): void {
    if (inView(card)) return;
    const p = pad();
    const fits = (left: number): boolean =>
      card.offsetLeft - p >= left - 2 && card.offsetLeft + card.offsetWidth + p <= left + el.clientWidth + 2;
    const options = cards.map(snapOf).filter(fits);
    const left = options.length
      ? options.reduce((a, b) => (Math.abs(b - el.scrollLeft) < Math.abs(a - el.scrollLeft) ? b : a))
      : snapOf(card);
    ourScrollUntil = performance.now() + PROGRAMMATIC_MS;
    el.scrollTo({ left, behavior: smooth });
  }

  function render(): void {
    if (current) current.textContent = String(active + 1).padStart(2, "0");
    if (bar) {
      const part = stopped ? 1 : Math.min(1, elapsed / AUTOPLAY_MS);
      bar.style.transform = `scaleX(${(active + part) / total})`;
    }
  }

  function setActive(index: number, scroll = true): void {
    active = (index + total) % total;
    elapsed = 0;
    cards.forEach((c, i) => c.classList.toggle("is-active", i === active));
    const card = cards[active];
    if (scroll && card) scrollToCard(card);
    render();
  }

  const hold = (): void => {
    holdUntil = performance.now() + RESUME_MS;
  };
  const playing = (): boolean =>
    !stopped && visible && !hovering && !focused && !document.hidden && performance.now() >= holdUntil;

  function tick(now: number): void {
    frame = requestAnimationFrame(tick);
    const dt = last ? Math.min(now - last, 100) : 0;
    last = now;
    if (!playing()) return;
    elapsed += dt;
    if (elapsed >= AUTOPLAY_MS) setActive(active + 1);
    else render();
  }
  function startLoop(): void {
    if (frame || stopped) return;
    last = 0;
    frame = requestAnimationFrame(tick);
  }
  function stopLoop(): void {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  // Botões
  prevBtn.addEventListener("click", () => {
    hold();
    setActive(active - 1);
  });
  nextBtn.addEventListener("click", () => {
    hold();
    setActive(active + 1);
  });
  toggle?.addEventListener("click", () => {
    stopped = !stopped;
    toggle.setAttribute("aria-pressed", String(stopped));
    toggle.setAttribute("aria-label", stopped ? "Retomar a troca automática" : "Pausar a troca automática");
    elapsed = 0;
    render();
    if (stopped) stopLoop();
    else if (visible) startLoop();
  });

  // Pausas
  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") hovering = true;
  });
  root.addEventListener("pointerleave", () => {
    hovering = false;
  });
  root.addEventListener("focusin", (e) => {
    // Foco pelo clique do mouse num botão não deve travar a troca para sempre.
    focused = e.target instanceof HTMLElement && e.target.matches(":focus-visible");
  });
  root.addEventListener("focusout", (e) => {
    if (!(e.relatedTarget instanceof Node && root.contains(e.relatedTarget))) focused = false;
  });
  el.addEventListener("touchstart", hold, { passive: true });
  new IntersectionObserver(
    ([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) startLoop();
      else stopLoop();
    },
    { threshold: 0.35 },
  ).observe(root);

  // Rolagem feita pela pessoa: espera e, quando para, ativa o primeiro cartão inteiro na tela.
  let settle = 0;
  el.addEventListener(
    "scroll",
    () => {
      if (performance.now() < ourScrollUntil) return;
      hold();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        const card = cards[active];
        if (card && inView(card)) return;
        const first = cards.findIndex(inView);
        if (first >= 0) setActive(first, false);
      }, 160);
    },
    { passive: true },
  );

  // Arrastar com o mouse (toque e trackpad já rolam sozinhos).
  let startX = 0;
  let startScroll = 0;
  let dragging = false;
  let moved = false;
  el.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startScroll = el.scrollLeft;
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) {
      moved = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-dragging");
    }
    el.scrollLeft = startScroll - dx;
  });
  const end = (e: PointerEvent): void => {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    el.classList.remove("is-dragging");
    // Encaixa no cartão mais próximo ao soltar.
    const dist = (c: HTMLElement): number => Math.abs(snapOf(c) - el.scrollLeft);
    const nearest = cards.reduce((best, c) => (dist(c) < dist(best) ? c : best));
    el.scrollTo({ left: snapOf(nearest), behavior: smooth });
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  // Um arraste não vira clique.
  el.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );

  setActive(0, false);
}
