import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderHome } from "../src/render/home";
import { PAGES } from "../src/render/pages";

const NETWORK = /Fortinet|OPNsense|pfSense|MikroTik|Ubiquiti|Cisco|Wi-Fi|VPN|firewall|perímetro|\bredes?\b/i;
const THIRD_SECTOR = /\bONGs?\b|associaç|instituto|terceiro setor/i;

function sectionOf(body: string, id: string): string {
  const start = body.indexOf(`id="${id}"`);
  return start < 0 ? "" : body.slice(start, body.indexOf("</section>", start));
}

describe("seção Para quem da página inicial", () => {
  const section = sectionOf(renderHome().body.toString(), "para-quem");

  it("existe e tem só os dois cartões de perfil", () => {
    expect(section).not.toBe("");
    const links = [...section.matchAll(/class="profile-card" href="([^"]+)" target="_blank" rel="noopener noreferrer"/g)].map((m) => m[1]);
    expect(links).toEqual(["/para-empresas", "/para-entidades-publicas"]);
    expect(section.match(/\(abre em nova aba\)/g)?.length).toBe(2);
    expect(section).toContain(">Empresas<");
    expect(section).toContain(">Entidades públicas<");
  });

  it("não tem mais as abas de filtro", () => {
    expect(section).not.toContain("data-filter");
    expect(section).not.toContain("?para=");
  });

  it("não cita terceiro setor nem serviços de redes", () => {
    expect(section).not.toMatch(THIRD_SECTOR);
    expect(section).not.toMatch(NETWORK);
  });
});

describe.each([
  ["para-empresas.html", "/para-empresas", "Empresas"],
  ["para-entidades-publicas.html", "/para-entidades-publicas", "Entidades públicas"],
] as const)("página %s", (file, path, name) => {
  const page = PAGES[file]();
  const head = page.head.toString();
  const body = page.body.toString();

  it("tem endereço canônico, trilha e as seções do mini-site", () => {
    expect(head).toContain(`<link rel="canonical" href="https://devupsolutions.com.br${path}">`);
    expect(body).toContain(`<li aria-current="page">${name}</li>`);
    for (const id of ["desafios", "solucoes", "como-trabalhamos", "duvidas", "contato"]) {
      expect(body).toContain(`id="${id}"`);
    }
  });

  it("mostra as três categorias de soluções do perfil", () => {
    expect(body.match(/class="fit-card"/g)?.length).toBe(3);
  });

  it("não carrega a abertura animada da página inicial", () => {
    expect(body).not.toContain('id="inicio"');
  });

  it("não cita terceiro setor nem serviços de redes", () => {
    expect(body).not.toMatch(THIRD_SECTOR);
    expect(body).not.toMatch(NETWORK);
  });

  it("está no sitemap", () => {
    expect(readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8")).toContain(`https://devupsolutions.com.br${path}<`);
  });
});
