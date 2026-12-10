import { SITE } from "../config";
import {
  ABOUT,
  AUDIENCE_SOLUTIONS,
  AUDIENCES,
  CONTACT,
  FAQ,
  HERO,
  IMPACT,
  NEXT_STEPS,
  PILLARS,
  PROJECTS,
  SERVICES,
  STEPS,
  STORY,
  TECHNOLOGIES,
  type AudienceSolution,
  type Project,
} from "../content";
import { html, type SafeHtml } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { TECH_LOGOS } from "./tech-logos";
import { solutionArt } from "./solution-art";
import { externalLink, renderFooter, renderHead, renderHeader, type NavLink, type RenderedPage } from "./layout";

const NAV: readonly NavLink[] = [
  { href: "#inicio", label: "Início" },
  { href: "#sobre", label: "Sobre" },
  { href: "#solucoes", label: "Soluções" },
  { href: "#projetos", label: "Projetos" },
  { href: "#contato", label: "Contato" },
];

const ARROW = html`<svg class="arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * Quebra o texto em palavras para a revelação por máscara.
 * Os espaços continuam no texto: leitores de tela e buscadores leem a frase inteira.
 */
function words(text: string): SafeHtml {
  return html`${text.split(" ").map((w, i) => html`${i > 0 ? " " : null}<span class="w"><span class="wi">${w}</span></span>`)}`;
}

function two(n: number): string {
  return String(n).padStart(2, "0");
}

function sectionHead(o: { index: string; label: string; id: string; title: string; text?: SafeHtml | string }): SafeHtml {
  return html`
    <div class="section-head">
      <p class="label" data-reveal><span>${o.index}</span>${o.label}</p>
      <h2 id="${o.id}" class="display" data-reveal="words">${words(o.title)}</h2>
      ${o.text ? html`<p class="section-text" data-reveal>${o.text}</p>` : null}
    </div>`;
}

function loader(): SafeHtml {
  return html`
    <div class="loader" aria-hidden="true">
      <div class="loader-inner">
        <img src="/img/logo-d.svg" alt="" width="56" height="56">
        <span class="loader-bar"><span></span></span>
      </div>
    </div>`;
}

function stage(): SafeHtml {
  return html`
    <div class="stage" aria-hidden="true">
      <canvas id="logo-3d" class="stage-canvas"></canvas>
    </div>`;
}

function hero(): SafeHtml {
  return html`
    <section class="hero" id="inicio" data-section="inicio" aria-labelledby="hero-titulo">
      <canvas class="hero-plexus" aria-hidden="true"></canvas>
      <div class="hero-mark" aria-hidden="true"><img src="/img/logo-d.svg" alt="" width="240" height="240"></div>
      <div class="wrap hero-inner">
        <p class="eyebrow" data-intro>Desenvolvimento · Inteligência artificial · Automação</p>
        <h1 id="hero-titulo" class="hero-title" data-intro="words">${words(HERO.title)}</h1>
        <div class="hero-foot">
          <p class="lede" data-intro>${HERO.lede}</p>
          <div class="hero-actions" data-intro>
            <a class="btn btn-primary btn-lg" href="#solucoes">${HERO.primary} ${ARROW}</a>
            <a class="btn btn-ghost btn-lg" href="#contato">${HERO.secondary}</a>
          </div>
        </div>
      </div>
      <a class="scroll-cue" href="#historia"><span class="scroll-cue-in"><span class="scroll-cue-line" aria-hidden="true"></span>Role para explorar</span></a>
    </section>`;
}

function story(): SafeHtml {
  return html`
    <section class="story" id="historia" data-section="inicio" aria-label="Nossa visão">
      <div class="story-stage">
        <div class="wrap story-inner">
          <h2 class="story-line story-a" data-story="a">${words(STORY.first)}</h2>
          <p class="story-line story-b" data-story="b">
            ${STORY.second.map((s, i) => html`${i > 0 ? " " : null}<span class="w"><span class="wi">${s}</span></span>`)}
          </p>
        </div>
        <div class="story-meter" aria-hidden="true"><span></span></div>
      </div>
    </section>`;
}

/** Sobre: nossa história. */
function about(): SafeHtml {
  return html`
    <section class="section about" id="sobre" data-section="sobre" aria-labelledby="sobre-titulo">
      <div class="wrap">
        ${sectionHead({ index: "01", label: "Sobre a DevUp", id: "sobre-titulo", title: ABOUT.title })}
        <div class="about-story">
          <h3 class="about-kicker" data-reveal>Nossa história</h3>
          ${ABOUT.story.map((t) => html`<p data-reveal>${t}</p>`)}
          <a class="btn btn-primary btn-lg about-cta" href="#contato" data-reveal>${HERO.secondary} ${ARROW}</a>
        </div>
      </div>
    </section>`;
}

/** Marcas que não estão no Simple Icons, desenhadas aqui em formas simples. */
const OWN_MARKS: Readonly<Record<string, SafeHtml>> = {
  /** Os quatro quadrados da Microsoft. */
  Microsoft: html`<path d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z"/>`,
  /** Selo quadrado com "Z". */
  Zabbix: html`<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7.5 7.5h9l-9 9h9" fill="none" stroke="#050608" stroke-width="2" stroke-linecap="square"/>`,
  /** O retângulo da HPE. */
  HPE: html`<rect x="1.5" y="6.5" width="21" height="11" fill="none" stroke="currentColor" stroke-width="2.4"/>`,
};

