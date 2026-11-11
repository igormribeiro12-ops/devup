import { describe, expect, it } from "vitest";
import { LIMITS, leadMessage, parseLead, type LeadInput } from "../src/lib/lead";
import { cleanLine, cleanText, formatPhone } from "../src/lib/sanitize";
import { whatsappLink } from "../src/lib/whatsapp";

// Caracteres invisíveis gerados por código, para não ficarem escondidos no arquivo.
const RLO = String.fromCharCode(0x202e); // inverte a direção do texto
const ZWSP = String.fromCharCode(0x200b); // espaço de largura zero
const NUL = String.fromCharCode(0x0000);

const valid: LeadInput = {
  nome: "Maria Souza",
  empresa: "",
  whatsapp: "94991067008",
  email: "maria@empresa.com.br",
  solucao: "Site",
  descricao: "Preciso de um site institucional.",
};

describe("sanitize", () => {
  it("remove caracteres invisíveis e de inversão de texto (bidi)", () => {
    expect(cleanLine(`a${RLO}b${ZWSP}c${NUL}d`, 100)).toBe("abcd");
  });

  it("limita o tamanho", () => {
    expect(cleanLine("x".repeat(500), 80)).toHaveLength(80);
    expect(cleanText("y".repeat(5000), LIMITS.descricao)).toHaveLength(LIMITS.descricao);
  });

  it("mantém no máximo uma linha em branco seguida", () => {
    expect(cleanText("a\r\n\r\n\r\n\r\nb", 100)).toBe("a\n\nb");
  });

  it("formata telefone e descarta o que não é dígito", () => {
    expect(formatPhone("94991067008")).toBe("(94) 99106-7008");
    expect(formatPhone("<script>94")).toBe("(94");
  });
});

describe("parseLead", () => {
  it("aceita um lead válido", () => {
    expect(parseLead(valid).ok).toBe(true);
  });

  it("rejeita solução fora da lista, mesmo se o HTML for alterado no navegador", () => {
    const r = parseLead({ ...valid, solucao: "<img src=x>" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.solucao).toBeDefined();
  });

  it("rejeita e-mail e telefone inválidos", () => {
    const r = parseLead({ ...valid, email: "a@b", whatsapp: "123" });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors.email).toBeDefined();
      expect(r.errors.whatsapp).toBeDefined();
    }
  });

  it("rejeita campos que só têm caracteres invisíveis", () => {
    expect(parseLead({ ...valid, nome: ZWSP.repeat(3), descricao: RLO.repeat(30) }).ok).toBe(false);
  });
});

describe("whatsappLink", () => {
  it("usa sempre o número fixo e codifica a mensagem", () => {
    const r = parseLead({ ...valid, descricao: "Teste & ?text=hack #frag\nlinha 2" });
    if (!r.ok) throw new Error("lead deveria ser válido");
    const url = new URL(whatsappLink(leadMessage(r.lead)));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5594991067008");
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.hash).toBe("");
    expect(url.searchParams.get("text")).toContain("Teste & ?text=hack #frag\nlinha 2");
  });
});
