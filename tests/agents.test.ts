/** Itens que agentes de IA verificam para decidir se o site é de uma empresa real e como usá-lo. */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { registerWebMcp, TOOLS, type WebMcpTool } from "../src/client/webmcp";
import { PAGES } from "../src/render/pages";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (file: string): string => readFileSync(`${root}${file}`, "utf8");

function jsonLdNodes(source: string): Record<string, unknown>[] {
  const blocks = [...source.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  return blocks.flatMap((m) => {
    const data = JSON.parse(m[1] ?? "{}") as Record<string, unknown>;
    return Array.isArray(data["@graph"]) ? (data["@graph"] as Record<string, unknown>[]) : [data];
  });
}

const home = PAGES["index.html"]();
const homeSource = `${home.head.toString()}${home.body.toString()}`;

describe("dados estruturados da empresa", () => {
  it.each(["index.html", "sobre.html", "contato.html"] as const)("%s tem um nó Organization com tipo único", (file) => {
    const page = PAGES[file]();
    const org = jsonLdNodes(page.head.toString()).find((n) => n["@type"] === "Organization");
    expect(org).toBeDefined();
    expect(org?.["name"]).toBe("DevUp");
    expect(org?.["url"]).toBe("https://devupsolutions.com.br/");
    expect(org?.["taxID"]).toBeTruthy();
    expect(org?.["contactPoint"]).toBeTruthy();
  });
});

describe("páginas de sobre, contato e termos", () => {
  it.each(["/sobre", "/contato", "/termos-de-uso", "/politica-de-privacidade"])("a home tem link para %s", (path) => {
    expect(homeSource).toContain(`href="${path}"`);
  });

  it.each(["/sobre", "/contato"])("%s está no sitemap e no llms.txt", (path) => {
    expect(read("public/sitemap.xml")).toContain(`https://devupsolutions.com.br${path}</loc>`);
    expect(read("public/llms.txt")).toContain(`https://devupsolutions.com.br${path})`);
  });
});

describe("sinais para agentes", () => {
  it("robots.txt declara Content-Signal", () => {
    expect(read("public/robots.txt")).toMatch(/^Content-Signal: .*search=yes/m);
  });

  it("o .htaccess serve Markdown e envia o cabeçalho Link", () => {
    const htaccess = read("deploy/hostinger/.htaccess");
    expect(htaccess).toContain("%{HTTP:Accept} text/markdown");
    expect(htaccess).toMatch(/Header always set Link '<\/llms\.txt>/);
  });
});

describe("WebMCP", () => {
  it("registra todas as ferramentas com registerTool", () => {
    const got: WebMcpTool[] = [];
    expect(registerWebMcp({ registerTool: (t) => got.push(t) })).toBe(TOOLS.length);
    expect(got.map((t) => t.name)).toEqual(TOOLS.map((t) => t.name));
    for (const t of got) {
      expect(t.description.length).toBeGreaterThan(20);
      expect(t.inputSchema["type"]).toBe("object");
    }
  });

  it("aceita a forma antiga (provideContext) e não faz nada sem a API", () => {
    let count = 0;
    expect(registerWebMcp({ provideContext: (c) => (count = c.tools.length) })).toBe(TOOLS.length);
    expect(count).toBe(TOOLS.length);
    expect(registerWebMcp(undefined)).toBe(0);
    expect(registerWebMcp({})).toBe(0);
  });

  it("o link de orçamento sai só para o WhatsApp da DevUp, com a mensagem codificada", async () => {
    const tool = TOOLS.find((t) => t.name === "link_orcamento_whatsapp");
    const result = await tool?.execute({ necessidade: "um site\n& um sistema", nome: "Ana" });
    const data = JSON.parse(result?.content[0]?.text ?? "{}") as { link: string };
    expect(data.link.startsWith("https://wa.me/5594991067008?text=")).toBe(true);
    expect(decodeURIComponent(data.link.split("text=")[1] ?? "")).toBe("Olá! Sou Ana. Gostaria de um orçamento: um site & um sistema");
  });

  it("recusa pedido de orçamento vazio", async () => {
    const tool = TOOLS.find((t) => t.name === "link_orcamento_whatsapp");
    const result = await tool?.execute({ necessidade: 42 });
    expect(result?.content[0]?.text).toContain("necessidade");
  });
});