function techItem(name: string): SafeHtml {
  const d = TECH_LOGOS[name];
  const mark = d ? html`<path d="${d}"/>` : (OWN_MARKS[name] ?? null);
  return html`<li>${mark ? html`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${mark}</svg>` : null}<span>${name}</span></li>`;
}

function services(): SafeHtml {
  return html`
    <section class="section solutions" id="solucoes" data-section="solucoes" aria-labelledby="solucoes-titulo">
      <span class="anchor" id="servicos"></span>
      <div class="wrap">
        ${sectionHead({
          index: "02",
          label: "Soluções",
          id: "solucoes-titulo",
          title: "Tecnologia para cada desafio.",
          text: "Cada empresa tem processos e objetivos diferentes. Começamos entendendo o negócio e só depois escolhemos a tecnologia, nunca o contrário.",
        })}
        <div class="carousel" data-carousel>
          <ol class="solution-list carousel-track" tabindex="0" aria-label="Soluções da DevUp" data-carousel-track data-lenis-prevent-horizontal>
            ${SERVICES.map(
              (s, i) => html`
            <li class="solution" id="${s.id}" data-reveal>
              <div class="solution-card">
                <div class="solution-art" aria-hidden="true">
                  ${solutionArt(s.id)}
                  <span class="solution-n">${two(i + 1)}</span>
                </div>
                <div class="solution-main">
                  <h3>${s.title}</h3>
                  <p>${s.summary}</p>
                  <ul class="chips" aria-label="Inclui">${s.includes.map((item) => html`<li>${item}</li>`)}</ul>
                </div>
              </div>
            </li>`,
            )}
          </ol>
        </div>
        <div class="tech" data-reveal>
          <p class="tech-label" id="tecnologias">Tecnologias e marcas com que trabalhamos</p>
          <div class="tech-marquee">
            <ul class="tech-list" aria-labelledby="tecnologias">${TECHNOLOGIES.map(techItem)}</ul>
            <ul class="tech-list" aria-hidden="true">${TECHNOLOGIES.map(techItem)}</ul>
          </div>
        </div>
      </div>
    </section>`;
}

