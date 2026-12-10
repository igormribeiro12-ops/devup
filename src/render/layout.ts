import { SITE } from "../config";
import { html, jsonForScript, safeUrl, type HtmlValue, type SafeHtml } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";

export interface PageMeta {
  title: string;
  description: string;
  /** Caminho canônico, ex.: "/" ou "/politica-de-privacidade". */
  path: string;
  noindex?: boolean;
  jsonLd?: unknown;
}

export interface RenderedPage {
  head: SafeHtml;
  body: SafeHtml;
}

const OG_IMAGE = `${SITE.origin}/img/projetos/site-devup.webp`;

export function renderHead(meta: PageMeta): SafeHtml {
  const canonical = `${SITE.origin}${meta.path}`;
  return html`
    <title>${meta.title}</title>
    <meta name="description" content="${meta.description}">
    <meta name="theme-color" content="#050608">
    <meta name="color-scheme" content="dark">
    <meta name="robots" content="${meta.noindex ? "noindex" : "index, follow"}">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <link rel="icon" href="/img/logo-d.svg" type="image/svg+xml">
    <link rel="alternate" type="text/markdown" href="/llms.txt" title="Resumo do site em Markdown">
    <noscript><link rel="stylesheet" href="/noscript.css"></noscript>
    ${meta.noindex
      ? null
      : html`
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="pt_BR">
    <meta property="og:site_name" content="${SITE.name}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${meta.title}">
    <meta property="og:description" content="${meta.description}">
    <meta property="og:image" content="${OG_IMAGE}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="800">
    <meta property="og:image:alt" content="Site da DevUp">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${meta.title}">
    <meta name="twitter:description" content="${meta.description}">`}
    ${meta.jsonLd ? html`<script type="application/ld+json">${jsonForScript(meta.jsonLd)}</script>` : null}
  `;
}

/** Link externo: sempre nova aba, sem `opener` e sem `referrer`, com aviso para leitores de tela. */
export function externalLink(href: string, label: HtmlValue, className?: string): SafeHtml {
  return html`<a${className ? html` class="${className}"` : null} href="${safeUrl(href)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (abre em nova aba)</span></a>`;
}

function brand(): SafeHtml {
  return html`
    <a class="brand" href="/" aria-label="${SITE.name}, página inicial">
      <img src="/img/logo-d.svg" alt="DevUp" width="32" height="32">
      <span class="brand-name" aria-hidden="true">Dev<span>Up</span></span>
    </a>`;
}

export interface NavLink {
  href: string;
  label: string;
}

/** Chave usada para marcar o link da seção visível (ex.: "#sobre" vira "sobre"). */
function navKey(href: string): string | null {
  return href.startsWith("#") ? href.slice(1) : null;
}

export function renderHeader(nav: readonly NavLink[], cta: NavLink): SafeHtml {
  const hasNav = nav.length > 0;
  return html`
    <a class="skip" href="#conteudo">Pular para o conteúdo</a>
    <header class="site-header" id="topo">
      <div class="wrap header-inner">
        ${brand()}
        ${hasNav
          ? html`
        <nav class="site-nav" id="menu" aria-label="Principal">
          <ul>
            ${nav.map((l) => {
              const key = navKey(l.href);
              return html`<li><a href="${safeUrl(l.href)}"${key ? html` data-nav="${key}"` : null}><span>${l.label}</span></a></li>`;
            })}
          </ul>
          <div class="menu-extra">
            <a class="btn btn-primary btn-lg" href="${safeUrl(cta.href)}">${cta.label}</a>
            <p>${externalLink(whatsappLink(), `WhatsApp ${SITE.whatsappDisplay}`)}</p>
            <p>${externalLink(SITE.instagram, "Instagram")}</p>
          </div>
        </nav>`
          : null}
        <a class="btn ${hasNav ? "btn-primary" : "btn-ghost"} header-cta" href="${safeUrl(cta.href)}">${cta.label}</a>
        ${hasNav
          ? html`
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu" hidden>
          <span class="sr-only">Menu</span><span class="menu-bars" aria-hidden="true"></span>
        </button>`
          : null}
      </div>
    </header>`;
}

export function renderFooter(full = true): SafeHtml {
  const bottom = html`
    <div class="wrap footer-bottom">
      <p>© ${SITE.year} ${SITE.name}. Todos os direitos reservados. <span class="cnpj">CNPJ ${SITE.cnpj}</span></p>
      <p class="footer-links">
        <a href="/sobre">Sobre a DevUp</a>
        <a href="/contato">Contato</a>
        <a href="/politica-de-privacidade">Política de privacidade</a>
        <a href="/termos-de-uso">Termos de uso</a>
        ${externalLink(SITE.staffPanel, "Painel dos funcionários")}
        <a href="${full ? "#conteudo" : "/"}">${full ? "Voltar ao topo ↑" : "Página inicial"}</a>
      </p>
    </div>`;

  if (!full) return html`<footer class="site-footer site-footer--compact">${bottom}</footer>`;

  return html`
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div class="footer-brand">
          ${brand()}
          <p class="footer-claim">Tecnologia que move negócios.</p>
          <p class="footer-tagline">Sistemas, inteligência artificial, automação e desenvolvimento web para empresas e entidades públicas.</p>
        </div>
        <nav aria-label="Rodapé">
          <h2 class="footer-h">Navegação</h2>
          <ul>
            <li><a href="#inicio">Início</a></li>
            <li><a href="#sobre">Sobre</a></li>
            <li><a href="#solucoes">Soluções</a></li>
            <li><a href="#projetos">Projetos</a></li>
            <li><a href="#duvidas">Dúvidas</a></li>
            <li><a href="#contato">Contato</a></li>
          </ul>
        </nav>
        <div>
          <h2 class="footer-h">Contato</h2>
          <ul>
            <li>${externalLink(whatsappLink(), `WhatsApp ${SITE.whatsappDisplay}`)}</li>
            <li>${externalLink(SITE.instagram, "Instagram")}</li>
          </ul>
        </div>
      </div>
      <p class="footer-mark" aria-hidden="true">Dev<span>Up</span></p>
      ${bottom}
    </footer>`;
}
