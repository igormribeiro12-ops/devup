/**
 * Filtro da seção "Para quem" pelo parâmetro ?para= da URL, sem sair da página.
 *
 * - Clicar numa aba filtra os cartões e grava ?para= na URL com history.pushState.
 * - Abrir um link com ?para=empresas ou ?para=governo já mostra a aba certa.
 * - Voltar e avançar no navegador (popstate) reaplicam o filtro da URL.
 * - Sem JavaScript, as abas são links comuns e todos os cartões aparecem.
 */

export const FILTERS = ["todos", "empresas", "governo"] as const;
export type Filter = (typeof FILTERS)[number];

/** Lê ?para= de uma query string; valor ausente ou desconhecido vira "todos". */
export function readFilter(search: string): Filter {
  const value = new URLSearchParams(search).get("para")?.trim().toLowerCase() ?? "";
  return (FILTERS as readonly string[]).includes(value) ? (value as Filter) : "todos";
}

/** Avisa quem depende da altura da página (animações de rolagem) que ela mudou. */
export const LAYOUT_EVENT = "devup:layout";

export function setupAudience(root: HTMLElement): void {
  const tabs = [...root.querySelectorAll<HTMLAnchorElement>("a[data-filter]")];
  const items = [...root.querySelectorAll<HTMLElement>("[data-para]")];
  const status = root.querySelector<HTMLElement>("[data-filter-status]");
  if (tabs.length === 0 || items.length === 0) return;

  let current: Filter | null = null;

  function apply(filter: Filter, animate: boolean): void {
    if (filter === current) return;
    current = filter;

    for (const tab of tabs) {
      if (tab.dataset["filter"] === filter) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    }

    let shown = 0;
    for (const item of items) {
      const show = filter === "todos" || item.dataset["para"] === filter;
      item.hidden = !show;
      item.classList.remove("is-entering");
      if (!show) continue;
      shown += 1;
      if (animate) {
        void item.offsetWidth; // reinicia a animação de entrada
        item.classList.add("is-entering");
      }
    }

    if (status) {
      const label = tabs.find((t) => t.dataset["filter"] === filter)?.textContent?.trim().toLowerCase() ?? "";
      status.textContent =
        filter === "todos" ? `Mostrando todas as ${shown} soluções.` : `Mostrando ${shown} soluções para ${label}.`;
    }

    window.dispatchEvent(new Event(LAYOUT_EVENT));
  }

  root.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const tab = (e.target as Element | null)?.closest?.("a[data-filter]");
    if (!(tab instanceof HTMLAnchorElement) || !root.contains(tab)) return;
    e.preventDefault();

    const filter = readFilter(tab.search);
    if (filter === current) return;
    const url = new URL(window.location.href);
    url.searchParams.set("para", filter);
    url.hash = "para-quem";
    history.pushState(null, "", url);
    apply(filter, true);
  });

  window.addEventListener("popstate", () => apply(readFilter(window.location.search), true));

  apply(readFilter(window.location.search), false);
}