/** Desenhos em linha dos painéis da seção "Para quem" (viewBox 64x64, cor do texto). */
const AUDIENCE_ICONS: Readonly<Record<AudienceSolution["icon"], SafeHtml>> = {
  infra: html`<rect x="14" y="10" width="36" height="12" rx="2"/><rect x="14" y="26" width="36" height="12" rx="2"/><rect x="14" y="42" width="36" height="12" rx="2"/><path d="M20 16h10M20 32h10M20 48h10"/><circle cx="43" cy="16" r="1.6" fill="currentColor" stroke="none"/><circle cx="43" cy="32" r="1.6" fill="currentColor" stroke="none"/><circle cx="43" cy="48" r="1.6" fill="currentColor" stroke="none"/>`,
  seguranca: html`<path d="M32 8 50 15v14c0 12-8 21-18 26-10-5-18-14-18-26V15Z"/><path d="m24 32 6 6 11-12"/>`,
  governanca: html`<rect x="16" y="12" width="32" height="44" rx="3"/><path d="M26 12V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/><path d="m22 27 3 3 5-6M34 27h9M22 40l3 3 5-6M34 40h9"/>`,
  contratacao: html`<path d="M18 8h20l10 10v38H18Z"/><path d="M38 8v10h10"/><path d="M24 28h18M24 35h18M24 42h11"/>`,
  fiscalizacao: html`<path d="M10 54h44"/><path d="M16 54V38h7v16M28.5 54V30h7v24M41 54V22h7v32"/><path d="m14 26 10-8 9 6 17-12"/><path d="M44 12h6v6"/>`,
  sistemas: html`<rect x="8" y="10" width="48" height="34" rx="3"/><path d="M8 18h48M24 54h16M32 44v10M16 27h14M16 34h20"/><circle cx="13" cy="14" r="1.2" fill="currentColor" stroke="none"/><circle cx="17.5" cy="14" r="1.2" fill="currentColor" stroke="none"/><rect x="40" y="25" width="10" height="12" rx="1.5"/>`,
};

function audienceLabel(key: AudienceSolution["audience"]): string {
  return AUDIENCES.find((a) => a.key === key)?.label ?? key;
}

