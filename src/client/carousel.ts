/**
 * Carrossel com rolagem nativa (scroll-snap). Sem JS ele continua rolando de lado;
 * aqui entram os botões, o contador, a barra de progresso e o arrastar com o mouse.
 */

export function setupCarousel(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>("[data-carousel-track]");
  const controls = root.querySelector<HTMLElement>("[data-carousel-controls]");
  const prev = root.querySelector<HTMLButtonElement>("[data-carousel-prev]");
  const next = root.querySelector<HTMLButtonElement>("[data-carousel-next]");
  const current = root.querySelector<HTMLElement>("[data-carousel-current]");
  const bar = root.querySelector<HTMLElement>("[data-carousel-bar]");
  if (!track || !controls || !prev || !next) return;
  const el: HTMLElement = track;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const items = (): HTMLElement[] => [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
  const maxScroll = (): number => Math.max(0, el.scrollWidth - el.clientWidth);

  /** Distância entre o início de um cartão e o do próximo. */
  function step(): number {
    const [a, b] = items();
    if (!a) return el.clientWidth;
    return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth;
  }

  function update(): void {
    const max = maxScroll();
    controls!.hidden = max <= 1;
    const x = el.scrollLeft;
    const total = items().length;
    const index = x >= max - 2 ? total - 1 : Math.min(total - 1, Math.round(x / step()));
    if (current) current.textContent = String(index + 1).padStart(2, "0");
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.max(0.04, x / max) : 1})`;
    prev!.disabled = x <= 2;
    next!.disabled = x >= max - 2;
  }

  let frame = 0;
  const schedule = (): void => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  const go = (dir: 1 | -1): void => el.scrollBy({ left: dir * step(), behavior: reduced ? "auto" : "smooth" });
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  el.addEventListener("scroll", schedule, { passive: true });
  new ResizeObserver(schedule).observe(el);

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
    const target = Math.round(el.scrollLeft / step()) * step();
    el.scrollTo({ left: Math.min(target, maxScroll()), behavior: reduced ? "auto" : "smooth" });
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  // Um arraste não vira clique.
  el.addEventListener("click", (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);

  update();
}
