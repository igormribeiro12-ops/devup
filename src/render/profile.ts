/**
 * Página de um perfil de cliente ("Para empresas" e "Para entidades públicas"): um mini-site com
 * apresentação, desafios, soluções por categoria, como trabalhamos, dúvidas e contato.
 * O texto fica em content.ts (PROFILE_PAGES e AUDIENCE_SOLUTIONS).
 */
import { SITE } from "../config";
import { AUDIENCE_SOLUTIONS, AUDIENCES, PROFILE_PAGES, type AudienceKey, type AudienceSolution } from "../content";
import { html, type SafeHtml } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { ARROW, sectionHead, two, whatsappFloat } from "./home";
import { externalLink, renderFooter, renderHead, renderHeader, type NavLink, type RenderedPage } from "./layout";
import { solutionArt } from "./solution-art";

const NAV: readonly NavLink[] = [
  { href: "#desafios", label: "Desafios" },
  { href: "#solucoes", label: "Soluções" },
  { href: "#como-trabalhamos", label: "Como trabalhamos" },
  { href: "#duvidas", label: "Dúvidas" },
  { href: "#contato", label: "Contato" },
];

function label(key: AudienceKey): string {
  return AUDIENCES.find((a) => a.key === key)?.label ?? key;
}

function solutionItem(s: AudienceSolution, i: number): SafeHtml {
  return html`
    <li class="fit">
      <article class="fit-card">
        <div class="fit-art" aria-hidden="true">${solutionArt(`pq-${s.icon}`)}</div>
        <div class="fit-body">
          <div class="meta">
            <span class="tag">Categoria ${two(i + 1)}</span>
          </div>
          <h3>${s.title}</h3>
          <p>${s.summary}</p>
          <ul class="features" aria-label="Entregas">${s.deliverables.map((d) => html`<li>${d}</li>`)}</ul>
          <p class="project-links">
            ${externalLink(
              whatsappLink(`Olá! Gostaria de solicitar um diagnóstico de "${s.title}".`),
              html`Solicitar diagnóstico ${ARROW}`,
              "project-link",
            )}
          </p>
        </div>
      </article>
    </li>`;
}

