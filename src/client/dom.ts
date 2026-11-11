/** Busca um elemento pelo id e confirma o tipo em tempo de execução. */
export function byId<T extends HTMLElement>(id: string, type: new () => T): T {
  const el = document.getElementById(id);
  if (!(el instanceof type)) throw new Error(`Elemento #${id} ausente ou de tipo inesperado`);
  return el;
}

/** Campo de formulário pelo nome, com checagem de tipo. */
export function control<T extends HTMLElement>(form: HTMLFormElement, name: string, type: new () => T): T {
  const el = form.elements.namedItem(name);
  if (!(el instanceof type)) throw new Error(`Campo "${name}" ausente ou de tipo inesperado`);
  return el;
}
