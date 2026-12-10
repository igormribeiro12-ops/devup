/**
 * WebMCP: ferramentas que agentes de IA no navegador podem chamar nesta página
 * (navigator.modelContext). Só leem dados públicos do site e montam links: nada é enviado
 * a lugar nenhum. Navegadores sem WebMCP ignoram este arquivo.
 */
import { SITE } from "../config";
import { SERVICES } from "../content";
import { whatsappLink } from "../lib/whatsapp";

interface ToolResult {
  content: { type: "text"; text: string }[];
}

export interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<ToolResult>;
}

/** O que usamos da API; as versões do rascunho mudaram, então aceitamos as duas formas. */
export interface ModelContextLike {
  registerTool?: (tool: WebMcpTool) => unknown;
  provideContext?: (context: { tools: WebMcpTool[] }) => unknown;
}

const MAX_TEXT = 500;

function text(value: unknown): ToolResult {
  return { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

/** Texto vindo do agente: só string, sem quebras de linha extras e com tamanho limitado. */
function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
}

export const TOOLS: readonly WebMcpTool[] = [
  {
    name: "listar_solucoes",
    description: "Lista as soluções da DevUp (sistemas, inteligência artificial, automação, sites e cibersegurança) com resumo e o que cada uma inclui.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: () =>
      Promise.resolve(
        text({
          empresa: SITE.name,
          solucoes: SERVICES.map((s) => ({ nome: s.title, resumo: s.summary, inclui: s.includes })),
          perfis: [`${SITE.origin}/para-empresas`, `${SITE.origin}/para-entidades-publicas`],
        }),
      ),
  },
  {
    name: "contato_devup",
    description: "Retorna os canais de contato e os dados da DevUp: WhatsApp, Instagram, CNPJ e páginas de contato e sobre.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    execute: () =>
      Promise.resolve(
        text({
          empresa: SITE.name,
          cnpj: SITE.cnpj,
          whatsapp: SITE.whatsappDisplay,
          whatsappLink: whatsappLink(),
          instagram: SITE.instagram,
          paginas: { sobre: `${SITE.origin}/sobre`, contato: `${SITE.origin}/contato` },
        }),
      ),
  },
  {
    name: "link_orcamento_whatsapp",
    description:
      "Monta um link do WhatsApp da DevUp com uma mensagem de pedido de orçamento já escrita. Não envia nada: a pessoa abre o link e decide se manda.",
    inputSchema: {
      type: "object",
      properties: {
        necessidade: { type: "string", description: "O que a pessoa precisa, ex.: um site institucional ou um sistema de agendamento." },
        nome: { type: "string", description: "Nome da pessoa ou da empresa (opcional)." },
      },
      required: ["necessidade"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
    execute: (input) => {
      const need = clean(input["necessidade"]);
      const name = clean(input["nome"]);
      if (!need) return Promise.resolve(text("Informe em 'necessidade' o que a pessoa precisa."));
      const message = `Olá! ${name ? `Sou ${name}. ` : ""}Gostaria de um orçamento: ${need}`;
      return Promise.resolve(text({ link: whatsappLink(message), mensagem: message }));
    },
  },
];

/** Registra as ferramentas no contexto do agente. Devolve quantas foram registradas. */
export function registerWebMcp(context: ModelContextLike | undefined): number {
  if (!context) return 0;
  if (typeof context.registerTool === "function") {
    for (const tool of TOOLS) context.registerTool(tool);
    return TOOLS.length;
  }
  if (typeof context.provideContext === "function") {
    context.provideContext({ tools: [...TOOLS] });
    return TOOLS.length;
  }
  return 0;
}