export function renderProfile(key: AudienceKey): RenderedPage {
  const page = PROFILE_PAGES[key];
  const name = label(key);
  const other = AUDIENCES.find((a) => a.key !== key);
  const otherPage = other ? PROFILE_PAGES[other.key] : null;
  const solutions = AUDIENCE_SOLUTIONS.filter((s) => s.audience === key);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE.origin}/` },
      { "@type": "ListItem", position: 2, name, item: `${SITE.origin}${page.path}` },
    ],
  };

  return {
    head: renderHead({ title: page.seoTitle, description: page.seoDescription, path: page.path, jsonLd }),
    body: html`
      ${renderHeader(NAV, { href: "#contato", label: "Fale com a DevUp" })}
      <main id="conteudo">
        <section class="profile-hero" aria-labelledby="perfil-titulo">
          <canvas class="hero-plexus" aria-hidden="true"></canvas>
          <div class="wrap profile-hero-grid">
            <div class="profile-hero-text">
              <nav class="crumbs" aria-label="Você está em">
                <ol>
                  <li><a href="/">Início</a></li>
                  <li><a href="/#para-quem">Para quem</a></li>
                  <li aria-current="page">${name}</li>
                </ol>
              </nav>
              <p class="eyebrow">${page.eyebrow}</p>
              <h1 id="perfil-titulo" class="profile-title">${page.title}</h1>
              <p class="lede">${page.lede}</p>
              <p class="profile-actions">
                ${externalLink(whatsappLink(page.quote), html`Solicitar diagnóstico ${ARROW}`, "btn btn-primary btn-lg")}
                <a class="btn btn-ghost btn-lg" href="#solucoes">Ver soluções</a>
              </p>
            </div>
            <div class="profile-art profile-art--hero" aria-hidden="true">${solutionArt(`pq-${page.art}`)}</div>
          </div>
        </section>

        <section class="section" id="desafios" data-section="desafios" aria-labelledby="desafios-titulo">
          <div class="wrap">
            ${sectionHead({ index: "01", label: "Desafios", id: "desafios-titulo", title: page.challengesTitle })}
            <ol class="challenges">
              ${page.challenges.map(
                (c, i) => html`
              <li class="challenge">
                <span class="challenge-n" aria-hidden="true">${two(i + 1)}</span>
                <h3>${c.title}</h3>
                <p>${c.text}</p>
              </li>`,
              )}
            </ol>
          </div>
        </section>

        <section class="section" id="solucoes" data-section="solucoes" aria-labelledby="solucoes-titulo">
          <div class="wrap">
            ${sectionHead({
              index: "02",
              label: "Soluções",
              id: "solucoes-titulo",
              title: "Soluções por categoria.",
              text: "Cada categoria reúne o que implantamos na prática. O diagnóstico mostra por onde começar.",
            })}
            <ul class="fit-list">${solutions.map(solutionItem)}</ul>
          </div>
        </section>

        <section class="section process" id="como-trabalhamos" data-section="como-trabalhamos" aria-labelledby="como-trabalhamos-titulo">
          <div class="wrap">
            ${sectionHead({
              index: "03",
              label: "Como trabalhamos",
              id: "como-trabalhamos-titulo",
              title: "Do diagnóstico ao acompanhamento.",
            })}
            <div class="steps-line" aria-hidden="true"><span></span></div>
            <ol class="steps steps--4">
              ${page.steps.map(
                (s, i) => html`
              <li class="step">
                <span class="step-n">Etapa ${two(i + 1)}</span>
                <h3>${s.title}</h3>
                <p>${s.text}</p>
              </li>`,
              )}
            </ol>
          </div>
        </section>

        <section class="section faq-section" id="duvidas" data-section="duvidas" aria-labelledby="duvidas-titulo">
          <div class="wrap faq-grid">
            ${sectionHead({
              index: "04",
              label: "Dúvidas",
              id: "duvidas-titulo",
              title: "Dúvidas frequentes.",
              text: html`Não encontrou sua pergunta? ${externalLink(whatsappLink(page.quote), "Pergunte pelo WhatsApp")}.`,
            })}
            <div class="faq">
              ${page.faq.map((f) => html`<details><summary>${f.question}</summary><p>${f.answer}</p></details>`)}
            </div>
          </div>
        </section>

        <section class="contact" id="contato" data-section="contato" aria-labelledby="contato-titulo">
          <div class="wrap contact-grid">
            <div class="contact-info">
              <p class="label"><span>05</span>Contato</p>
              <h2 id="contato-titulo" class="display">Vamos entender o seu cenário.</h2>
              <p class="contact-lede">Conte o que precisa pelo WhatsApp. Você fala direto com quem vai planejar e implantar a solução.</p>
              <p>${externalLink(whatsappLink(page.quote), html`Solicitar diagnóstico ${ARROW}`, "btn btn-primary btn-lg")}</p>
            </div>
            <div class="contact-side">
              <ul class="channels">
                <li>
                  <span class="channel-k">WhatsApp</span>
                  ${externalLink(whatsappLink(page.quote), html`${SITE.whatsappDisplay} ${ARROW}`, "channel-v")}
                </li>
                ${otherPage && other
                  ? html`<li>
                  <span class="channel-k">Também atendemos</span>
                  <a class="channel-v" href="${otherPage.path}">${other.label} ${ARROW}</a>
                </li>`
                  : null}
                <li>
                  <span class="channel-k">Voltar</span>
                  <a class="channel-v" href="/">Página inicial da DevUp ${ARROW}</a>
                </li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      ${renderFooter(false)}
      ${whatsappFloat()}`,
  };
}

export const renderProfileEmpresas = (): RenderedPage => renderProfile("empresas");
export const renderProfileEntidades = (): RenderedPage => renderProfile("governo");
