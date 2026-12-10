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

  /* ---- Seção "Para quem" (ids pq-*) ---- */

  /** Cartão "Empresas": prédio comercial, painel de indicadores e selo de proteção. */
  "pq-empresas": (p) => html`
    <path d="M36 150h248" stroke="#ffffff" stroke-opacity=".14"/>
    ${glass(p, 112, 26, 76, 124, 6)}
    ${[0, 1, 2, 3, 4, 5].map((r) =>
      [0, 1, 2].map(
        (c) => html`<rect x="${122 + c * 20}" y="${38 + r * 16}" width="14" height="9" rx="1.5" fill="${(r + c) % 4 === 1 ? "url(#" + p + "-g)" : "#ffffff"}" fill-opacity="${(r + c) % 4 === 1 ? ".75" : ".08"}"/>`,
      ),
    )}
    <rect x="142" y="132" width="16" height="18" rx="1.5" fill="#ffffff" fill-opacity=".12"/>
    ${glass(p, 194, 72, 54, 78, 6)}
    ${[0, 1, 2, 3].map((r) =>
      [0, 1].map((c) => html`<rect x="${203 + c * 20}" y="${83 + r * 15}" width="14" height="8" rx="1.5" fill="#ffffff" fill-opacity="${r === 1 && c === 0 ? ".5" : ".08"}"/>`),
    )}
    <g class="fx-float">
      ${front(p, 26, 46, 76, 58, 8)}
      <rect x="36" y="56" width="24" height="3.5" rx="1.75" fill="#ffffff" fill-opacity=".4"/>
      <g fill="url(#${p}-g)">${[12, 20, 16, 26].map((h, i) => html`<rect class="fx-bar fx-d${i + 1}" x="${38 + i * 14}" y="${96 - h}" width="8" height="${h}" rx="2"/>`)}</g>
    </g>
    <g class="fx-float-b">
      <circle cx="268" cy="52" r="20" fill="${INK}" stroke="url(#${p}-g)" stroke-width="1.6"/>
      <path d="M268 40 278 44v7c0 6-4.5 10-10 12.5-5.5-2.5-10-6.5-10-12.5v-7z" fill="none" stroke="${CYAN}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="m263.5 51.5 3 3 6-6.5" fill="none" stroke="${CYAN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,

  /** Cartão "Entidades públicas": prédio público com colunas, documento aprovado e portal de serviços. */
  "pq-entidades": (p) => html`
    <path d="M36 152h248" stroke="#ffffff" stroke-opacity=".14"/>
    <path d="M100 74 160 44l60 30z" fill="url(#${p}-glass)" stroke="url(#${p}-g)" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="160" cy="62" r="5" fill="url(#${p}-g)"/>
    <rect x="102" y="74" width="116" height="10" rx="1.5" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".18"/>
    ${[0, 1, 2, 3, 4].map((i) => html`<rect x="${112 + i * 22}" y="88" width="8" height="46" rx="1.5" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".2"/>`)}
    <rect x="104" y="134" width="112" height="7" rx="1.5" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".16"/>
    <rect x="96" y="141" width="128" height="7" rx="1.5" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".16"/>
    <g class="fx-float">
      ${front(p, 26, 54, 60, 76, 8)}
      <rect x="36" y="64" width="26" height="4" rx="2" fill="url(#${p}-g)"/>
      <g fill="#ffffff" fill-opacity=".2"><rect x="36" y="74" width="40" height="3" rx="1.5"/><rect x="36" y="81" width="34" height="3" rx="1.5"/><rect x="36" y="88" width="38" height="3" rx="1.5"/></g>
      <circle cx="66" cy="112" r="9" fill="none" stroke="${CYAN}" stroke-width="1.6"/>
      <path d="m62 112 3 3 5.5-6" fill="none" stroke="${CYAN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g class="fx-float-b">
      ${front(p, 234, 42, 64, 70, 8)}
      ${dots(242, 51)}
      <path d="M234 58h64" stroke="#ffffff" stroke-opacity=".1"/>
      ${[0, 1, 2, 3].map((i) => html`<rect x="${242 + (i % 2) * 26}" y="${66 + Math.floor(i / 2) * 20}" width="22" height="14" rx="3" fill="${i === 0 ? "url(#" + p + "-g)" : "#ffffff"}" fill-opacity="${i === 0 ? ".8" : ".07"}"/>`)}
    </g>`,

  /** Infraestrutura: dois servidores replicando para o hipervisor, com máquinas virtuais em cima. */
  "pq-infra": (p) => {
    const rack = (x: number): SafeHtml => html`
      ${glass(p, x, 30, 50, 120, 8)}
      ${[0, 1, 2, 3].map(
        (i) => html`<rect x="${x + 7}" y="${40 + i * 27}" width="36" height="19" rx="4" fill="#ffffff" fill-opacity=".04" stroke="#ffffff" stroke-opacity=".1"/>
          <rect x="${x + 13}" y="${48 + i * 27}" width="16" height="3" rx="1.5" fill="#ffffff" fill-opacity=".22"/>
          <circle class="fx-blink fx-d${i + 1}" cx="${x + 36}" cy="${49.5 + i * 27}" r="2.4" fill="${i === 2 ? "#1E7BFF" : CYAN}"/>`,
      )}`;
    return html`
    ${rack(18)}
    ${rack(252)}
    <g fill="none" stroke="url(#${p}-g)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 8">
      <path class="fx-flow" d="M68 90C88 90 92 128 104 128"/>
      <path class="fx-flow" d="M252 90C232 90 228 128 216 128"/>
    </g>
    ${front(p, 96, 116, 128, 30, 8)}
    <rect x="108" y="126" width="34" height="4" rx="2" fill="${CYAN}"/>
    <rect x="148" y="126" width="22" height="4" rx="2" fill="#ffffff" fill-opacity=".25"/>
    <rect x="108" y="134" width="60" height="3" rx="1.5" fill="#ffffff" fill-opacity=".14"/>
    <circle class="fx-pulse" cx="208" cy="131" r="4" fill="${CYAN}"/>
    <g class="fx-float-b">${cube(p, 120, 84, 14, false)}</g>
    <g class="fx-float">${cube(p, 160, 72, 20, true)}</g>
    <g class="fx-float-c">${cube(p, 200, 84, 14, false)}</g>`;
  },

  /** Cibersegurança e backup: notebook protegido e cópias 3-2-1 (dois discos e uma nuvem). */
  "pq-seguranca": (p) => {
    const disk = (x: number, y: number): SafeHtml => html`
      <g fill="${INK}" fill-opacity=".9" stroke="url(#${p}-g)" stroke-width="1.6">
        <path d="M${x} ${y}v20c0 3 7 5.5 16 5.5s16-2.5 16-5.5v-20"/>
        <ellipse cx="${x + 16}" cy="${y}" rx="16" ry="5.5"/>
      </g>
      <path d="M${x} ${y + 10}c0 3 7 5.5 16 5.5s16-2.5 16-5.5" fill="none" stroke="#ffffff" stroke-opacity=".2"/>`;
    return html`
    ${glass(p, 36, 26, 156, 100, 10)}
    <rect x="46" y="36" width="136" height="80" rx="6" fill="${INK}" fill-opacity=".7"/>
    <path d="M24 132h180l-10 12H34z" fill="url(#${p}-glass)" stroke="#ffffff" stroke-opacity=".14"/>
    <g class="fx-pulse">
      <path d="M114 48 136 56v18c0 14-10 23-22 28-12-5-22-14-22-28V56z" fill="url(#${p}-glass)" stroke="url(#${p}-g)" stroke-width="1.8"/>
      <path d="m104 74 7 7 13-14" fill="none" stroke="${CYAN}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g fill="#ffffff" fill-opacity=".16"><rect x="56" y="46" width="22" height="3" rx="1.5"/><rect x="56" y="54" width="14" height="3" rx="1.5"/><rect x="150" y="100" width="22" height="3" rx="1.5"/></g>
    <g fill="none" stroke="url(#${p}-g)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 8">
      <path class="fx-flow" d="M192 62C214 62 220 40 244 40"/>
      <path class="fx-flow" d="M192 80H244"/>
      <path class="fx-flow" d="M192 98C214 98 220 126 244 126"/>
    </g>
    ${disk(248, 30)}
    ${disk(248, 72)}
    <g class="fx-float">
      <path d="M254 138a12 12 0 0 1 2-23 15 15 0 0 1 28 3 10 10 0 0 1 2 20z" fill="${INK}" stroke="url(#${p}-g)" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M270 132v-10m-4 4 4-4 4 4" fill="none" stroke="${CYAN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g font-family="IBM Plex Mono, monospace" font-size="9" fill="#ffffff" fill-opacity=".45"><text x="290" y="46">1</text><text x="290" y="88">2</text><text x="298" y="136">3</text></g>`;
  },

  /** Governança e fornecedores: contrato com checklist, medidor de SLA e lista de fornecedores. */
  "pq-governanca": (p) => html`
    ${glass(p, 30, 18, 124, 146, 10)}
    <rect x="44" y="32" width="60" height="7" rx="3.5" fill="url(#${p}-g)"/>
    <g fill="#ffffff" fill-opacity=".16"><rect x="44" y="46" width="94" height="3" rx="1.5"/><rect x="44" y="53" width="80" height="3" rx="1.5"/></g>
    ${[0, 1, 2].map(
      (i) => html`<rect x="44" y="${68 + i * 20}" width="11" height="11" rx="3" fill="none" stroke="url(#${p}-g)" stroke-width="1.4"/>
        <path class="fx-blink fx-d${i + 2}" d="m46.5 ${73.5 + i * 20} 2.5 2.5 4.5-5" fill="none" stroke="${CYAN}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="62" y="${72 + i * 20}" width="${[66, 54, 72][i]}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".22"/>`,
    )}
    <path d="M46 146c8-10 12 4 18-4s8 6 14-1 6 4 12 0" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>
    <g class="fx-float">
      ${front(p, 170, 20, 126, 78, 10)}
      <path d="M201 80a32 32 0 0 1 64 0" fill="none" stroke="#ffffff" stroke-opacity=".1" stroke-width="7" stroke-linecap="round"/>
      <path d="M201 80a32 32 0 0 1 60.4-14.8" fill="none" stroke="url(#${p}-g)" stroke-width="7" stroke-linecap="round"/>
      <path d="M233 80 252 62" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
      <circle cx="233" cy="80" r="4" fill="${CYAN}"/>
      <rect x="182" y="30" width="30" height="4" rx="2" fill="#ffffff" fill-opacity=".4"/>
      <rect x="268" y="30" width="16" height="4" rx="2" fill="${CYAN}"/>
    </g>
    <g class="fx-float-b">
      ${front(p, 178, 112, 112, 52, 10)}
      ${[0, 1, 2].map(
        (i) => html`<circle cx="192" cy="${124 + i * 14}" r="3.2" fill="${i === 1 ? "#1E7BFF" : CYAN}"/>
          <rect x="201" y="${122.5 + i * 14}" width="${[52, 40, 60][i]}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".24"/>
          <rect x="${264}" y="${122 + i * 14}" width="14" height="4" rx="2" fill="url(#${p}-g)" fill-opacity=".8"/>`,
      )}
    </g>`,

  /** Contratação pública: ETP e Termo de Referência, com a pesquisa de preços sob a lupa. */
  "pq-contratacao": (p) => html`
    ${glass(p, 62, 14, 112, 140, 10)}
    <rect x="76" y="28" width="30" height="6" rx="3" fill="#ffffff" fill-opacity=".3"/>
    <g fill="#ffffff" fill-opacity=".1"><rect x="76" y="42" width="80" height="3" rx="1.5"/><rect x="76" y="49" width="64" height="3" rx="1.5"/></g>
    <g class="fx-float-c">
      ${front(p, 104, 32, 124, 140, 10)}
      <rect x="118" y="46" width="40" height="7" rx="3.5" fill="url(#${p}-g)"/>
      <g fill="#ffffff" fill-opacity=".2"><rect x="118" y="60" width="94" height="3" rx="1.5"/><rect x="118" y="67" width="78" height="3" rx="1.5"/></g>
      <g stroke="#ffffff" stroke-opacity=".12"><rect x="118" y="80" width="96" height="62" rx="4" fill="#ffffff" fill-opacity=".02"/><path d="M118 96h96M118 111h96M118 126h96M160 80v62"/></g>
      ${[0, 1, 2, 3].map(
        (i) => html`<rect x="124" y="${86 + i * 15}" width="${[26, 30, 22, 28][i]}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".24"/>
          <rect class="fx-bar-x fx-d${i + 1}" x="166" y="${85 + i * 15}" width="${[34, 40, 26, 38][i]}" height="5" rx="2.5" fill="${i === 2 ? CYAN : "url(#" + p + "-g)"}"/>`,
      )}
      <rect x="118" y="152" width="50" height="3" rx="1.5" fill="#ffffff" fill-opacity=".16"/>
    </g>
    <g class="fx-float">
      <circle cx="232" cy="112" r="24" fill="${INK}" fill-opacity=".55" stroke="url(#${p}-g)" stroke-width="3"/>
      <circle cx="232" cy="112" r="18" fill="url(#${p}-glass)"/>
      <path d="M249 129 270 150" stroke="url(#${p}-g)" stroke-width="7" stroke-linecap="round"/>
      <path d="M222 112l7 7 12-13" fill="none" stroke="${CYAN}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    <g class="fx-float-b">
      <rect x="22" y="104" width="64" height="26" rx="13" fill="${INK}" stroke="url(#${p}-g)" stroke-opacity=".7"/>
      <text x="54" y="121" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#ffffff" fill-opacity=".8">ETP · TR</text>
    </g>`,

  /** Fiscalização de contratos: medição das entregas na linha do tempo e SLAs acompanhados. */
  "pq-fiscalizacao": (p) => html`
    ${glass(p, 22, 20, 232, 140, 12)}
    ${dots(36, 33)}
    <path d="M22 44h232" stroke="#ffffff" stroke-opacity=".08"/>
    <g stroke="#ffffff" stroke-opacity=".06"><path d="M40 70h196M40 92h196M40 114h196"/></g>
    <path d="M40 118C64 112 76 96 100 98s36-20 60-22 40-18 76-30" fill="none" stroke="url(#${p}-g)" stroke-width="2.4" stroke-linecap="round"/>
    ${[
      [100, 98],
      [160, 76],
      [236, 46],
    ].map(([x, y], i) => html`<circle class="fx-pulse fx-d${i + 1}" cx="${x}" cy="${y}" r="4.5" fill="${INK}" stroke="${CYAN}" stroke-width="2"/>`)}
    <path d="M40 140h196" stroke="#ffffff" stroke-opacity=".16" stroke-width="2"/>
    ${[0, 1, 2, 3, 4].map(
      (i) => html`<circle cx="${52 + i * 44}" cy="140" r="7" fill="${i < 3 ? "url(#" + p + "-g)" : INK}" stroke="${i < 3 ? "none" : "#ffffff"}" stroke-opacity=".3"/>
        ${i < 3 ? html`<path d="m${48.5 + i * 44} 140 2.5 2.5 4.5-5" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` : null}`,
    )}
    <circle class="fx-blink" cx="184" cy="140" r="3" fill="${CYAN}"/>
    <g class="fx-float">
      ${front(p, 214, 74, 92, 58, 10)}
      <rect x="226" y="86" width="22" height="4" rx="2" fill="#ffffff" fill-opacity=".4"/>
      <g fill="url(#${p}-g)">
        ${[14, 22, 18, 28].map((h, i) => html`<rect class="fx-bar fx-d${i + 2}" x="${228 + i * 16}" y="${122 - h}" width="9" height="${h}" rx="2.5"/>`)}
      </g>
      <path d="M281 86l3 3 6-6" fill="none" stroke="${CYAN}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </g>`,

  /** Sistemas e portais públicos: portal de serviços ao cidadão e o mesmo serviço no celular. */
  "pq-sistemas": (p) => html`
    ${glass(p, 22, 18, 214, 144, 12)}
    ${dots(36, 31)}
    <rect x="80" y="25" width="104" height="11" rx="5.5" fill="#ffffff" fill-opacity=".06"/>
    <path d="M22 42h214" stroke="#ffffff" stroke-opacity=".08"/>
    <g fill="none" stroke="url(#${p}-g)" stroke-width="1.5" stroke-linejoin="round">
      <path d="M36 62 50 54l14 8"/><path d="M39 62v12M45 62v12M55 62v12M61 62v12M35 76h30"/>
    </g>
    <rect x="74" y="56" width="70" height="7" rx="3.5" fill="#ffffff" fill-opacity=".8"/>
    <rect x="74" y="68" width="48" height="4" rx="2" fill="#ffffff" fill-opacity=".2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 36 + (i % 3) * 64;
      const y = 88 + Math.floor(i / 3) * 34;
      return html`<rect x="${x}" y="${y}" width="56" height="28" rx="6" fill="#ffffff" fill-opacity=".04" stroke="#ffffff" stroke-opacity=".1"/>
        <rect x="${x + 7}" y="${y + 8}" width="12" height="12" rx="3.5" fill="${i === 1 || i === 3 ? CYAN : "url(#" + p + "-g)"}" fill-opacity=".9"/>
        <rect x="${x + 24}" y="${y + 10}" width="${[24, 20, 26, 18, 24, 22][i]}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".3"/>
        <rect x="${x + 24}" y="${y + 16}" width="16" height="3" rx="1.5" fill="#ffffff" fill-opacity=".14"/>`;
    })}
    <g class="fx-float">
      <rect x="250" y="34" width="56" height="104" rx="11" fill="${INK}" fill-opacity=".95" stroke="url(#${p}-g)" stroke-opacity=".8"/>
      <rect x="268" y="40" width="20" height="3" rx="1.5" fill="#ffffff" fill-opacity=".3"/>
      <rect x="258" y="52" width="40" height="22" rx="5" fill="url(#${p}-g)" fill-opacity=".85"/>
      ${[0, 1, 2].map(
        (i) => html`<rect x="258" y="${82 + i * 14}" width="40" height="10" rx="3" fill="#ffffff" fill-opacity=".05" stroke="#ffffff" stroke-opacity=".1"/>
          <circle cx="264" cy="${87 + i * 14}" r="2.2" fill="${CYAN}"/><rect x="270" y="${85.5 + i * 14}" width="${[22, 16, 20][i]}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".3"/>`,
      )}
      <rect x="270" y="128" width="16" height="3" rx="1.5" fill="#ffffff" fill-opacity=".3"/>
    </g>
    <path class="fx-float-b" d="M182 120v15l4-4 3.5 7 2.6-1.3-3.5-7h6z" fill="#ffffff" stroke="${INK}" stroke-width="1"/>`,
};

/** Ilustração de um serviço; nada para ids sem desenho. */
export function solutionArt(id: string): SafeHtml | null {
  const draw = ART[id];
  if (!draw) return null;
  return html`<svg viewBox="0 0 320 180" fill="none" aria-hidden="true" focusable="false">${defs(id)}${draw(id)}</svg>`;
}
