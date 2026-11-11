/**
 * Geração de HTML segura por padrão.
 *
 * Todo valor interpolado em `html\`...\`` é escapado, a menos que já seja um SafeHtml
 * (produzido por outro `html\`\`` ou, conscientemente, por `trustedHtml`).
 * Isso torna XSS por esquecimento impossível: para injetar HTML cru é preciso
 * chamar uma função com nome explícito.
 */

export class SafeHtml {
  readonly #value: string;

  private constructor(value: string) {
    this.#value = value;
  }

  /** Uso interno. Fora deste módulo, use `html` ou `trustedHtml`. */
  static fromTrusted(value: string): SafeHtml {
    return new SafeHtml(value);
  }

  toString(): string {
    return this.#value;
  }
}

export type HtmlValue = SafeHtml | string | number | boolean | null | undefined | readonly HtmlValue[];

const ESCAPES: Readonly<Record<string, string>> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
  "`": "&#96;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"'`]/g, (c) => ESCAPES[c] ?? c);
}

function render(value: HtmlValue): string {
  if (value === null || value === undefined || value === false || value === true) return "";
  if (value instanceof SafeHtml) return value.toString();
  if (Array.isArray(value)) return value.map(render).join("");
  return escapeHtml(String(value));
}

export function html(strings: TemplateStringsArray, ...values: readonly HtmlValue[]): SafeHtml {
  let out = strings[0] ?? "";
  values.forEach((value, i) => {
    out += render(value) + (strings[i + 1] ?? "");
  });
  return SafeHtml.fromTrusted(out);
}

/** Marca HTML como confiável. Só use com conteúdo escrito no código, nunca com dados externos. */
export function trustedHtml(value: string): SafeHtml {
  return SafeHtml.fromTrusted(value);
}

const ALLOWED_PROTOCOLS = new Set(["https:", "mailto:", "tel:"]);

/**
 * Garante que um href só aponte para caminhos internos ou protocolos permitidos.
 * Bloqueia `javascript:`, `data:`, `//host` e similares.
 */
export function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^(\/(?!\/)|#|\.\/)/.test(trimmed)) return trimmed;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`URL inválida: ${trimmed}`);
  }
  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new Error(`Protocolo não permitido: ${parsed.protocol}`);
  }
  return parsed.href;
}

/**
 * Serializa JSON para dentro de <script type="application/ld+json">.
 * Escapa `<`, `>`, `&` e separadores de linha Unicode para impedir que o conteúdo feche a tag.
 */
export function jsonForScript(data: unknown): SafeHtml {
  const json = JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replaceAll(String.fromCharCode(0x2028), "\\u2028")
    .replaceAll(String.fromCharCode(0x2029), "\\u2029");
  return SafeHtml.fromTrusted(json);
}
