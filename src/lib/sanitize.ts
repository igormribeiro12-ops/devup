/**
 * Limpeza de texto digitado pelo usuário.
 * Remove caracteres de controle e de formatação invisíveis, incluindo os de inversão
 * de direção (bidi), usados para disfarçar conteúdo ("Trojan Source").
 *
 * Os caracteres são gerados pelo código numérico de propósito: assim o próprio
 * arquivo-fonte não contém nenhum caractere invisível.
 */

const ch = (code: number): string => String.fromCharCode(code);
const span = (from: number, to: number): string => `${ch(from)}-${ch(to)}`;

/** Códigos removidos da entrada. */
export const INVISIBLE_RANGES: readonly (readonly [number, number])[] = [
  [0x0000, 0x0008], // controle C0 (exceto \t e \n)
  [0x000b, 0x000c], // tab vertical, form feed
  [0x000e, 0x001f], // controle C0
  [0x007f, 0x009f], // DEL e controle C1
  [0x200b, 0x200f], // espaços de largura zero, marcas LRM/RLM
  [0x2028, 0x202e], // separadores de linha/parágrafo e controles bidi
  [0x2060, 0x2069], // word joiner e isolamentos bidi
  [0xfeff, 0xfeff], // BOM / zero width no-break space
];

const INVISIBLE = new RegExp(`[${INVISIBLE_RANGES.map(([a, b]) => (a === b ? ch(a) : span(a, b))).join("")}]`, "g");

export function stripInvisible(value: string): string {
  return value.replace(INVISIBLE, "");
}

/** Uma linha: espaços e quebras viram um espaço só. */
export function cleanLine(value: string, max: number): string {
  return stripInvisible(value.normalize("NFC")).replace(/\s+/g, " ").trim().slice(0, max);
}

/** Texto longo: mantém quebras de linha, no máximo uma linha em branco seguida. */
export function cleanText(value: string, max: number): string {
  return stripInvisible(value.normalize("NFC").replace(/\r\n?/g, "\n"))
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

/** Máscara de telefone brasileiro: (00) 0000-0000 ou (00) 00000-0000. */
export function formatPhone(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 11);
  if (d.length === 0) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
