import { describe, expect, it } from "vitest";
import { stripInvisible } from "../src/lib/sanitize";
import { whatsappLink } from "../src/lib/whatsapp";

// Caracteres invisíveis gerados por código, para não ficarem escondidos no arquivo.
const RLO = String.fromCharCode(0x202e); // inverte a direção do texto
const ZWSP = String.fromCharCode(0x200b); // espaço de largura zero
const NUL = String.fromCharCode(0x0000);

describe("stripInvisible", () => {
  it("remove caracteres invisíveis e de inversão de texto (bidi)", () => {
    expect(stripInvisible(`a${RLO}b${ZWSP}c${NUL}d`)).toBe("abcd");
  });
});

describe("whatsappLink", () => {
  it("usa sempre o número fixo e codifica a mensagem", () => {
    const url = new URL(whatsappLink("Teste & ?text=hack #frag\nlinha 2"));
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/5594991067008");
    expect([...url.searchParams.keys()]).toEqual(["text"]);
    expect(url.hash).toBe("");
    expect(url.searchParams.get("text")).toBe("Teste & ?text=hack #frag\nlinha 2");
  });

  it("sem mensagem, usa o texto padrão de orçamento", () => {
    expect(new URL(whatsappLink()).searchParams.get("text")).toBe("Olá, gostaria de um orçamento");
  });
});
