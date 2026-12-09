/**
 * Ilustrações dos cartões de Soluções: SVG desenhado em código, no estilo da marca
 * (vidro escuro, gradiente ciano → azul da logo e brilho suave).
 *
 * Regras:
 * - Só atributos de apresentação: a CSP proíbe style inline e <style> dentro do SVG.
 * - As animações ficam em styles.css (classes fx-*) e só rodam no cartão ativo ou sob o mouse.
 * - O brilho vem de gradientes radiais, não de filtros de desfoque, que pesariam no celular.
 * - Cada SVG prefixa os próprios ids com o id do serviço: a página não pode repetir ids.
 */
import { html, type SafeHtml } from "../lib/html";

const CYAN = "#16C6FF";
const INK = "#0b1220";

function defs(p: string): SafeHtml {
  return html`
    <defs>
      <linearGradient id="${p}-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#16C6FF"/><stop offset=".55" stop-color="#1E7BFF"/><stop offset="1" stop-color="#0A3CFF"/>
      </linearGradient>
      <linearGradient id="${p}-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".10"/><stop offset="1" stop-color="#ffffff" stop-opacity=".02"/>
      </linearGradient>
      <radialGradient id="${p}-halo">
        <stop offset="0" stop-color="#1E7BFF" stop-opacity=".5"/><stop offset="1" stop-color="#1E7BFF" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
}

/** Painel de vidro: preenchimento translúcido e contorno claro. */
function glass(p: string, x: number, y: number, w: number, h: number, r = 10): SafeHtml {
  return html`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".14"/>`;
}

/** Painel sólido da frente, com contorno em gradiente. */
function front(p: string, x: number, y: number, w: number, h: number, r = 10): SafeHtml {
  return html`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${INK}" fill-opacity=".94" stroke="url(#${p}-g)" stroke-opacity=".7"/>`;
}

function dots(x: number, y: number): SafeHtml {
  return html`<g fill="#ffffff" fill-opacity=".28"><circle cx="${x}" cy="${y}" r="2.5"/><circle cx="${x + 9}" cy="${y}" r="2.5"/><circle cx="${x + 18}" cy="${y}" r="2.5"/></g>`;
}

/** Cubo isométrico: topo, lado esquerdo e lado direito. */
function cube(p: string, cx: number, cy: number, s: number, solid: boolean): SafeHtml {
  const w = s * 0.866;
  const pt = (x: number, y: number): string => `${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`;
  const top = [pt(0, -s), pt(w, -s / 2), pt(0, 0), pt(-w, -s / 2)].join(" ");
  const left = [pt(-w, -s / 2), pt(0, 0), pt(0, s), pt(-w, s / 2)].join(" ");
  const right = [pt(0, 0), pt(w, -s / 2), pt(w, s / 2), pt(0, s)].join(" ");
  if (solid) {
    return html`<g stroke="#ffffff" stroke-opacity=".28" stroke-linejoin="round">
      <polygon points="${top}" fill="${CYAN}" fill-opacity=".95"/>
      <polygon points="${left}" fill="#1E7BFF" fill-opacity=".85"/>
      <polygon points="${right}" fill="#0A3CFF" fill-opacity=".85"/>
    </g>`;
  }
  return html`<g stroke="url(#${p}-g)" stroke-linejoin="round">
    <polygon points="${top}" fill="#ffffff" fill-opacity=".10"/>
    <polygon points="${left}" fill="#ffffff" fill-opacity=".04"/>
    <polygon points="${right}" fill="#ffffff" fill-opacity=".02"/>
  </g>`;
}

const ART: Readonly<Record<string, (p: string) => SafeHtml>> = {
  /** 01 · Sistemas: painel com indicadores e gráfico, e um bloco de código à frente. */
  "servico-sistemas": (p) => html`
    <circle cx="150" cy="96" r="92" fill="url(#${p}-halo)"/>
    ${glass(p, 30, 18, 214, 140, 12)}
    ${dots(44, 31)}
    <path d="M30 42h214" stroke="#ffffff" stroke-opacity=".08"/>
    <rect x="40" y="52" width="40" height="96" rx="6" fill="#ffffff" fill-opacity=".03"/>
    <rect x="46" y="60" width="28" height="5" rx="2.5" fill="url(#${p}-g)"/>
    <g fill="#ffffff" fill-opacity=".16"><rect x="46" y="73" width="22" height="4" rx="2"/><rect x="46" y="85" width="26" height="4" rx="2"/><rect x="46" y="97" width="18" height="4" rx="2"/><rect x="46" y="109" width="24" height="4" rx="2"/></g>
    ${[90, 140, 190].map(
      (x, i) => html`<g>
        <rect x="${x}" y="52" width="44" height="28" rx="6" fill="#ffffff" fill-opacity=".04" stroke="#ffffff" stroke-opacity=".08"/>
        <rect x="${x + 7}" y="59" width="18" height="3" rx="1.5" fill="#ffffff" fill-opacity=".22"/>
        <rect x="${x + 7}" y="67" width="${[28, 22, 30][i]}" height="6" rx="3" fill="url(#${p}-g)"/>
      </g>`,
    )}
    <rect x="90" y="88" width="144" height="60" rx="6" fill="#ffffff" fill-opacity=".03"/>
    <g fill="url(#${p}-g)">
      ${[18, 28, 21, 36, 30, 42, 48].map(
        (h, i) => html`<rect class="fx-bar fx-d${i + 1}" x="${101 + i * 18}" y="${142 - h}" width="10" height="${h}" rx="3"/>`,
      )}
    </g>
    <g class="fx-float">
      ${front(p, 192, 92, 108, 72, 10)}
      <rect x="204" y="105" width="30" height="4" rx="2" fill="${CYAN}"/><rect x="239" y="105" width="22" height="4" rx="2" fill="#ffffff" fill-opacity=".28"/>
      <rect x="212" y="116" width="44" height="4" rx="2" fill="#ffffff" fill-opacity=".2"/>
      <rect x="212" y="127" width="26" height="4" rx="2" fill="#1E7BFF"/><rect x="243" y="127" width="30" height="4" rx="2" fill="#ffffff" fill-opacity=".2"/>
      <rect x="204" y="138" width="36" height="4" rx="2" fill="#ffffff" fill-opacity=".2"/>
      <rect x="204" y="149" width="16" height="4" rx="2" fill="${CYAN}"/>
      <rect class="fx-blink" x="224" y="147" width="2" height="8" fill="#ffffff"/>
    </g>`,

  /** 02 · IA: orbe central, órbitas girando e nós conectados piscando. */
  "servico-ia": (p) => html`
    <defs>
      <radialGradient id="${p}-orb" cx=".38" cy=".35" r=".75">
        <stop offset="0" stop-color="#bff1ff"/><stop offset=".35" stop-color="${CYAN}"/><stop offset=".75" stop-color="#1E7BFF"/><stop offset="1" stop-color="#0A3CFF"/>
      </radialGradient>
    </defs>
    <circle class="fx-pulse" cx="160" cy="90" r="78" fill="url(#${p}-halo)"/>
    <g stroke="#ffffff" stroke-opacity=".14">
      <path d="M160 90 72 38M160 90 250 36M160 90 64 140M160 90 258 144M160 90 160 18M160 90 160 166"/>
    </g>
    ${[
      [72, 38],
      [250, 36],
      [64, 140],
      [258, 144],
      [160, 18],
      [160, 166],
    ].map(
      ([x, y], i) => html`<circle class="fx-blink fx-d${i + 1}" cx="${x}" cy="${y}" r="4.5" fill="${INK}" stroke="url(#${p}-g)" stroke-width="2"/>`,
    )}
    <g class="fx-spin"><ellipse cx="160" cy="90" rx="80" ry="28" fill="none" stroke="url(#${p}-g)" stroke-opacity=".55"/><circle cx="240" cy="90" r="4" fill="${CYAN}"/></g>
    <g transform="rotate(60 160 90)"><g class="fx-spin-rev"><ellipse cx="160" cy="90" rx="80" ry="28" fill="none" stroke="url(#${p}-g)" stroke-opacity=".35"/><circle cx="80" cy="90" r="3" fill="#7fb0ff"/></g></g>
    <g transform="rotate(-60 160 90)"><ellipse cx="160" cy="90" rx="80" ry="28" fill="none" stroke="#ffffff" stroke-opacity=".08"/></g>
    <g class="fx-pulse">
      <circle cx="160" cy="90" r="38" fill="url(#${p}-halo)"/>
      <circle cx="160" cy="90" r="25" fill="url(#${p}-orb)"/>
      <circle cx="152" cy="82" r="7" fill="#ffffff" fill-opacity=".35"/>
    </g>`,

  /** 03 · Automação: blocos ligados a uma engrenagem central, com energia correndo nas linhas. */
  "servico-automacao": (p) => {
    const paths = ["M74 52C112 52 116 90 136 90", "M74 128C112 128 116 90 136 90", "M184 90C204 90 208 52 246 52", "M184 90C204 90 208 128 246 128"];
    return html`
    <circle cx="160" cy="90" r="80" fill="url(#${p}-halo)"/>
    <g fill="none" stroke="#ffffff" stroke-opacity=".1" stroke-width="2">${paths.map((d) => html`<path d="${d}"/>`)}</g>
    <g fill="none" stroke="url(#${p}-g)" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 10">${paths.map((d) => html`<path class="fx-flow" d="${d}"/>`)}</g>
    ${glass(p, 34, 32, 40, 40, 10)}
    <g fill="#ffffff" fill-opacity=".3"><rect x="43" y="43" width="22" height="3" rx="1.5"/><rect x="43" y="51" width="16" height="3" rx="1.5"/></g><rect x="43" y="59" width="22" height="5" rx="2.5" fill="url(#${p}-g)"/>
    ${glass(p, 34, 108, 40, 40, 10)}
    <g fill="none" stroke="url(#${p}-g)" stroke-width="1.6"><ellipse cx="54" cy="119" rx="10" ry="3.5"/><path d="M44 119v16c0 2 4.5 3.5 10 3.5s10-1.5 10-3.5v-16M44 127c0 2 4.5 3.5 10 3.5s10-1.5 10-3.5"/></g>
    ${glass(p, 246, 32, 40, 40, 10)}
    <path d="M256 52l7 7 13-14" fill="none" stroke="${CYAN}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    ${glass(p, 246, 108, 40, 40, 10)}
    <path d="M259 132v-8a7 7 0 0 1 14 0v8l3 3h-20z" fill="none" stroke="url(#${p}-g)" stroke-width="1.6" stroke-linejoin="round"/>
    <circle class="fx-blink" cx="276" cy="116" r="4" fill="${CYAN}"/>
    <circle cx="160" cy="90" r="40" fill="url(#${p}-halo)"/>
    <circle class="fx-spin" cx="160" cy="90" r="22" fill="none" stroke="url(#${p}-g)" stroke-width="8" stroke-dasharray="4.64 4"/>
    <circle cx="160" cy="90" r="15" fill="${INK}" stroke="url(#${p}-g)" stroke-width="2"/>
    <circle class="fx-pulse" cx="160" cy="90" r="5" fill="${CYAN}"/>
    <circle class="fx-spin-rev" cx="203" cy="58" r="9" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="4" stroke-dasharray="3.1 2.55"/>`;
  },

  /** 04 · Web: janela de navegador de vidro com elementos de layout flutuando. */
  "servico-sites": (p) => html`
    <circle cx="150" cy="90" r="90" fill="url(#${p}-halo)"/>
    ${glass(p, 44, 22, 206, 132, 12)}
    ${dots(58, 34)}
    <rect x="96" y="29" width="104" height="11" rx="5.5" fill="#ffffff" fill-opacity=".06"/>
    <path d="M44 46h206" stroke="#ffffff" stroke-opacity=".08"/>
    <rect x="58" y="60" width="96" height="9" rx="4.5" fill="#ffffff" fill-opacity=".85"/>
    <rect x="58" y="74" width="70" height="9" rx="4.5" fill="url(#${p}-g)"/>
    <g fill="#ffffff" fill-opacity=".16"><rect x="58" y="91" width="104" height="4" rx="2"/><rect x="58" y="100" width="82" height="4" rx="2"/></g>
    <rect x="58" y="114" width="44" height="15" rx="7.5" fill="url(#${p}-g)"/>
    <rect x="108" y="114" width="40" height="15" rx="7.5" fill="none" stroke="#ffffff" stroke-opacity=".25"/>
    ${glass(p, 170, 58, 66, 70, 8)}
    <circle cx="190" cy="78" r="6" fill="${CYAN}" fill-opacity=".8"/>
    <path d="M174 120l18-20 12 12 9-8 19 16z" fill="url(#${p}-g)" fill-opacity=".75"/>
    <g class="fx-float">
      ${front(p, 214, 10, 86, 46, 10)}
      <circle cx="231" cy="33" r="9" fill="url(#${p}-g)"/>
      <rect x="246" y="26" width="40" height="4" rx="2" fill="#ffffff" fill-opacity=".6"/><rect x="246" y="35" width="28" height="4" rx="2" fill="#ffffff" fill-opacity=".22"/>
    </g>
    <g class="fx-float-b">
      ${front(p, 14, 116, 74, 46, 10)}
      <g fill="url(#${p}-g)"><rect x="28" y="140" width="9" height="12" rx="2"/><rect x="42" y="132" width="9" height="20" rx="2"/><rect x="56" y="126" width="9" height="26" rx="2"/></g>
      <rect x="70" y="128" width="8" height="3" rx="1.5" fill="#ffffff" fill-opacity=".3"/>
    </g>
    <g class="fx-float-c">
      <rect x="232" y="124" width="70" height="24" rx="12" fill="${INK}" stroke="url(#${p}-g)" stroke-opacity=".7"/>
      <path d="M244 136l4 4 8-9" fill="none" stroke="${CYAN}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="262" y="134" width="30" height="4" rx="2" fill="#ffffff" fill-opacity=".5"/>
    </g>
    <path class="fx-float-b" d="M124 122v15l4-4 3.5 7 2.6-1.3-3.5-7h6z" fill="#ffffff" stroke="${INK}" stroke-width="1"/>`,

  /** 05 · Cibersegurança: escudo em camadas, varredura de radar e cadeado luminoso. */
  "servico-ciberseguranca": (p) => {
    const outer = "M160 30 204 46v42c0 28-19 46-44 56-25-10-44-28-44-56V46z";
    const inner = "M160 44 192 56v32c0 21-14 35-32 43-18-8-32-22-32-43V56z";
    return html`
    <defs>
      <linearGradient id="${p}-sweep" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${CYAN}" stop-opacity=".45"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${p}-scan" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${CYAN}" stop-opacity="0"/><stop offset="1" stop-color="${CYAN}" stop-opacity=".55"/>
      </linearGradient>
      <clipPath id="${p}-clip"><path d="${inner}"/></clipPath>
    </defs>
    <circle cx="160" cy="88" r="86" fill="url(#${p}-halo)"/>
    <g fill="none" stroke="#ffffff" stroke-opacity=".08"><circle cx="160" cy="88" r="76"/><circle cx="160" cy="88" r="56"/><path d="M84 88h152M160 12v152"/></g>
    <g class="fx-sweep"><circle cx="160" cy="88" r="76" fill="none"/><path d="M160 88 160 12A76 76 0 0 1 225.8 50z" fill="url(#${p}-sweep)"/></g>
    <path d="${outer}" fill="url(#${p}-glass)" stroke="url(#${p}-g)" stroke-width="1.6"/>
    <path d="${inner}" fill="${INK}" fill-opacity=".7" stroke="url(#${p}-g)" stroke-opacity=".45"/>
    <g clip-path="url(#${p}-clip)"><rect class="fx-scan" x="126" y="40" width="68" height="16" fill="url(#${p}-scan)"/></g>
    <circle cx="160" cy="96" r="26" fill="url(#${p}-halo)"/>
    <path d="M151 88v-7a9 9 0 0 1 18 0v7" fill="none" stroke="url(#${p}-g)" stroke-width="3.2" stroke-linecap="round"/>
    <rect x="146" y="87" width="28" height="22" rx="5" fill="url(#${p}-g)"/>
    <circle cx="160" cy="96" r="3" fill="${INK}"/><rect x="159" y="97" width="2" height="6" rx="1" fill="${INK}"/>
    <circle class="fx-blink fx-d2" cx="214" cy="60" r="3" fill="${CYAN}"/>
    <circle class="fx-blink fx-d5" cx="104" cy="124" r="2.5" fill="${CYAN}"/>`;
  },

  /** 06 · Soluções digitais: blocos isométricos conectados, o central flutuando. */
  "servico-sob-medida": (p) => html`
    <circle cx="160" cy="92" r="88" fill="url(#${p}-halo)"/>
    <ellipse class="fx-pulse" cx="160" cy="140" rx="44" ry="9" fill="#1E7BFF" fill-opacity=".3"/>
    <g fill="none" stroke="url(#${p}-g)" stroke-width="1.6" stroke-dasharray="3 6" stroke-linecap="round">
      <path class="fx-flow" d="M160 108C150 120 124 122 106 126"/>
      <path class="fx-flow" d="M160 108C170 120 196 122 214 126"/>
      <path class="fx-flow" d="M178 64C192 54 206 50 220 48"/>
      <path class="fx-flow" d="M142 64C128 56 112 54 98 54"/>
    </g>
    ${cube(p, 104, 120, 22, false)}
    ${cube(p, 216, 120, 22, false)}
    <g class="fx-float-b">${cube(p, 224, 46, 14, false)}</g>
    <g class="fx-float-c">${cube(p, 94, 52, 12, false)}</g>
    <g class="fx-float">${cube(p, 160, 78, 32, true)}<circle cx="160" cy="46" r="3" fill="#ffffff" fill-opacity=".8"/></g>`,
};

/** Ilustração de um serviço; nada para ids sem desenho. */
export function solutionArt(id: string): SafeHtml | null {
  const draw = ART[id];
  if (!draw) return null;
  return html`<svg viewBox="0 0 320 180" fill="none" aria-hidden="true" focusable="false">${defs(id)}${draw(id)}</svg>`;
}
