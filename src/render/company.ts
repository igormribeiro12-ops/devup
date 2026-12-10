import { SITE } from "../config";
import { ABOUT, CONTACT, NEXT_STEPS, SERVICES, STEPS } from "../content";
import { html } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { externalLink, renderFooter, renderHead, renderHeader, type RenderedPage } from "./layout";
import { pageGraph } from "./schema";

/** Páginas próprias de Sobre e Contato: agentes e buscadores usam para confirmar que a empresa existe. */

const AREA = "Canaã dos Carajás, Parauapebas e outras cidades do Brasil";

export function renderAbout(): RenderedPage {
  return {
    head: renderHead({
      title: "Sobre a DevUp | Sistemas, IA e sites em Canaã dos Carajás e Parauapebas",
      description:
        "Conheça a DevUp: história, soluções e jeito de trabalhar. Sistemas web, inteligência artificial, automação, cibersegurança e sites para empresas e entidades públicas.",
      path: "/sobre",
      jsonLd: pageGraph("AboutPage", "/sobre", "Sobre a DevUp"),
    }),
    body: html`
      ${renderHeader([], { href: "/", label: "Voltar ao site" })}
      <main id="conteudo" class="page">
        <div class="wrap prose">
          <h1>Sobre a DevUp</h1>
          <p><strong>${ABOUT.title}</strong></p>
          ${ABOUT.story.map((t) => html`<p>${t}</p>`)}

          <h2>O que fazemos</h2>
          <ul>
            ${SERVICES.map((s) => html`<li><strong>${s.title}:</strong> ${s.summary}</li>`)}
          </ul>
          <p>
            Também temos páginas para cada perfil de cliente: <a href="/para-empresas">para empresas</a> e
            <a href="/para-entidades-publicas">para entidades públicas</a>.
          </p>

          <h2>Como trabalhamos</h2>
          <ul>
            ${STEPS.map((s) => html`<li><strong>${s.title}:</strong> ${s.text}</li>`)}
          </ul>

          <h2>Dados da empresa</h2>
          <ul>
            <li><strong>Nome:</strong> ${SITE.name}</li>
            <li><strong>CNPJ:</strong> ${SITE.cnpj}</li>
            <li><strong>Atendimento:</strong> ${AREA}</li>
            <li><strong>Contato:</strong> <a href="/contato">página de contato</a></li>
          </ul>
        </div>
      </main>
      ${renderFooter(false)}`,
  };
}

export function renderContact(): RenderedPage {
  return {
    head: renderHead({
      title: "Contato | DevUp",
      description: `Fale com a DevUp pelo WhatsApp ${SITE.whatsappDisplay} ou pelo Instagram. Orçamento com escopo e valor definidos depois de uma conversa.`,
      path: "/contato",
      jsonLd: pageGraph("ContactPage", "/contato", "Contato"),
    }),
    body: html`
      ${renderHeader([], { href: "/", label: "Voltar ao site" })}
      <main id="conteudo" class="page">
        <div class="wrap prose">
          <h1>Contato</h1>
          <p><strong>${CONTACT.title}</strong> ${CONTACT.text}</p>

          <h2>Canais</h2>
          <ul>
            <li><strong>WhatsApp:</strong> ${externalLink(whatsappLink(), SITE.whatsappDisplay)}</li>
            <li><strong>Instagram:</strong> ${externalLink(SITE.instagram, "@devupsolutions_")}</li>
          </ul>

          <h2>Como funciona</h2>
          <ul>
            ${NEXT_STEPS.map((s) => html`<li><strong>${s.title}</strong> ${s.text}</li>`)}
          </ul>

          <h2>Dados da empresa</h2>
          <ul>
            <li><strong>Nome:</strong> ${SITE.name}</li>
            <li><strong>CNPJ:</strong> ${SITE.cnpj}</li>
            <li><strong>Atendimento:</strong> ${AREA}</li>
          </ul>
          <p>
            Saiba mais <a href="/sobre">sobre a DevUp</a> ou leia a <a href="/politica-de-privacidade">política de
            privacidade</a> e os <a href="/termos-de-uso">termos de uso</a>.
          </p>
        </div>
      </main>
      ${renderFooter(false)}`,
  };
}