function audienceItem(s: AudienceSolution, i: number): SafeHtml {
  return html`
    <li class="fit" data-para="${s.audience}">
      <article class="fit-card">
        <div class="fit-art" aria-hidden="true">
          <span class="fit-icon"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${AUDIENCE_ICONS[s.icon]}</svg></span>
        </div>
        <div class="fit-body">
          <div class="meta">
            <span class="tag">${audienceLabel(s.audience)}</span>
            <span class="num" aria-hidden="true">${two(i + 1)}</span>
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

/**
 * "Para quem": abas que filtram as soluções por perfil na própria página.
 * Os links levam ?para= na URL, então funcionam sem JavaScript e podem ser compartilhados;
 * com JavaScript (client/audience.ts) o filtro acontece sem recarregar a página.
 */
function audience(): SafeHtml {
  const tabs = [{ key: "todos", label: "Todos" }, ...AUDIENCES];
  return html`
    <section class="section audience" id="para-quem" aria-labelledby="para-quem-titulo" data-audience>
      <div class="wrap">
        ${sectionHead({
          index: "03",
          label: "Para quem",
          id: "para-quem-titulo",
          title: "Cada organização tem regras e riscos próprios.",
          text: "Escolha o seu perfil e veja os serviços e soluções que implantamos na prática.",
        })}
        <div class="filter-bar" data-reveal>
          <nav class="filter" aria-label="Filtrar soluções por perfil">
            ${tabs.map(
              (t) =>
                html`<a href="?para=${t.key}#para-quem" data-filter="${t.key}"${t.key === "todos" ? html` aria-current="true"` : null}>${t.label}</a>`,
            )}
          </nav>
          <p class="filter-status" role="status" data-filter-status>Mostrando todas as ${AUDIENCE_SOLUTIONS.length} soluções.</p>
        </div>
        <ul class="fit-list">${AUDIENCE_SOLUTIONS.map(audienceItem)}</ul>
      </div>
    </section>`;
}

function projectItem(p: Project, i: number): SafeHtml {
  const own = p.kind === "proprio";
  const links: SafeHtml[] = [];
  if (p.url) links.push(externalLink(p.url, html`Ver projeto ${ARROW}`, "project-link"));
  if (!own) {
    links.push(
      externalLink(
        whatsappLink(`Olá! Vi o projeto "${p.name}" no site da DevUp e gostaria de algo parecido.`),
        html`Quero algo parecido ${ARROW}`,
        "project-link",
      ),
    );
  }
  return html`
    <article class="project project--${i + 1}${p.featured ? " is-featured" : ""}">
      <figure class="project-media" data-reveal="mask">
        <div class="media-zoom"><img src="${p.image.src}" width="1200" height="800" loading="lazy" decoding="async" alt="${p.image.alt}" data-parallax></div>
      </figure>
      <div class="project-body" data-reveal>
        <div class="meta">
          <span class="tag${own ? " tag--real" : ""}">${own ? "Projeto próprio" : "Conceito"}</span>
          <span class="kind">${p.category}</span>
          <span class="num" aria-hidden="true">${two(i + 1)}</span>
        </div>
        <h3>${p.name}</h3>
        <p>${p.summary}</p>
        ${p.features ? html`<ul class="features">${p.features.map((f) => html`<li>${f}</li>`)}</ul>` : null}
        ${links.length > 0 ? html`<p class="project-links">${links}</p>` : null}
      </div>
    </article>`;
}

function projects(): SafeHtml {
  return html`
    <section class="section projects" id="projetos" data-section="projetos" aria-labelledby="projetos-titulo">
      <div class="wrap">
        ${sectionHead({
          index: "04",
          label: "Projetos",
          id: "projetos-titulo",
          title: "Tecnologia aplicada na prática.",
          text: "Projetos próprios e alguns conceitos que mostram, na prática, o tipo de solução que construímos.",
        })}
        <div class="gallery">${PROJECTS.map(projectItem)}</div>
        <p class="note" data-reveal>
          Projetos marcados como “conceito” são demonstrações criadas pela DevUp e não representam clientes.
          Novos trabalhos serão adicionados conforme forem publicados.
        </p>
      </div>
    </section>`;
}

function process(): SafeHtml {
  return html`
    <section class="section process" id="processo" aria-labelledby="processo-titulo">
      <div class="wrap">
        ${sectionHead({
          index: "05",
          label: "Como trabalhamos",
          id: "processo-titulo",
          title: "Do primeiro contato à evolução.",
          text: "Etapas definidas e você acompanhando cada avanço do projeto.",
        })}
        <div class="steps-line" aria-hidden="true"><span></span></div>
        <ol class="steps">
          ${STEPS.map(
            (s, i) => html`
          <li class="step" data-reveal>
            <span class="step-n">Etapa ${two(i + 1)}</span>
            <h3>${s.title}</h3>
            <p>${s.text}</p>
          </li>`,
          )}
        </ol>
      </div>
    </section>`;
}

function pillars(): SafeHtml {
  return html`
    <section class="section pillars" id="diferenciais" aria-labelledby="diferenciais-titulo">
      <div class="wrap">
        ${sectionHead({ index: "06", label: "Diferenciais", id: "diferenciais-titulo", title: "Desenvolvemos com propósito." })}
        <ol class="pillar-list">
          ${PILLARS.map(
            (p, i) => html`
          <li class="pillar" data-reveal>
            <span class="pillar-n" aria-hidden="true">${two(i + 1)}</span>
            <h3 class="pillar-word">${p.title}</h3>
            <p>${p.text}</p>
          </li>`,
          )}
        </ol>
      </div>
    </section>`;
}

function faq(): SafeHtml {
  const ask = externalLink(whatsappLink("Olá! Tenho uma dúvida sobre os serviços da DevUp."), "Pergunte pelo WhatsApp");
  return html`
    <section class="section faq-section" id="duvidas" aria-labelledby="duvidas-titulo">
      <div class="wrap faq-grid">
        ${sectionHead({ index: "07", label: "Dúvidas", id: "duvidas-titulo", title: "Dúvidas frequentes.", text: html`Não encontrou sua pergunta? ${ask}.` })}
        <div class="faq">
          ${FAQ.map((f) => html`<details data-reveal><summary>${f.question}</summary><p>${f.answer}</p></details>`)}
        </div>
      </div>
    </section>`;
}

function impact(): SafeHtml {
  return html`
    <section class="impact" id="impacto" aria-labelledby="impacto-titulo">
      <div class="impact-stage">
        <div class="wrap impact-inner">
          <h2 id="impacto-titulo" class="impact-title">
            ${IMPACT.lines.map((l, i) => html`${i > 0 ? " " : null}<span class="line line-${i + 1}"><span class="li">${l}</span></span>`)}
          </h2>
          <a class="btn btn-primary btn-lg impact-cta" href="#contato">Começar uma conversa ${ARROW}</a>
        </div>
      </div>
    </section>`;
}

/** Botão fixo do WhatsApp no canto da tela. */
function whatsappFloat(): SafeHtml {
  return externalLink(
    whatsappLink(),
    html`<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.4 14.4 0 0 0 5.5 4.9c2 .9 2.8.9 3.8.8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"/></svg><span class="sr-only">Conversar no WhatsApp</span>`,
    "wa-float",
  );
}

