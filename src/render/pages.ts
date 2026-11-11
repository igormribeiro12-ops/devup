import { renderHome } from "./home";
import type { RenderedPage } from "./layout";
import { renderNotFound } from "./not-found";
import { renderPrivacy } from "./privacy";

/** Cada arquivo .html da raiz é gerado pela função correspondente aqui. */
export const PAGES = {
  "index.html": renderHome,
  "politica-de-privacidade.html": renderPrivacy,
  "404.html": renderNotFound,
} as const satisfies Record<string, () => RenderedPage>;

export type PageFile = keyof typeof PAGES;

export function isPageFile(file: string): file is PageFile {
  return Object.hasOwn(PAGES, file);
}

export function renderPage(file: string): RenderedPage {
  if (!isPageFile(file)) throw new Error(`Página sem renderizador: ${file}`);
  return PAGES[file]();
}
