// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * estilo-diagrama.ts — el interruptor de ESTILO de los diagramas de la galería.
 *
 * La galería es la SPA del kit (`iswc-doc-demo` + `montarGaleria`): una ficha por
 * componente y un `?s=` con el estado. Este módulo añade UNA opción al shell
 * compartido: un `iswc-switch` (el del kit; no se inventa UI) en la barra de
 * herramientas que elige el estilo de los diagramas:
 *
 *   · apagado → el estilo por defecto (el que sale de los tokens de la página);
 *   · encendido → `paradigm`, el estilo de Visual Paradigm (el que antes se
 *     llamaba `insoft`; S-D7 del kit: `paradigm` es el nombre canónico).
 *
 * El interruptor manda sobre TODOS los `iswd-*` de la ficha: pone el atributo
 * `diagram-style` (o lo quita) en cada diagrama que haya en la página. El
 * `diagram-style` gana al atributo heredado `theme`, así que el cambio se ve en
 * todos los diagramas, también en los que la ficha declara con `theme`.
 *
 * El estado viaja en `?s=` como el resto (`estilo`), así que un enlace con el
 * estilo elegido abre la galería con ese estilo.
 */
import { guardarEstado, leerEstado } from './estado-galeria.js';
import { tagsDiagramas } from '../kit-tags.js';

/** El estilo de los diagramas: el de Visual Paradigm (nombre canónico, S-D7 del kit). */
const ESTILO = 'paradigm';

/** Texto del interruptor. */
const ETIQUETA = 'paradigm';

/** Texto para el `title` y el `aria-label` (el interruptor no cabe con texto largo). */
const AYUDA = 'Estilo de los diagramas: paradigm (Visual Paradigm)';

/** Selector de los tags de la app (del registro único, `kit-tags.ts`): los diagramas de las vistas. */
const SELECTOR = tagsDiagramas().join(',');

/** Los `iswd-*` que hay ahora mismo en la página (la ficha abierta). */
function diagramas(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(SELECTOR)];
}

/**
 * Aplica el estilo a todos los diagramas de la ficha. Poner el mismo valor no
 * dispara nada: el atributo solo cambia cuando cambia de verdad.
 */
function aplicarEstilo(activo: boolean): void {
  for (const el of diagramas()) {
    if (activo) el.setAttribute('diagram-style', ESTILO);
    else el.removeAttribute('diagram-style');
  }
}

/**
 * Monta el interruptor de estilo en la barra de herramientas del shell y lo
 * engancha al `?s=`. Idempotente: si ya está montado, no se monta otro.
 */
export async function montarEstiloDiagramas(): Promise<void> {
  const L = (globalThis as unknown as { iswcLoader?: { load(...tags: string[]): Promise<unknown> } }).iswcLoader;
  // El widget es del kit: se pide al loader, no se reimplementa.
  await L?.load('iswc-switch');

  const shell = document.querySelector('iswc-doc-demo');
  const tools = shell?.querySelector('.shell-tools');
  if (!tools) {
    console.warn('[iswc-diagrams] el shell no tiene barra de herramientas: el interruptor de estilo no se monta');
    return;
  }
  if (tools.querySelector('#estiloDiagrama')) return;

  const control = document.createElement('iswc-switch');
  control.id = 'estiloDiagrama';
  control.setAttribute('color', 'brand');
  control.setAttribute('label-placement', 'end');
  control.setAttribute('title', AYUDA);
  control.setAttribute('aria-label', AYUDA);
  const etiqueta = document.createElement('span');
  etiqueta.textContent = ETIQUETA;
  control.appendChild(etiqueta);

  // El estado manda: si el enlace trae estilo, el interruptor sale encendido.
  // El atributo se pone ANTES de insertarlo: así el control nace en su estado.
  let activo = leerEstado().estilo === ESTILO;
  control.toggleAttribute('checked', activo);
  tools.prepend(control);

  control.addEventListener('iswc-change', ((ev: Event) => {
    const marcado = Boolean((ev as CustomEvent<{ checked?: boolean }>).detail?.checked);
    if (marcado === activo) return;
    activo = marcado;
    aplicarEstilo(activo);
    guardarEstado({ estilo: activo ? ESTILO : undefined });
  }) as EventListener);

  // Cambiar de ficha crea diagramas nuevos (sin estilo): se reaplica el activo.
  document.addEventListener('iswc-preview-ready', () => aplicarEstilo(activo));

  aplicarEstilo(activo);
}
