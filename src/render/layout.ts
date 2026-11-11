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
    <meta name="theme-color" content="#f6f5f1">
    <meta name="robots" content="${meta.noindex ? "noindex" : "index, follow"}">
    <meta name="referrer" content="strict-origin-when-cross-origin">
    <link rel="icon" href="/img/logo.svg" type="image/svg+xml">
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
    <meta name="twitter:card" content="summary_large_image">`}
    ${meta.jsonLd ? html`<script type="application/ld+json">${jsonForScript(meta.jsonLd)}</script>` : null}
  `;
}

/** Link externo: sempre nova aba, sem `opener` e sem `referrer`, com aviso para leitores de tela. */
export function externalLink(href: string, label: HtmlValue, className?: string): SafeHtml {
  return html`<a${className ? html` class="${className}"` : null} href="${safeUrl(href)}" target="_blank" rel="noopener noreferrer">${label}<span class="sr-only"> (abre em nova aba)</span></a>`;
}

function brand(variant: "light" | "dark" = "light"): SafeHtml {
  return html`
    <a class="brand${variant === "dark" ? " brand--dark" : ""}" href="/" aria-label="${SITE.name}, página inicial">
      <img src="/img/logo.svg" alt="" width="30" height="30">
      <span class="brand-name" aria-hidden="true">Dev<span>Up</span></span>
    </a>`;
}

export interface NavLink {
  href: string;
  label: string;
}

export function renderHeader(nav: readonly NavLink[], cta: NavLink): SafeHtml {
  return html`
    <a class="skip" href="#conteudo">Pular para o conteúdo</a>
    <header class="site-header">
      <div class="wrap">
        ${brand()}
        ${nav.length > 0
          ? html`
        <nav class="site-nav" aria-label="Principal">
          <ul>${nav.map((l) => html`<li><a href="${safeUrl(l.href)}">${l.label}</a></li>`)}</ul>
        </nav>`
          : null}
        <a class="btn ${nav.length > 0 ? "btn-primary" : "btn-secondary"} header-cta" href="${safeUrl(cta.href)}">${cta.label}</a>
      </div>
    </header>`;
}

export function renderFooter(full = true): SafeHtml {
  const bottom = html`
    <div class="wrap footer-bottom">
      <p>© ${SITE.year} ${SITE.name}. Todos os direitos reservados.</p>
      <a href="${full ? "#conteudo" : "/"}">${full ? "Voltar ao topo" : "Página inicial"}</a>
    </div>`;

  if (!full) return html`<footer class="site-footer">${bottom}</footer>`;

  return html`
    <footer class="site-footer">
      <div class="wrap footer-grid">
        <div>
          ${brand("dark")}
          <p class="footer-tagline">Sites, sistemas e soluções digitais para empresas.</p>
        </div>
        <nav aria-label="Rodapé">
          <h2 class="footer-h">Navegação</h2>
          <ul>
            <li><a href="#servicos">Serviços</a></li>
            <li><a href="#projetos">Projetos</a></li>
            <li><a href="#duvidas">Dúvidas</a></li>
            <li><a href="/politica-de-privacidade">Política de privacidade</a></li>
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
      ${bottom}
    </footer>`;
}
