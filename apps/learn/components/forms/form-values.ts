/** Reads a text input's value from a form by name, trimmed. */
export function field(form: HTMLFormElement, name: string): string {
  return rawField(form, name).trim();
}

/** Reads an input's value exactly as typed (for passwords). */
export function rawField(form: HTMLFormElement, name: string): string {
  const el = form.elements.namedItem(name);
  return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement
    ? el.value
    : "";
}
