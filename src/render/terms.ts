import { SITE } from "../config";
import { html } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { externalLink, renderFooter, renderHead, renderHeader, type RenderedPage } from "./layout";

const UPDATED = "9 de dezembro de 2026";

export function renderTerms(): RenderedPage {
  return {
    head: renderHead({
      title: "Termos de uso | DevUp",
      description: "Regras de uso do site da DevUp: conteúdo, propostas, propriedade intelectual e responsabilidades.",
      path: "/termos-de-uso",
    }),
    body: html`
      ${renderHeader([], { href: "/", label: "Voltar ao site" })}
      <main id="conteudo" class="page">
        <div class="wrap prose">
          <h1>Termos de uso</h1>
          <p class="updated">Atualizados em ${UPDATED}</p>
          <p>
            Estes termos valem para quem acessa o site ${SITE.origin.replace("https://", "")}, mantido pela DevUp
            (CNPJ ${SITE.cnpj}). Ao navegar por ele, você
            concorda com as regras abaixo. Se não concordar, não utilize o site.
          </p>

          <h2>Sobre o site</h2>
          <p>
            O site apresenta a DevUp, as soluções que oferecemos e formas de entrar em contato. O conteúdo é
            informativo e pode ser atualizado a qualquer momento, sem aviso prévio.
          </p>

          <h2>Propostas e contratação</h2>
          <p>
            As informações do site não são uma oferta comercial vinculante. Escopo, prazos e valores de cada projeto
            são definidos em proposta própria e só valem depois de aceitos e formalizados em contrato entre as partes.
          </p>

          <h2>Projetos de demonstração</h2>
          <p>
            Projetos marcados como “conceito” são demonstrações criadas pela DevUp para ilustrar o tipo de solução que
            desenvolvemos. Eles não representam clientes nem trabalhos contratados.
          </p>

          <h2>Propriedade intelectual</h2>
          <p>
            Textos, ilustrações, marca, logo e layout do site pertencem à DevUp e não podem ser copiados, reproduzidos
            ou usados para fins comerciais sem autorização por escrito. As marcas de terceiros exibidas no site
            pertencem aos seus respectivos donos e aparecem apenas como referência.
          </p>

          <h2>Uso adequado</h2>
          <ul>
            <li>Não tente acessar áreas restritas, sistemas ou dados sem autorização.</li>
            <li>Não use o site para enviar conteúdo ilegal, ofensivo ou enganoso.</li>
            <li>Não tente prejudicar o funcionamento, a segurança ou a disponibilidade do site.</li>
          </ul>
          <p>
            O painel dos funcionários é de uso exclusivo da equipe da DevUp. O acesso sem autorização é proibido.
          </p>

          <h2>Links externos</h2>
          <p>
            O site tem links para serviços de terceiros, como WhatsApp e Instagram. Esses serviços têm regras e
            políticas próprias, pelas quais a DevUp não responde.
          </p>

          <h2>Responsabilidade</h2>
          <p>
            Trabalhamos para manter o site no ar e com informações corretas, mas não garantimos que ele esteja sempre
            disponível ou livre de erros. A DevUp não se responsabiliza por decisões tomadas apenas com base no conteúdo
            do site, sem uma conversa e uma proposta formal.
          </p>

          <h2>Privacidade</h2>
          <p>
            O tratamento de informações pessoais está descrito na <a href="/politica-de-privacidade">Política de privacidade</a>.
          </p>

          <h2>Alterações e legislação</h2>
          <p>
            Estes termos podem ser atualizados a qualquer momento; a data no topo da página indica a versão em vigor.
            Eles são regidos pelas leis da República Federativa do Brasil.
          </p>

          <h2>Contato</h2>
          <p>
            Dúvidas sobre estes termos podem ser enviadas pelo
            ${externalLink(whatsappLink("Olá! Tenho uma dúvida sobre os termos de uso do site."), `WhatsApp ${SITE.whatsappDisplay}`)}.
          </p>
        </div>
      </main>
      ${renderFooter(false)}`,
  };
}
