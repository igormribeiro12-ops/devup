import { describe, expect, it } from "vitest";
import { escapeHtml, html, jsonForScript, safeUrl, trustedHtml } from "../src/lib/html";

describe("html``", () => {
  it("escapa valores interpolados", () => {
    const evil = `<img src=x onerror="alert(1)">`;
    expect(html`<p>${evil}</p>`.toString()).toBe("<p>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</p>");
  });

  it("escapa aspas para não sair de atributos", () => {
    const out = html`<a title="${`" onmouseover="alert(1)`}">x</a>`.toString();
    expect(out).not.toContain(`" onmouseover`);
  });

  it("não escapa de novo o que já é SafeHtml", () => {
    expect(html`<div>${html`<b>${"a&b"}</b>`}</div>`.toString()).toBe("<div><b>a&amp;b</b></div>");
  });

  it("junta listas e ignora null/undefined/booleanos", () => {
    expect(html`${["<", ">"]}${null}${undefined}${false}${true}`.toString()).toBe("&lt;&gt;");
  });

  it("uma string comum nunca vira HTML confiável", () => {
    const fake = { toString: () => "<script>" } as unknown as string;
    expect(html`${fake}`.toString()).toBe("&lt;script&gt;");
    expect(trustedHtml("<b>").toString()).toBe("<b>");
  });

  it("escapeHtml cobre os caracteres perigosos", () => {
    expect(escapeHtml(`&<>"'\``)).toBe("&amp;&lt;&gt;&quot;&#39;&#96;");
  });
});

describe("safeUrl", () => {
  it.each(["/", "/politica-de-privacidade", "#contato", "https://wa.me/5594991067008?text=oi", "mailto:a@b.com"])(
    "aceita %s",
    (url) => expect(() => safeUrl(url)).not.toThrow(),
  );

  it.each(["javascript:alert(1)", " JaVaScRiPt:alert(1)", "data:text/html,<script>", "//evil.com", "http://evil.com", "vbscript:x"])(
    "bloqueia %s",
    (url) => expect(() => safeUrl(url)).toThrow(),
  );
});

describe("jsonForScript", () => {
  it("impede fechar a tag <script> por dentro do JSON", () => {
    const out = jsonForScript({ x: "</script><script>alert(1)</script>" }).toString();
    expect(out).not.toMatch(/<\/script/i);
    expect(JSON.parse(out)).toEqual({ x: "</script><script>alert(1)</script>" });
  });
});
