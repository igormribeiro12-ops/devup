import { renderAbout, renderContact } from "./company";
import { renderHome } from "./home";
import type { RenderedPage } from "./layout";
import { renderNotFound } from "./not-found";
import { renderPrivacy } from "./privacy";
import { renderProfileEmpresas, renderProfileEntidades } from "./profile";
import { renderTerms } from "./terms";

/** Cada arquivo .html da raiz é gerado pela função correspondente aqui. */
export const PAGES = {
  "index.html": renderHome,
  "sobre.html": renderAbout,
  "contato.html": renderContact,
  "politica-de-privacidade.html": renderPrivacy,
  "termos-de-uso.html": renderTerms,
  "para-empresas.html": renderProfileEmpresas,
  "para-entidades-publicas.html": renderProfileEntidades,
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
