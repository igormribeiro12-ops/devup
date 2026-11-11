import { html } from "../lib/html";
import { renderFooter, renderHead, renderHeader, type RenderedPage } from "./layout";

export function renderNotFound(): RenderedPage {
  return {
    head: renderHead({
      title: "Página não encontrada | DevUp",
      description: "Esta página não existe.",
      path: "/404",
      noindex: true,
    }),
    body: html`
      ${renderHeader([], { href: "/", label: "Página inicial" })}
      <main id="conteudo" class="page">
        <div class="wrap prose">
          <p class="updated">Erro 404</p>
          <h1>Essa página não existe.</h1>
          <p>O endereço pode ter mudado ou sido digitado errado.</p>
          <p><a class="btn btn-primary" href="/">Ir para a página inicial</a></p>
        </div>
      </main>
      ${renderFooter(false)}`,
  };
}
