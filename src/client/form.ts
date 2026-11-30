/**
 * Formulário de orçamento.
 *
 * - Nada passa por innerHTML/outerHTML/insertAdjacentHTML; a CSP com Trusted Types
 *   bloquearia de qualquer forma.
 * - Os dados só existem no navegador: viram uma mensagem e abrem o WhatsApp.
 * - O fieldset vem desativado do HTML e só é liberado aqui. Sem JS, nada é enviado
 *   na URL por engano.
 */
import { LIMITS, leadMessage, parseLead, type LeadField, type LeadInput } from "../lib/lead";
import { formatPhone } from "../lib/sanitize";
import { whatsappLink } from "../lib/whatsapp";
import { byId, control } from "./dom";

const COOLDOWN_MS = 15_000;
const REQUIRED: readonly LeadField[] = ["nome", "whatsapp", "email", "solucao", "descricao"];

export function setupLeadForm(): void {
  const form = document.getElementById("form-orcamento");
  if (!(form instanceof HTMLFormElement)) return;

  const fieldset = form.querySelector("fieldset");
  const status = byId("form-status", HTMLDivElement);
  const counter = byId("contador-descricao", HTMLParagraphElement);
  const honeypot = control(form, "site", HTMLInputElement);

  const fields = {
    nome: control(form, "nome", HTMLInputElement),
    empresa: control(form, "empresa", HTMLInputElement),
    whatsapp: control(form, "whatsapp", HTMLInputElement),
    email: control(form, "email", HTMLInputElement),
    solucao: control(form, "solucao", HTMLSelectElement),
    descricao: control(form, "descricao", HTMLTextAreaElement),
  } satisfies Record<LeadField, HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;

  let lastSent = 0;

  function read(): LeadInput {
    return {
      nome: fields.nome.value,
      empresa: fields.empresa.value,
      whatsapp: fields.whatsapp.value,
      email: fields.email.value,
      solucao: fields.solucao.value,
      descricao: fields.descricao.value,
    };
  }

  function setError(name: LeadField, message: string | undefined): void {
    const input = fields[name];
    const box = document.getElementById(`erro-${name}`);
    if (!box) return;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      box.textContent = message;
      box.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      box.textContent = "";
      box.hidden = true;
    }
  }

  function showStatus(text: string, opts: { link?: string; isError?: boolean } = {}): void {
    status.replaceChildren(document.createTextNode(text));
    status.classList.toggle("is-error", opts.isError === true);
    if (opts.link) {
      const a = document.createElement("a");
      a.href = opts.link;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "clique aqui";
      status.append(" ", a, ".");
    }
    status.hidden = false;
  }

  function updateCounter(): void {
    counter.textContent = `${fields.descricao.value.length} / ${LIMITS.descricao}`;
  }

  fields.whatsapp.addEventListener("input", () => {
    fields.whatsapp.value = formatPhone(fields.whatsapp.value);
  });
  fields.descricao.addEventListener("input", updateCounter);

  function markValid(name: LeadField, valid: boolean): void {
    fields[name].closest(".field")?.classList.toggle("is-valid", valid);
  }

  /** Confere um campo sozinho ao sair dele, sem acusar erro em campo ainda vazio. */
  function checkField(name: LeadField): void {
    const input = fields[name];
    if (!input.value.trim()) {
      markValid(name, false);
      return;
    }
    const result = parseLead(read());
    const error = result.ok ? undefined : result.errors[name];
    setError(name, error);
    markValid(name, !error);
  }

  for (const name of REQUIRED) {
    const input = fields[name];
    input.addEventListener(input instanceof HTMLSelectElement ? "change" : "input", () => {
      if (input.hasAttribute("aria-invalid")) setError(name, undefined);
      if (input instanceof HTMLSelectElement) checkField(name);
    });
    input.addEventListener("blur", () => checkField(name));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Campo isca: invisível para pessoas, robôs costumam preencher.
    if (honeypot.value) {
      showStatus("Solicitação recebida.");
      return;
    }

    const now = Date.now();
    if (now - lastSent < COOLDOWN_MS) {
      showStatus("Aguarde alguns segundos antes de enviar de novo.", { isError: true });
      return;
    }

    const result = parseLead(read());
    if (!result.ok) {
      for (const name of REQUIRED) {
        setError(name, result.errors[name]);
        markValid(name, !result.errors[name]);
      }
      const first = REQUIRED.find((name) => result.errors[name]);
      if (first) fields[first].focus();
      return;
    }

    for (const name of REQUIRED) {
      setError(name, undefined);
      markValid(name, true);
    }
    lastSent = now;
    const link = whatsappLink(leadMessage(result.lead));
    window.open(link, "_blank", "noopener,noreferrer");
    showStatus("Abrimos o WhatsApp com a sua mensagem pronta. É só tocar em enviar. Se ele não abriu,", { link });
  });

  updateCounter();
  if (fieldset) fieldset.disabled = false;
}
