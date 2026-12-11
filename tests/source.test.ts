/**
 * Garante que nenhum arquivo do projeto tenha caracteres invisíveis ou de controle bidi.
 * Eles permitem esconder código malicioso que parece inofensivo no editor ("Trojan Source").
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { INVISIBLE_RANGES } from "../src/lib/sanitize";

const root = fileURLToPath(new URL("..", import.meta.url));
const SCAN = ["src", "tests", "public", "index.html", "politica-de-privacidade.html", "termos-de-uso.html", "404.html", "vite.config.ts", "vercel.json", "package.json", "tsconfig.json"];
const TEXT = /\.(ts|html|css|json|txt|xml|svg|php)$/;

function files(path: string): string[] {
  if (statSync(path).isDirectory()) return readdirSync(path).flatMap((name) => files(join(path, name)));
  return TEXT.test(path) ? [path] : [];
}

function invisibleIn(text: string): string[] {
  const found: string[] = [];
  for (const chr of text) {
    const code = chr.codePointAt(0) ?? 0;
    if (INVISIBLE_RANGES.some(([a, b]) => code >= a && code <= b)) found.push(`U+${code.toString(16).toUpperCase().padStart(4, "0")}`);
  }
  return found;
}

describe("código-fonte", () => {
  const all = SCAN.flatMap((p) => files(join(root, p)));

  it("encontrou arquivos para verificar", () => {
    expect(all.length > 10).toBe(true);
  });

  it.each(all.map((f) => relative(root, f)))("%s não tem caracteres invisíveis", (file) => {
    expect(invisibleIn(readFileSync(join(root, file), "utf8"))).toEqual([]);
  });
});
