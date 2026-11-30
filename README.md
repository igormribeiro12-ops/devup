# Site DevUp

Site institucional estático, escrito em TypeScript e gerado no build com Vite.

## Como funciona

- `index.html`, `politica-de-privacidade.html` e `404.html` são só cascas com dois marcadores (`<!--head-->` e `<!--app-->`).
- O conteúdo de cada página é gerado por `src/render/*.ts` durante o build e vira HTML estático.
- Textos ficam em `src/content.ts` e dados fixos (WhatsApp, domínio) em `src/config.ts`.
- Código do navegador em `src/client/`:
  - `nav.ts`: cabeçalho, link da seção atual e menu mobile.
  - `motion.ts`: animações (GSAP + ScrollTrigger) e rolagem suave (Lenis). Só é baixado na página inicial.
  - `scene/logo.ts`: símbolo da logo em 3D (Three.js), gerado a partir das formas de `public/img/logo.svg`.
    Só é baixado se o navegador tiver WebGL com GPU; senão fica a logo em SVG.

## Animações e acessibilidade

- Sem JavaScript, com `prefers-reduced-motion` ou sem WebGL, todo o conteúdo aparece normalmente (sem animações de entrada, sem 3D).
- Nada começa escondido sem a classe `motion` no `<html>`, adicionada só quando as animações estão ativas.
- A CSP continua estrita: as bibliotecas mexem em estilos só pelo CSSOM (`element.style`), o que a CSP permite.

## Comandos

```bash
npm ci            # instala exatamente as versões do package-lock
npm run dev       # servidor de desenvolvimento
npm run check     # tipos + testes + npm audit
npm run build     # tipos + testes + build em dist/ (o build falha se um teste falhar)
npm run preview   # serve dist/ com os mesmos cabeçalhos de segurança da Vercel
npm run package:hostinger  # build + .htaccess → devup-site-hostinger.zip (extrair em public_html)
```

## Hospedagem

- Produção: Hostinger, em https://devupsolutions.com.br. O `.htaccess` (em `deploy/hostinger/`) repete os
  cabeçalhos do `vercel.json`, força HTTPS, redireciona `www`, tira o `.html` das URLs e serve o `404.html`.
- O domínio fica em `src/config.ts` (`origin`) e em `public/robots.txt`, `public/sitemap.xml`,
  `public/llms.txt` e `public/.well-known/security.txt`.

## Segurança

- **HTML seguro por padrão**: o template `html\`\`` escapa tudo que é interpolado. HTML cru exige `trustedHtml()`.
- **Links validados**: `safeUrl()` bloqueia `javascript:`, `data:` e domínios sem HTTPS.
- **CSP estrita** (`vercel.json`): só recursos do próprio site, sem scripts nem estilos inline, com Trusted Types obrigatório. Nenhum terceiro é carregado, nem as fontes.
- **Contato**: não há formulário; os botões abrem o WhatsApp com número fixo e mensagem codificada. Nada é salvo nem enviado a servidor.
- **Testes de segurança** em `tests/`: XSS, URLs perigosas, cabeçalhos das páginas geradas e varredura do código atrás de caracteres invisíveis ("Trojan Source").
- **Dependências**: versões exatas (`.npmrc`), `npm ci` no deploy, `npm audit` no `check`.

## Windows com Smart App Control

Se o Windows bloquear o binário nativo do Vite (Rolldown) com "An Application Control policy has blocked this file",
`npm run dev`/`build` não rodam nesta máquina. A Vercel não é afetada. Para rodar localmente, é preciso liberar o
arquivo nas configurações de segurança do Windows ou usar WSL.
