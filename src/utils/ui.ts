export const en = document.documentElement.lang === 'en';
export const t = (zh: string, eng: string) => (en ? eng : zh);
export const dialog = document.querySelector('dialog')!;
export const body = document.getElementById('body')!;
export const actions = document.getElementById('actions')!;

export function element<K extends keyof HTMLElementTagNameMap>(tag: K, label = '', cls = '') {
  const node = document.createElement(tag);
  node.textContent = label;
  node.className = cls;
  return node;
}
export function button(label: string, fn: () => void, cls = '') {
  const b = element('button', label, cls);
  b.onclick = fn;
  return b;
}

export function modal(title: string) {
  document.getElementById('modal-title')!.textContent = title;
  body.replaceChildren();
  actions.replaceChildren();
  dialog.showModal();
  body.scrollTop = 0;
}
