// @contexto INDICE.md · src/components/data/README.md
/**
 * ag-grid/filtros-ui-controles — Fabricas de controles del kit para los paneles. Todo control visible es
 * un iswc-*; aqui se concentra como se construye y que evento escucha cada uno.
 */
import type { WithValue } from './filters.schemas.js';
import { pedirTag } from '@jeff-aporta/iswc-base/core/pedir-tag.min.mjs';
// Los controles viven en la LIB iswc-ui (protocolo 17): se piden por tag al loader, no se importan por ruta.
void Promise.all(['iswc-input', 'iswc-select', 'iswc-option', 'iswc-checkbox', 'iswc-button'].map((t) => pedirTag(t)));
import '@jeff-aporta/iswc-base/media/icon.min.mjs';

export function create(tag: string, clase = '', texto?: string): HTMLElement {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

export function icono(nombre: string): HTMLElement {
  const el = create('iswc-icon');
  el.setAttribute('icon', nombre);
  return el;
}

/** Quita lo pendiente en cuanto se desmonte: un temporizador no cancelable por control. */
export function retardo(ms: number): (fn: () => void) => void {
  let id = 0;
  return (fn) => {
    window.clearTimeout(id);
    if (ms <= 0) {
      fn();
      return;
    }
    id = window.setTimeout(fn, ms);
  };
}

export function selectDe(opciones: Array<[string, string]>, valor: string, aria: string, alCambiar: (v: string) => void): WithValue {
  const el = create('iswc-select', 'iswc-ag-control') as WithValue;
  el.setAttribute('aria-label', aria);
  for (const [v, texto] of opciones) {
    const op = create('iswc-option', '', texto) as WithValue;
    op.setAttribute('value', v);
    el.append(op);
  }
  el.value = valor;
  el.addEventListener('iswc-change', (e) => {
    e.stopPropagation();
    alCambiar(el.value);
  });
  return el;
}

export function inputDe(p: { tipo?: string; valor?: string; placeholder?: string; aria: string; soloLectura?: boolean; limpiable?: boolean }, alEscribir: (v: string) => void): WithValue {
  const el = create('iswc-input', 'iswc-ag-control') as WithValue;
  el.setAttribute('type', p.tipo ?? 'text');
  el.setAttribute('aria-label', p.aria);
  if (p.placeholder) el.setAttribute('placeholder', p.placeholder);
  if (p.soloLectura) el.setAttribute('readonly', '');
  if (p.limpiable) el.setAttribute('clearable', '');
  el.value = p.valor ?? '';
  el.addEventListener('input', (e) => {
    e.stopPropagation();
    alEscribir(el.value);
  });
  return el;
}

export function casilla(texto: string, marca: boolean | 'mixta', alCambiar: (marcada: boolean) => void): HTMLElement {
  const el = create('iswc-checkbox', 'iswc-ag-casilla', texto);
  fijarCasilla(el, marca);
  el.addEventListener('iswc-change', (e) => {
    e.stopPropagation();
    alCambiar((e as CustomEvent<{ checked: boolean }>).detail.checked);
  });
  return el;
}

export function fijarCasilla(el: HTMLElement, marca: boolean | 'mixta'): void {
  el.toggleAttribute('checked', marca === true);
  el.toggleAttribute('indeterminate', marca === 'mixta');
}

export function buttonControl(texto: string, alClic: () => void, variante = 'text', nombreIcono?: string): HTMLElement {
  const el = create('iswc-button', 'iswc-ag-boton');
  el.setAttribute('variant', variante);
  if (nombreIcono) el.append(icono(nombreIcono));
  if (texto) el.append(texto);
  el.addEventListener('click', alClic);
  return el;
}

export function iconButton(nombreIcono: string, aria: string, alClic: () => void): HTMLElement {
  const el = create('iswc-button', 'iswc-ag-boton-icono');
  el.setAttribute('variant', 'plain');
  el.setAttribute('color', 'text');
  el.setAttribute('aria-label', aria);
  el.setAttribute('title', aria);
  el.append(icono(nombreIcono));
  el.addEventListener('click', alClic);
  return el;
}