function contact(): SafeHtml {
  return html`
    <section class="contact" id="contato" data-section="contato" aria-labelledby="contato-titulo">
      <div class="wrap contact-grid">
        <div class="contact-info">
          <p class="label" data-reveal><span>08</span>Contato</p>
          <h2 id="contato-titulo" class="display" data-reveal="words">${words(CONTACT.title)}</h2>
          <p class="contact-lede" data-reveal>${CONTACT.text}</p>
          <p data-reveal>${externalLink(whatsappLink(), html`Conversar no WhatsApp ${ARROW}`, "btn btn-primary btn-lg")}</p>
        </div>

        <div class="contact-side">
          <ul class="channels" data-reveal>
            <li>
              <span class="channel-k">WhatsApp</span>
              ${externalLink(whatsappLink(), html`${SITE.whatsappDisplay} ${ARROW}`, "channel-v")}
            </li>
            <li>
              <span class="channel-k">Instagram</span>
              ${externalLink(SITE.instagram, html`@devupsolutions_ ${ARROW}`, "channel-v")}
            </li>
          </ul>

          <ol class="next-steps" data-reveal>
            ${NEXT_STEPS.map((s, i) => html`<li><span class="next-n">${two(i + 1)}</span><span><strong>${s.title}</strong> ${s.text}</span></li>`)}
          </ol>
        </div>
      </div>
    </section>`;
}

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Organization", "ProfessionalService"],
      "@id": `${SITE.origin}/#empresa`,
      name: SITE.name,
      url: `${SITE.origin}/`,
      logo: `${SITE.origin}/img/logo-d.svg`,
      image: `${SITE.origin}/img/projetos/site-devup.webp`,
      slogan: SITE.slogan,
      description: SITE.description,
      telephone: SITE.phoneSchema,
      taxID: SITE.cnpj,
      areaServed: { "@type": "Country", name: "Brasil" },
      knowsAbout: SERVICES.map((s) => s.title),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: SITE.phoneSchema,
        url: whatsappLink(),
        availableLanguage: "pt-BR",
        areaServed: "BR",
      },
      sameAs: [SITE.instagram],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE.origin}/#duvidas`,
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE.origin}/#site`,
      url: `${SITE.origin}/`,
      name: SITE.name,
      inLanguage: "pt-BR",
      publisher: { "@id": `${SITE.origin}/#empresa` },
    },
  ],
};

export function renderHome(): RenderedPage {
  return {
    head: renderHead({
      title: "DevUp | Criação de sites e sistemas em Canaã dos Carajás e Parauapebas",
      description:
        "Sistemas web sob medida, inteligência artificial, automação, cibersegurança e criação de sites para empresas em Canaã dos Carajás e Parauapebas. Fale direto com quem desenvolve pelo WhatsApp.",
      path: "/",
      jsonLd: JSON_LD,
    }),
    body: html`
      ${loader()}
      ${renderHeader(NAV, { href: "#contato", label: "Fale com a DevUp" })}
      ${stage()}
      <main id="conteudo">
        ${hero()}${story()}${about()}${services()}${audience()}${projects()}${process()}${pillars()}${faq()}${impact()}${contact()}
      </main>
      ${renderFooter()}
      ${whatsappFloat()}`,
  };
}
