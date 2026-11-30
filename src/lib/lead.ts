import { cleanLine, cleanText, formatPhone } from "./sanitize";

export const SOLUCOES = ["Site", "Landing page", "Sistema web", "Automação", "Inteligência artificial", "Manutenção", "Outro"] as const;
export type Solucao = (typeof SOLUCOES)[number];

export const LIMITS = { nome: 80, empresa: 80, whatsapp: 16, email: 120, descricao: 1000 } as const;

/** O que vem do formulário: texto livre, ainda não confiável. */
export interface LeadInput {
  nome: string;
  empresa: string;
  whatsapp: string;
  email: string;
  solucao: string;
  descricao: string;
}

/** Lead já limpo e validado. Só existe se passar por `parseLead`. */
export interface Lead {
  readonly nome: string;
  readonly empresa: string;
  readonly whatsapp: string;
  readonly email: string;
  readonly solucao: Solucao;
  readonly descricao: string;
}

export type LeadField = keyof LeadInput;
export type LeadErrors = Partial<Record<LeadField, string>>;
export type LeadResult = { ok: true; lead: Lead } | { ok: false; errors: LeadErrors };

const EMAIL = /^[^\s@<>()"',;:\\]+@[^\s@<>()"',;:\\]+\.[a-z]{2,}$/i;

function isSolucao(value: string): value is Solucao {
  return (SOLUCOES as readonly string[]).includes(value);
}

export function parseLead(input: LeadInput): LeadResult {
  const nome = cleanLine(input.nome, LIMITS.nome);
  const empresa = cleanLine(input.empresa, LIMITS.empresa);
  const whatsapp = formatPhone(input.whatsapp);
  const email = cleanLine(input.email, LIMITS.email).toLowerCase();
  const descricao = cleanText(input.descricao, LIMITS.descricao);
  const digits = whatsapp.replace(/\D/g, "");

  const errors: LeadErrors = {};
  if (nome.length < 2) errors.nome = "Informe seu nome.";
  if (digits.length < 10 || digits.length > 11) errors.whatsapp = "Informe um WhatsApp válido com DDD.";
  if (!EMAIL.test(email)) errors.email = "Informe um e-mail válido.";
  if (!isSolucao(input.solucao)) errors.solucao = "Selecione o tipo de solução.";
  if (descricao.length < 10) errors.descricao = "Conte um pouco mais sobre o projeto (mínimo de 10 caracteres).";

  if (Object.keys(errors).length > 0 || !isSolucao(input.solucao)) {
    return { ok: false, errors };
  }
  return { ok: true, lead: { nome, empresa, whatsapp, email, solucao: input.solucao, descricao } };
}

export function leadMessage(lead: Lead): string {
  return [
    "Olá! Gostaria de um orçamento.",
    "",
    `Nome: ${lead.nome}`,
    lead.empresa ? `Empresa: ${lead.empresa}` : null,
    `WhatsApp: ${lead.whatsapp}`,
    `E-mail: ${lead.email}`,
    `Solução: ${lead.solucao}`,
    "",
    "Projeto:",
    lead.descricao,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
