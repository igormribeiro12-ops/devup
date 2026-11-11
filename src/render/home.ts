import { SITE } from "../config";
import { FAQ, HERO, NEXT_STEPS, PROBLEMS, PROJECTS, SERVICES, STEPS, type Project } from "../content";
import { html, type SafeHtml } from "../lib/html";
import { LIMITS, SOLUCOES } from "../lib/lead";
import { whatsappLink } from "../lib/whatsapp";
import { externalLink, renderFooter, renderHead, renderHeader, type NavLink, type RenderedPage } from "./layout";

const NAV: readonly NavLink[] = [
  { href: "#servicos", label: "Serviços" },
  { href: "#solucoes", label: "Soluções" },
  { href: "#processo", label: "Como trabalhamos" },
  { href: "#projetos", label: "Projetos" },
  { href: "#duvidas", label: "Dúvidas" },
];

function sectionHead(id: string, title: string, text: SafeHtml | string): SafeHtml {
  return html`
    <div class="section-head">
      <h2 id="${id}">${title}</h2>
      <p>${text}</p>
    </div>`;
}

function hero(): SafeHtml {
  return html`
    <section class="hero" aria-labelledby="hero-titulo">
      <div class="wrap hero-grid">
        <div>
          <h1 id="hero-titulo">${HERO.title}</h1>
          <p class="lede">${HERO.lede}</p>
          <div class="hero-actions">
            <a class="btn btn-primary btn-lg" href="#contato">Pedir orçamento</a>
            ${externalLink(whatsappLink(), "Conversar no WhatsApp", "btn btn-secondary btn-lg")}
          </div>
        </div>
        <aside class="hero-aside" aria-label="O que fazemos">
          <ul class="index-list">
            ${SERVICES.map((s) => html`<li><a href="#${s.id}">${s.shortLabel}</a></li>`)}
          </ul>
        </aside>
      </div>
    </section>`;
}

function services(): SafeHtml {
  return html`
    <section class="section" id="servicos" aria-labelledby="servicos-titulo">
      <div class="wrap">
        ${sectionHead(
          "servicos-titulo",
          "Serviços",
          "Cada empresa tem processos e objetivos diferentes. Começamos entendendo o negócio e só depois escolhemos a tecnologia, nunca o contrário.",
        )}
        <div class="services">
          ${SERVICES.map(
            (s) => html`
          <article class="service" id="${s.id}">
            <h3>${s.title}</h3>
            <p>${s.summary}</p>
            <ul>${s.includes.map((item) => html`<li>${item}</li>`)}</ul>
          </article>`,
          )}
        </div>
      </div>
    </section>`;
}

function problems(): SafeHtml {
  return html`
    <section class="section" id="solucoes" aria-labelledby="solucoes-titulo">
      <div class="wrap">
        ${sectionHead("solucoes-titulo", "Problemas que resolvemos", "Alguns cenários comuns e o caminho que seguimos para resolvê-los.")}
        <div class="problems">
          ${PROBLEMS.map(
            (p) => html`
          <article class="problem">
            <h3>${p.question}</h3>
            <dl>
              <dt>Hoje</dt><dd>${p.today}</dd>
              <dt>O que fazemos</dt><dd>${p.approach}</dd>
              <dt>Resultado</dt><dd>${p.result}</dd>
            </dl>
          </article>`,
          )}
        </div>
      </div>
    </section>`;
}

function process(): SafeHtml {
  return html`
    <section class="section" id="processo" aria-labelledby="processo-titulo">
      <div class="wrap">
        ${sectionHead("processo-titulo", "Como trabalhamos", "Etapas definidas e você acompanhando cada avanço do projeto.")}
        <ol class="steps">
          ${STEPS.map(
            (s, i) => html`
          <li>
            <span class="step-n">Etapa ${i + 1}</span>
            <h3>${s.title}</h3>
            <p>${s.text}</p>
          </li>`,
          )}
        </ol>
      </div>
    </section>`;
}

