/**
 * Cabeçalho: fundo com desfoque depois do topo, link da seção visível e menu mobile.
 * Funciona sozinho; a rolagem suave (Lenis) é plugada depois por `setSmoothScroll`.
 */

export interface SmoothScroller {
  scrollTo(target: HTMLElement, offset: number): void;
  stop(): void;
  start(): void;
}

export interface NavApi {
  setSmoothScroll(scroller: SmoothScroller): void;
}

const MOBILE = "(max-width: 899px)";

export function setupNav(): NavApi {
  const header = document.querySelector<HTMLElement>(".site-header");
  let scroller: SmoothScroller | null = null;
  if (!header) return { setSmoothScroll: (s) => void (scroller = s) };

  // Fundo ao rolar.
  let ticking = false;
  const updateScrolled = (): void => {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrolled);
      }
    },
    { passive: true },
  );
  updateScrolled();

  // Seção atual.
  const links = [...header.querySelectorAll<HTMLAnchorElement>("a[data-nav]")];
  const setActive = (key: string | null): void => {
    for (const a of links) {
      const on = a.dataset["nav"] === key;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
  };
  const sections = document.querySelectorAll<HTMLElement>("main > section");
  if (links.length > 0 && sections.length > 0) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive((e.target as HTMLElement).dataset["section"] ?? null);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((s) => io.observe(s));
  }

  // Menu mobile.
  const toggle = header.querySelector<HTMLButtonElement>(".menu-toggle");
  const menu = document.getElementById("menu");
  const isOpen = (): boolean => header.classList.contains("is-open");

  function setMenu(open: boolean, restoreFocus = true): void {
    if (!toggle || !menu || open === isOpen()) return;
    header?.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only")?.replaceChildren(open ? "Fechar menu" : "Menu");
    if (open) {
      scroller?.stop();
      menu.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
    } else {
      scroller?.start();
      if (restoreFocus) toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.hidden = false;
    toggle.addEventListener("click", () => setMenu(!isOpen()));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) setMenu(false);
    });
    // Mantém o foco dentro do menu aberto.
    header.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !isOpen()) return;
      const items = [toggle, ...menu.querySelectorAll<HTMLElement>("a")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    });
    matchMedia(MOBILE).addEventListener("change", (e) => {
      if (!e.matches) setMenu(false, false);
    });
  }

  // Links internos: fecham o menu e, com Lenis ativo, rolam suavemente.
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.("a[href^='#']");
    if (!(link instanceof HTMLAnchorElement)) return;
    const id = decodeURIComponent(link.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    setMenu(false, false);
    if (!scroller) return; // rolagem nativa (scroll-behavior no CSS)

    e.preventDefault();
    // O recuo do cabeçalho vem do scroll-padding-top do CSS, que o Lenis também respeita.
    scroller.scrollTo(target, 0);
    history.pushState(null, "", `#${id}`);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  return {
    setSmoothScroll(s) {
      scroller = s;
    },
  };
}
