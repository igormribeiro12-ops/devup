import { describe, expect, it } from "vitest";
import { readFilter } from "../src/client/audience";
import { renderHome } from "../src/render/home";

describe("readFilter", () => {
  it("lê os perfis válidos de ?para=", () => {
    expect(readFilter("?para=empresas")).toBe("empresas");
    expect(readFilter("?para=governo")).toBe("governo");
    expect(readFilter("?para=todos")).toBe("todos");
    expect(readFilter("?utm_source=x&para=GOVERNO")).toBe("governo");
  });

  it("valor ausente ou desconhecido vira todos", () => {
    expect(readFilter("")).toBe("todos");
    expect(readFilter("?para=")).toBe("todos");
    expect(readFilter("?para=ongs")).toBe("todos");
  });
});

describe("seção Para quem", () => {
  const page = renderHome();
  const body = page.body.toString();
  const start = body.indexOf('id="para-quem"');
  const section = body.slice(start, body.indexOf("</section>", start));

  it("existe na página inicial", () => {
    expect(start).toBeGreaterThan(-1);
  });

  it("tem só as abas Todos, Empresas e Governo, com Todos ativa", () => {
    const tabs = [...section.matchAll(/data-filter="([^"]+)"/g)].map((m) => m[1]);
    expect(tabs).toEqual(["todos", "empresas", "governo"]);
    expect(section).toMatch(/data-filter="todos" aria-current="true"/);
    expect(section).toContain('href="?para=empresas#para-quem"');
    expect(section).toContain('href="?para=governo#para-quem"');
  });

  it("tem três soluções para cada perfil", () => {
    expect(section.match(/data-para="empresas"/g)?.length).toBe(3);
    expect(section.match(/data-para="governo"/g)?.length).toBe(3);
  });

  it("não oferece serviços nem marcas de redes", () => {
    expect(section).not.toMatch(/Fortinet|OPNsense|pfSense|MikroTik|Ubiquiti|Cisco|Wi-Fi|VPN|firewall|perímetro|\bredes?\b/i);
  });

  it("não cita ONGs, associações, institutos nem terceiro setor", () => {
    expect(section).not.toMatch(/\bONGs?\b|associaç|instituto|terceiro setor/i);
  });
});
