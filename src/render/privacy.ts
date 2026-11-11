import { SITE } from "../config";
import { html } from "../lib/html";
import { whatsappLink } from "../lib/whatsapp";
import { externalLink, renderFooter, renderHead, renderHeader, type RenderedPage } from "./layout";

const UPDATED = "11 de novembro de 2026";

export function renderPrivacy(): RenderedPage {
  return {
    head: renderHead({
      title: "Política de privacidade | DevUp",
      description: "Como a DevUp trata as informações de quem visita o site e entra em contato.",
      path: "/politica-de-privacidade",
    }),
    body: html`
      ${renderHeader([], { href: "/", label: "Voltar ao site" })}
      <main id="conteudo" class="page">
        <div class="wrap prose">
          <h1>Política de privacidade</h1>
          <p class="updated">Atualizada em ${UPDATED}</p>
          <p>
            Esta página explica, de forma direta, quais informações passam pelo site da DevUp e o que acontece com elas,
            em linha com a Lei Geral de Proteção de Dados (Lei 13.709/2018).
          </p>

          <h2>O que este site não faz</h2>
          <ul>
            <li>Não usa cookies.</li>
            <li>Não usa ferramentas de análise, rastreamento ou anúncios.</li>
            <li>Não carrega fontes, scripts ou imagens de outros servidores.</li>
            <li>Não salva em banco de dados o que você digita no formulário.</li>
          </ul>

          <h2>Formulário de orçamento</h2>
          <p>
            O formulário funciona inteiramente no seu navegador. Ao clicar em enviar, ele monta uma mensagem com os dados
            preenchidos (nome, empresa, WhatsApp, e-mail, tipo de solução e descrição) e abre o WhatsApp. Nada é enviado
            para a DevUp até que você mesmo toque em enviar no WhatsApp.
          </p>
          <p>
            A partir daí, a conversa segue as regras do WhatsApp (Meta). Usamos essas informações apenas para responder
            ao seu pedido e preparar a proposta, e não as repassamos a terceiros.
          </p>

          <h2>Serviços de terceiros</h2>
          <ul>
            <li><strong>Vercel</strong>: hospeda o site e pode registrar dados técnicos de acesso (como endereço IP) para segurança e funcionamento.</li>
            <li><strong>WhatsApp</strong> e <strong>Instagram</strong>: só são acessados quando você clica nos links correspondentes.</li>
          </ul>

          <h2>Seus direitos</h2>
          <p>
            Você pode pedir a qualquer momento para saber quais dados seus temos, corrigi-los ou apagá-los. Basta enviar
            uma mensagem pelo ${externalLink(whatsappLink("Olá! Tenho um pedido sobre meus dados pessoais."), `WhatsApp ${SITE.whatsappDisplay}`)}.
          </p>

          <h2>Segurança</h2>
          <p>
            O site é servido apenas por HTTPS, não executa código de terceiros e usa cabeçalhos de segurança que impedem
            a injeção de scripts e a exibição das páginas dentro de outros sites. Se você encontrar alguma falha de
            segurança, avise pelo mesmo contato.
          </p>
        </div>
      </main>
      ${renderFooter(false)}`,
  };
}