function projectCard(p: Project): SafeHtml {
  const own = p.kind === "proprio";
  return html`
    <article class="project${p.featured ? " project--featured" : ""}">
      <figure>
        <img src="${p.image.src}" width="1200" height="800" loading="lazy" decoding="async" alt="${p.image.alt}">
      </figure>
      <div class="project-body">
        <div class="meta">
          <span class="tag${own ? " tag--real" : ""}">${own ? "Projeto próprio" : "Conceito"}</span>
          <span class="kind">${p.category}</span>
        </div>
        <h3>${p.name}</h3>
        <p>${p.summary}</p>
        ${p.features ? html`<ul class="features">${p.features.map((f) => html`<li>${f}</li>`)}</ul>` : null}
        <p class="tech">${p.technologies.join(" · ")}</p>
        ${own
          ? null
          : externalLink(
              whatsappLink(`Olá! Vi o projeto "${p.name}" no site da DevUp e gostaria de algo parecido.`),
              "Quero algo parecido",
              "project-link",
            )}
      </div>
    </article>`;
}

function projects(): SafeHtml {
  return html`
    <section class="section" id="projetos" aria-labelledby="projetos-titulo">
      <div class="wrap">
        ${sectionHead("projetos-titulo", "Projetos", "Um projeto próprio e alguns conceitos que mostram, na prática, o tipo de solução que construímos.")}
        <div class="projects">${PROJECTS.map(projectCard)}</div>
        <p class="note">
          Projetos marcados como “conceito” são demonstrações criadas pela DevUp e não representam clientes.
          Novos trabalhos serão adicionados conforme forem publicados.
        </p>
      </div>
    </section>`;
}

function faq(): SafeHtml {
  const ask = externalLink(whatsappLink("Olá! Tenho uma dúvida sobre os serviços da DevUp."), "Pergunte pelo WhatsApp");
  return html`
    <section class="section" id="duvidas" aria-labelledby="duvidas-titulo">
      <div class="wrap faq-grid">
        ${sectionHead("duvidas-titulo", "Dúvidas frequentes", html`Não encontrou sua pergunta? ${ask}.`)}
        <div class="faq">
          ${FAQ.map((f) => html`<details><summary>${f.question}</summary><p>${f.answer}</p></details>`)}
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
    <section class="contact" id="contato" aria-labelledby="contato-titulo">
      <div class="wrap contact-grid">
        <div>
          <h2 id="contato-titulo">Conte o que você precisa.</h2>
          <p class="contact-lede">Preencha o formulário e a mensagem chega pronta no nosso WhatsApp. Respondemos para entender o projeto e montar a proposta.</p>
          <ol class="next-steps">
            ${NEXT_STEPS.map((s) => html`<li><strong>${s.title}</strong> ${s.text}</li>`)}
          </ol>
          <p class="direct">Prefere ir direto?<br>${externalLink(whatsappLink(), `WhatsApp ${SITE.whatsappDisplay}`)}</p>
        </div>

        <form class="form" id="form-orcamento" novalidate aria-labelledby="form-titulo">
          <h3 id="form-titulo">Solicitar orçamento</h3>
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

            <button class="btn btn-primary btn-lg btn-block" type="submit">Enviar pelo WhatsApp</button>
            <p class="privacy-note">
              Nada do que você digitar é salvo neste site. Ao enviar, abrimos o WhatsApp com a mensagem pronta e
              você decide se envia. <a href="/politica-de-privacidade">Política de privacidade</a>.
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
      title: "DevUp | Sites, sistemas e automações para empresas",
      description: "A DevUp desenvolve sites, sistemas web e automações sob medida para empresas. Orçamento pelo WhatsApp.",
      path: "/",
      jsonLd: JSON_LD,
    }),
    body: html`
      ${renderHeader(NAV, { href: "#contato", label: "Pedir orçamento" })}
      <main id="conteudo">
        ${hero()}${services()}${problems()}${process()}${projects()}${faq()}${contact()}
      </main>
      ${renderFooter()}`,
  };
}
