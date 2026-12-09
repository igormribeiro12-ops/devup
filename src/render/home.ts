import { SITE } from "../config";
import {
  ABOUT,
  CONTACT,
  FAQ,
  HERO,
  IMPACT,
  NEXT_STEPS,
  PILLARS,
  PROBLEMS,
  PROJECTS,
  SERVICES,
  STEPS,
  STORY,
  TECHNOLOGIES,
  type Project,
} from "../content";
import { html, type SafeHtml } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { TECH_LOGOS } from "./tech-logos";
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

/** Sobre: nossa história de um lado e a marca da DevUp do outro. */
function about(): SafeHtml {
  return html`
    <section class="section about" id="sobre" data-section="sobre" aria-labelledby="sobre-titulo">
      <div class="wrap">
        ${sectionHead({ index: "01", label: "Sobre a DevUp", id: "sobre-titulo", title: ABOUT.title })}
        <div class="about-grid">
          <div class="about-story">
            <h3 class="about-kicker" data-reveal>Nossa história</h3>
            ${ABOUT.story.map((t) => html`<p data-reveal>${t}</p>`)}
            <a class="btn btn-primary btn-lg about-cta" href="#contato" data-reveal>${HERO.secondary} ${ARROW}</a>
          </div>
          <div class="about-brand" aria-hidden="true" data-reveal>
            <img src="/img/logo-d.svg" alt="" width="240" height="240" loading="lazy" decoding="async">
            <p class="about-brand-name">Dev<span>Up</span></p>
            <p class="about-brand-slogan">${SITE.slogan}</p>
          </div>
        </div>
      </div>
    </section>`;
}

/** Ilustrações em linha de cada solução. Só atributos de apresentação: a CSP proíbe style inline. */
const SERVICE_ART: Readonly<Record<string, SafeHtml>> = {
  "servico-sistemas": html`
    <rect x="14" y="20" width="92" height="72" rx="6"/><path d="M14 36h92"/><circle cx="24" cy="28" r="2"/><circle cx="31" cy="28" r="2"/>
    <rect x="24" y="46" width="24" height="36" rx="3" class="accent"/><path d="M58 50h38M58 62h30M58 74h22"/>`,
  "servico-ia": html`
    <circle cx="60" cy="60" r="44" class="faint"/><circle cx="60" cy="60" r="7" class="accent"/>
    <circle cx="28" cy="34" r="4"/><circle cx="92" cy="34" r="4"/><circle cx="24" cy="78" r="4"/><circle cx="96" cy="80" r="4"/><circle cx="60" cy="18" r="4"/>
    <path d="M32 37l22 18M88 37 66 55M28 76l26-12M92 78 66 64M60 22v31"/>`,
  "servico-automacao": html`
    <rect x="10" y="48" width="24" height="24" rx="5"/><rect x="48" y="48" width="24" height="24" rx="5" class="accent"/><rect x="86" y="48" width="24" height="24" rx="5"/>
    <path d="M34 60h14M72 60h14M44 56l4 4-4 4M82 56l4 4-4 4"/><path d="M98 48V30H22v18M26 44l-4 4-4-4" class="faint"/>`,
  "servico-sites": html`
    <rect x="12" y="22" width="96" height="76" rx="8"/><path d="M12 38h96"/><circle cx="22" cy="30" r="2"/><circle cx="29" cy="30" r="2"/>
    <path d="M24 54h44M24 64h30" class="accent"/><rect x="24" y="76" width="22" height="9" rx="4"/><path d="M78 70l14 6-6 2-2 6z"/>`,
  "servico-ciberseguranca": html`
    <path d="M60 14 96 28v28c0 24-15 40-36 50-21-10-36-26-36-50V28z"/><path d="M60 26 86 36v20c0 17-10 29-26 37" class="faint"/>
    <rect x="47" y="56" width="26" height="21" rx="3" class="accent"/><path d="M52 56v-6a8 8 0 0 1 16 0v6"/><path d="M60 64v5"/>`,
  "servico-sob-medida": html`
    <path d="M60 18 98 38 60 58 22 38z" class="accent"/><path d="M22 58l38 20 38-20"/><path d="M22 78l38 20 38-20" class="faint"/>`,
};

/** Zabbix não está no Simple Icons: um selo quadrado com "Z" no lugar. */
const Z_MARK = html`<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7.5 7.5h9l-9 9h9" fill="none" stroke="#050608" stroke-width="2" stroke-linecap="square"/>`;

