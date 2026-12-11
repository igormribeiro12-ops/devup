import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

type PagesModule = typeof import("./src/render/pages");

/**
 * Gera o conteúdo de cada .html a partir do TypeScript em src/render.
 * Os arquivos .html da raiz são só cascas com dois marcadores: <!--head--> e <!--app-->.
 * O resultado final é HTML estático: rápido, legível pelo Google e sem montar nada no navegador.
 */
function prerender(): Plugin {
  return {
    name: "devup:prerender",
    transformIndexHtml: {
      order: "pre",
      async handler(source, ctx) {
        const pages: PagesModule = ctx.server
          ? ((await ctx.server.ssrLoadModule("/src/render/pages.ts")) as PagesModule)
          : await import("./src/render/pages");

        if (!source.includes("<!--head-->") || !source.includes("<!--app-->")) {
          throw new Error(`${ctx.filename} precisa dos marcadores <!--head--> e <!--app-->`);
        }
        const page = pages.renderPage(basename(ctx.filename));
        // Substituição por função: impede que "$&", "$1" etc. no conteúdo sejam interpretados.
        return source
          .replace("<!--head-->", () => page.head.toString())
          .replace("<!--app-->", () => page.body.toString());
      },
    },
    handleHotUpdate({ file, server }) {
      const normalized = file.replaceAll("\\", "/");
      if (normalized.includes("/src/") && !normalized.includes("/src/client/") && normalized.endsWith(".ts")) {
        server.ws.send({ type: "full-reload" });
      }
    },
  };
}

/**
 * Servidor MCP (public/mcp.php): gera o Server Card em /.well-known/mcp/server-card.json e o
 * mcp-data.json que o PHP lê, ambos a partir de src/mcp.ts. Só existe no build (dist/).
 */
function mcpFiles(): Plugin {
  return {
    name: "devup:mcp",
    apply: "build",
    async generateBundle() {
      const mcp = await import("./src/mcp");
      const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
      this.emitFile({ type: "asset", fileName: mcp.MCP_SERVER_CARD_PATH, source: json(mcp.serverCard()) });
      this.emitFile({ type: "asset", fileName: mcp.MCP_DATA_PATH, source: json(await mcp.mcpData()) });
    },
  };
}

/** Mesmos cabeçalhos de segurança da Vercel, aplicados no `npm run preview`. */
function productionHeaders(): Record<string, string> {
  const config = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8")) as {
    headers: { source: string; headers: { key: string; value: string }[] }[];
  };
  const all = config.headers.find((h) => h.source === "/(.*)");
  const out: Record<string, string> = {};
  for (const { key, value } of all?.headers ?? []) {
    if (key === "Strict-Transport-Security") continue; // sem HTTPS localmente
    out[key] = value.replace("; upgrade-insecure-requests", "");
  }
  return out;
}

export default defineConfig({
  plugins: [prerender(), mcpFiles()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
    modulePreload: { polyfill: false },
    rollupOptions: {
      input: {
        index: resolve(root, "index.html"),
        sobre: resolve(root, "sobre.html"),
        contato: resolve(root, "contato.html"),
        privacidade: resolve(root, "politica-de-privacidade.html"),
        termos: resolve(root, "termos-de-uso.html"),
        paraEmpresas: resolve(root, "para-empresas.html"),
        paraEntidades: resolve(root, "para-entidades-publicas.html"),
        notFound: resolve(root, "404.html"),
      },
    },
  },
  server: { port: 5173, strictPort: true },
  preview: { port: 4173, strictPort: true, headers: productionHeaders() },
});
