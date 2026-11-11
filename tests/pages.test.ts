import { describe, expect, it } from "vitest";
import { PAGES } from "../src/render/pages";

const rendered = Object.entries(PAGES).map(([file, render]) => {
  const page = render();
  return [file, `${page.head.toString()}${page.body.toString()}`] as const;
});

describe.each(rendered)("%s", (_file, source) => {
  it("não tem script inline executável (só JSON-LD)", () => {
    const scripts = source.match(/<script\b[^>]*>/gi) ?? [];
    for (const tag of scripts) expect(tag).toContain('type="application/ld+json"');
  });

  it("não tem handlers inline nem estilos inline (a CSP bloquearia)", () => {
    expect(source).not.toMatch(/\son[a-z]+\s*=/i);
    expect(source).not.toMatch(/\sstyle\s*=/i);
  });

  it("não usa javascript: em links", () => {
    expect(source).not.toMatch(/href\s*=\s*"\s*javascript:/i);
  });

  it("todo link que abre nova aba tem noopener e noreferrer", () => {
    const blank = source.match(/<a\b[^>]*target="_blank"[^>]*>/gi) ?? [];
    for (const tag of blank) expect(tag).toContain('rel="noopener noreferrer"');
  });

  it("não carrega nada de outros domínios", () => {
    const loads = source.match(/\b(?:src|srcset)="([^"]+)"|<link\b[^>]*href="([^"]+)"/gi) ?? [];
    for (const attr of loads) {
      if (/rel="canonical"/.test(attr)) continue;
      expect(attr).not.toMatch(/https?:\/\//);
    }
  });

  it("todo id é único", () => {
    const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