function techItem(name: string): SafeHtml {
  const d = TECH_LOGOS[name];
  const mark = d ? html`<path d="${d}"/>` : name === "Zabbix" ? Z_MARK : null;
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
              <div class="solution-top">
                <div class="solution-art" aria-hidden="true">
                  <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">${SERVICE_ART[s.id] ?? null}</svg>
                </div>
                <span class="solution-n" aria-hidden="true">${two(i + 1)}</span>
              </div>
              <div class="solution-main">
                <h3>${s.title}</h3>
                <p>${s.summary}</p>
                <ul class="chips" aria-label="Inclui">${s.includes.map((item) => html`<li>${item}</li>`)}</ul>
              </div>
            </li>`,
            )}
          </ol>
          <div class="carousel-controls" data-carousel-controls hidden>
            <p class="carousel-count" aria-hidden="true"><b data-carousel-current>01</b> / ${two(SERVICES.length)}</p>
            <span class="carousel-progress" aria-hidden="true"><span data-carousel-bar></span></span>
            <button class="carousel-btn" type="button" data-carousel-prev aria-label="Solução anterior">
              <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false"><path d="M13 8H3M7 4 3 8l4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button class="carousel-btn" type="button" data-carousel-next aria-label="Próxima solução">
              <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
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

function challenges(): SafeHtml {
  return html`
    <section class="section challenges" id="desafios" data-section="solucoes" aria-labelledby="desafios-titulo">
      <div class="wrap">
        ${sectionHead({
          index: "↳",
          label: "Na prática",
          id: "desafios-titulo",
          title: "Problemas que resolvemos.",
          text: "Alguns cenários comuns e o caminho que seguimos para resolvê-los.",
        })}
        <div class="challenge-list">
          ${PROBLEMS.map(
            (p) => html`
          <article class="challenge" data-reveal>
            <h3>${p.question}</h3>
            <dl>
              <div><dt>Hoje</dt><dd>${p.today}</dd></div>
              <div><dt>O que fazemos</dt><dd>${p.approach}</dd></div>
              <div class="is-result"><dt>Resultado</dt><dd>${p.result}</dd></div>
            </dl>
          </article>`,
          )}
        </div>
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
        <p class="tech">${p.technologies.join(" · ")}</p>
        ${links.length > 0 ? html`<p class="project-links">${links}</p>` : null}
      </div>
    </article>`;
}

function projects(): SafeHtml {
  return html`
    <section class="section projects" id="projetos" data-section="projetos" aria-labelledby="projetos-titulo">
      <div class="wrap">
        ${sectionHead({
          index: "03",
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
          index: "04",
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
        ${sectionHead({ index: "05", label: "Diferenciais", id: "diferenciais-titulo", title: "Desenvolvemos com propósito." })}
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
        ${sectionHead({ index: "06", label: "Dúvidas", id: "duvidas-titulo", title: "Dúvidas frequentes.", text: html`Não encontrou sua pergunta? ${ask}.` })}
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
          <p class="label" data-reveal><span>07</span>Contato</p>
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
      "@type": "ProfessionalService",
      "@id": `${SITE.origin}/#empresa`,
      name: SITE.name,
      url: `${SITE.origin}/`,
      logo: `${SITE.origin}/img/logo-d.svg`,
      image: `${SITE.origin}/img/projetos/site-devup.webp`,
      slogan: SITE.slogan,
      description: SITE.description,
      telephone: SITE.phoneSchema,
      areaServed: { "@type": "Country", name: "Brasil" },
      knowsAbout: SERVICES.map((s) => s.title),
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
      title: "DevUp | Sistemas, IA, automação e sites para empresas",
      description:
        "Sistemas web sob medida, inteligência artificial, automação de processos e criação de sites para empresas. Fale direto com quem desenvolve pelo WhatsApp.",
      path: "/",
      jsonLd: JSON_LD,
    }),
    body: html`
      ${loader()}
      ${renderHeader(NAV, { href: "#contato", label: "Fale com a DevUp" })}
      ${stage()}
      <main id="conteudo">
        ${hero()}${story()}${about()}${services()}${challenges()}${projects()}${process()}${pillars()}${faq()}${impact()}${contact()}
      </main>
      ${renderFooter()}
      ${whatsappFloat()}`,
  };
}
