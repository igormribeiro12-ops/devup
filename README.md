# Site DevUp

Site institucional estático, escrito em TypeScript e gerado no build com Vite.

## Como funciona

- `index.html`, `politica-de-privacidade.html` e `404.html` são só cascas com dois marcadores (`<!--head-->` e `<!--app-->`).
- O conteúdo de cada página é gerado por `src/render/*.ts` durante o build e vira HTML estático.
- Textos ficam em `src/content.ts` e dados fixos (WhatsApp, domínio) em `src/config.ts`.
- O único código que roda no navegador é o formulário (`src/client/`).

## Comandos

```bash
npm ci            # instala exatamente as versões do package-lock
npm run dev       # servidor de desenvolvimento
npm run check     # tipos + testes + npm audit
npm run build     # tipos + testes + build em dist/ (o build falha se um teste falhar)
npm run preview   # serve dist/ com os mesmos cabeçalhos de segurança da Vercel
```

## Segurança

- **HTML seguro por padrão**: o template `html\`\`` escapa tudo que é interpolado. HTML cru exige `trustedHtml()`.
- **Links validados**: `safeUrl()` bloqueia `javascript:`, `data:` e domínios sem HTTPS.
- **CSP estrita** (`vercel.json`): só recursos do próprio site, sem scripts nem estilos inline, com Trusted Types obrigatório. Nenhum terceiro é carregado, nem as fontes.
- **Formulário**: entrada limpa de caracteres invisíveis/bidi, tamanhos limitados, solução validada contra lista fixa, campo isca e espera entre envios. Nada é salvo nem enviado a servidor.
- **Testes de segurança** em `tests/`: XSS, URLs perigosas, cabeçalhos das páginas geradas e varredura do código atrás de caracteres invisíveis ("Trojan Source").
- **Dependências**: versões exatas (`.npmrc`), `npm ci` no deploy, `npm audit` no `check`.

## Windows com Smart App Control

Se o Windows bloquear o binário nativo do Vite (Rolldown) com "An Application Control policy has blocked this file",
`npm run dev`/`build` não rodam nesta máquina. A Vercel não é afetada. Para rodar localmente, é preciso liberar o
arquivo nas configurações de segurança do Windows ou usar WSL.
