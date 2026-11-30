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
  type Project,
} from "../content";
import { html, safeUrl, type SafeHtml } from "../lib/html";
import { LIMITS, SOLUCOES } from "../lib/lead";
import { whatsappLink } from "../lib/whatsapp";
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
        <img src="/img/logo.svg" alt="" width="56" height="56">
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
      <div class="hero-grid-bg" aria-hidden="true"></div>
      <div class="hero-mark" aria-hidden="true"><img src="/img/logo.svg" alt="" width="240" height="240"></div>
      <div class="wrap hero-inner">
        <p class="eyebrow" data-intro><span class="dot" aria-hidden="true"></span>Desenvolvimento · Inteligência artificial · Automação</p>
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

function about(): SafeHtml {
  return html`
    <section class="section about" id="sobre" data-section="sobre" aria-labelledby="sobre-titulo">
      <div class="wrap about-grid">
        ${sectionHead({ index: "01", label: "Sobre a DevUp", id: "sobre-titulo", title: ABOUT.title })}
        <div class="about-body">
          <p class="about-text" data-reveal>${ABOUT.text}</p>
          <dl class="facts">
            ${ABOUT.facts.map(
              (f, i) => html`
            <div class="fact" data-reveal>
              <dt><span>${two(i + 1)}</span>${f.label}</dt>
              <dd>${f.text}</dd>
            </div>`,
            )}
          </dl>
        </div>
        <div class="about-visual" aria-hidden="true" data-depth>
          <div class="planes">
            <div class="plane plane-1"></div>
            <div class="plane plane-2"></div>
            <div class="plane plane-3"><img src="/img/logo.svg" alt="" width="72" height="72"></div>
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
  "servico-sob-medida": html`
    <path d="M60 18 98 38 60 58 22 38z" class="accent"/><path d="M22 58l38 20 38-20"/><path d="M22 78l38 20 38-20" class="faint"/>`,
};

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
        <ol class="solution-list">
          ${SERVICES.map(
            (s, i) => html`
          <li class="solution" id="${s.id}" data-reveal>
            <span class="solution-n" aria-hidden="true">${two(i + 1)}</span>
            <div class="solution-main">
              <h3>${s.title}</h3>
              <p>${s.summary}</p>
              <ul class="chips" aria-label="Inclui">${s.includes.map((item) => html`<li>${item}</li>`)}</ul>
            </div>
            <div class="solution-art" aria-hidden="true">
              <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">${SERVICE_ART[s.id] ?? null}</svg>
            </div>
          </li>`,
          )}
        </ol>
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
          text: "Um projeto próprio e alguns conceitos que mostram, na prática, o tipo de solução que construímos.",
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

interface FieldOptions {
  name: "nome" | "empresa" | "whatsapp" | "email";
  label: string;
  type: "text" | "tel" | "email";
  autocomplete: string;
  required: boolean;
  inputmode?: "tel" | "email";
  placeholder?: string;
}

function inputField(o: FieldOptions): SafeHtml {
  const errorId = `erro-${o.name}`;
  return html`
    <div class="field">
      <label for="f-${o.name}">${o.label}${o.required ? null : html` <span class="opt">opcional</span>`}</label>
      <input id="f-${o.name}" name="${o.name}" type="${o.type}" autocomplete="${o.autocomplete}"
        maxlength="${LIMITS[o.name]}"${o.required ? html` required aria-describedby="${errorId}"` : null}${o.inputmode ? html` inputmode="${o.inputmode}"` : null}${o.placeholder ? html` placeholder="${o.placeholder}"` : null}>
      ${o.required ? html`<p class="field-error" id="${errorId}" hidden></p>` : null}
    </div>`;
}

function contact(): SafeHtml {
  return html`
    <section class="contact" id="contato" data-section="contato" aria-labelledby="contato-titulo">
      <div class="wrap contact-grid">
        <div class="contact-info">
          <p class="label" data-reveal><span>07</span>Contato</p>
          <h2 id="contato-titulo" class="display" data-reveal="words">${words(CONTACT.title)}</h2>
          <p class="contact-lede" data-reveal>${CONTACT.text}</p>

          <ul class="channels" data-reveal>
            <li>
              <span class="channel-k">WhatsApp</span>
              ${externalLink(whatsappLink(), html`${SITE.whatsappDisplay} ${ARROW}`, "channel-v")}
            </li>
            <li>
              <span class="channel-k">Instagram</span>
              ${externalLink(SITE.instagram, html`@devup______ ${ARROW}`, "channel-v")}
            </li>
          </ul>

          <ol class="next-steps" data-reveal>
            ${NEXT_STEPS.map((s, i) => html`<li><span class="next-n">${two(i + 1)}</span><span><strong>${s.title}</strong> ${s.text}</span></li>`)}
          </ol>
        </div>

        <form class="form" id="form-orcamento" novalidate aria-labelledby="form-titulo" data-reveal>
          <h3 id="form-titulo">Solicitar orçamento</h3>
          <p class="form-intro">Preencha o formulário e a mensagem chega pronta no nosso WhatsApp.</p>
          <noscript>
            <p class="form-status is-error">O formulário precisa de JavaScript. Fale com a gente direto pelo ${externalLink(whatsappLink(), "WhatsApp")}.</p>
          </noscript>

          <fieldset disabled>
            <legend class="sr-only">Dados do projeto</legend>
            <div class="hp" aria-hidden="true">
              <label for="f-site">Não preencha este campo</label>
              <input id="f-site" name="site" type="text" tabindex="-1" autocomplete="off">
            </div>

            <div class="form-row">
              ${inputField({ name: "nome", label: "Nome", type: "text", autocomplete: "name", required: true })}
              ${inputField({ name: "empresa", label: "Empresa", type: "text", autocomplete: "organization", required: false })}
            </div>
            <div class="form-row">
              ${inputField({ name: "whatsapp", label: "WhatsApp", type: "tel", inputmode: "tel", autocomplete: "tel-national", required: true, placeholder: "(00) 00000-0000" })}
              ${inputField({ name: "email", label: "E-mail", type: "email", inputmode: "email", autocomplete: "email", required: true })}
            </div>

            <div class="field">
              <label for="f-solucao">Qual solução você procura?</label>
              <select id="f-solucao" name="solucao" required aria-describedby="erro-solucao">
                <option value="" selected disabled>Selecione</option>
                ${SOLUCOES.map((s) => html`<option>${s}</option>`)}
              </select>
              <p class="field-error" id="erro-solucao" hidden></p>
            </div>

            <div class="field">
              <label for="f-descricao">Descrição do projeto</label>
              <textarea id="f-descricao" name="descricao" required maxlength="${LIMITS.descricao}" rows="5"
                placeholder="Conte um pouco sobre a empresa e o que você precisa."
                aria-describedby="erro-descricao contador-descricao"></textarea>
              <p class="counter" id="contador-descricao">0 / ${LIMITS.descricao}</p>
              <p class="field-error" id="erro-descricao" hidden></p>
            </div>

            <button class="btn btn-primary btn-lg btn-block" type="submit">Enviar pelo WhatsApp ${ARROW}</button>
            <p class="privacy-note">
              Nada do que você digitar é salvo neste site. Ao enviar, abrimos o WhatsApp com a mensagem pronta e
              você decide se envia. <a href="${safeUrl("/politica-de-privacidade")}">Política de privacidade</a>.
            </p>
          </fieldset>

          <div class="form-status" id="form-status" role="status" hidden></div>
        </form>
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
      logo: `${SITE.origin}/img/logo.svg`,
      image: `${SITE.origin}/img/projetos/site-devup.webp`,
      slogan: SITE.slogan,
      description: SITE.description,
      telephone: SITE.phoneSchema,
      areaServed: { "@type": "Country", name: "Brasil" },
      knowsAbout: SERVICES.map((s) => s.title),
      sameAs: [SITE.instagram],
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
      title: "DevUp | Tecnologia que move negócios",
      description:
        "A DevUp desenvolve sistemas, soluções de inteligência artificial, automações e sites sob medida para empresas. Orçamento pelo WhatsApp.",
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
      ${renderFooter()}`,
  };
}
