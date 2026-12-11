/**
 * Servidor MCP remoto da DevUp (https://devupsolutions.com.br/mcp) e o Server Card dele (SEP-1649).
 *
 * As ferramentas são as mesmas do WebMCP (src/client/webmcp.ts): só leem dados públicos do site e
 * montam links. O servidor em si é public/mcp.php (a Hostinger roda PHP); este módulo gera, no build,
 * os dois arquivos que ele usa:
 *   - .well-known/mcp/server-card.json: o cartão que agentes leem para descobrir o servidor;
 *   - mcp-data.json: definições das ferramentas e as respostas fixas das que não recebem parâmetros.
 * Assim o texto das ferramentas fica num lugar só e o PHP não precisa repetir nada.
 */
import { SITE } from "./config";
import { TOOLS } from "./client/webmcp";

export const MCP_ENDPOINT = `${SITE.origin}/mcp`;
export const MCP_SERVER_CARD_PATH = ".well-known/mcp/server-card.json";
export const MCP_DATA_PATH = "mcp-data.json";

/** Versões do protocolo MCP aceitas pelo public/mcp.php, da mais nova para a mais antiga. */
export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"] as const;

/** Ferramentas que o mcp.php responde com texto fixo, gerado aqui no build. */
const STATIC_TOOLS = ["listar_solucoes", "contato_devup"] as const;

const SERVER_INFO = {
  name: "devupsolutions.com.br",
  title: "DevUp",
  version: "1.0.0",
} as const;

const INSTRUCTIONS =
  "Ferramentas públicas e só de leitura da DevUp (desenvolvimento de sistemas, IA, automação, sites e cibersegurança). " +
  "Use listar_solucoes para conhecer os serviços, contato_devup para os canais oficiais e link_orcamento_whatsapp " +
  "para montar um link de pedido de orçamento. Nenhuma ferramenta envia mensagens: a pessoa abre o link e decide.";

const CAPABILITIES = { tools: { listChanged: false } } as const;

function toolDefinitions(): { name: string; description: string; inputSchema: Record<string, unknown>; annotations?: object }[] {
  return TOOLS.map(({ name, description, inputSchema, annotations }) => ({
    name,
    description,
    inputSchema,
    ...(annotations ? { annotations } : {}),
  }));
}

export function serverCard(): Record<string, unknown> {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: MCP_PROTOCOL_VERSIONS[0],
    serverInfo: SERVER_INFO,
    description: SITE.description,
    iconUrl: `${SITE.origin}/img/logo-d.svg`,
    documentationUrl: `${SITE.origin}/llms.txt`,
    transport: { type: "streamable-http", endpoint: MCP_ENDPOINT },
    capabilities: CAPABILITIES,
    authentication: { required: false },
    instructions: INSTRUCTIONS,
    tools: toolDefinitions(),
  };
}

/** Tudo de que o public/mcp.php precisa. As respostas fixas são geradas rodando as próprias ferramentas. */
export async function mcpData(): Promise<Record<string, unknown>> {
  const results: Record<string, string> = {};
  for (const name of STATIC_TOOLS) {
    const tool = TOOLS.find((t) => t.name === name);
    if (!tool) throw new Error(`Ferramenta ${name} não existe em src/client/webmcp.ts`);
    const result = await tool.execute({});
    results[name] = result.content[0]?.text ?? "";
  }
  return {
    protocolVersions: MCP_PROTOCOL_VERSIONS,
    serverInfo: SERVER_INFO,
    instructions: INSTRUCTIONS,
    capabilities: CAPABILITIES,
    tools: toolDefinitions(),
    results,
    whatsappNumber: SITE.whatsappNumber,
  };
}
