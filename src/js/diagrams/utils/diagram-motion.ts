// @contexto INDICE.md · agents/tests/diagramas/README.md
/**
 * diagram-motion.ts — la tortuga de puntos EMBEBIDA en el SVG (SMIL), común a todos los diagramas.
 *
 * La tortuga interactiva (`PathTurtle`, con play/pausa/paso) es JS y solo vive en el visor (`color="viewer"`).
 * Esta es la otra: un punto que recorre las aristas EN ORDEN, una tras otra, en bucle, con
 * `<animateMotion>` + `<animate>` dentro del propio `<svg>`. Por eso:
 *   - anima el diagrama montado por componente SIN pedirlo (default; `animate="off"` la apaga);
 *   - viaja con el SVG exportado: un `<img src="x.svg">` en un .md también se mueve.
 *
 * Reposo limpio: el punto nace con `opacity="0"` y la capa lleva la clase `iswc-flow__dots`, así el PNG
 * (captura estática, que quita esa clase y todo `<animate*>`) sale sin ella.
 */
import { flujoActivo } from './diagram-layout.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Medidas de la tortuga embebida. */
export const TORTUGA = {
  /** Velocidad de recorrido (px/s) y duración mínima de un tramo (s). */
  velocidad: 160,
  minTramo: 0.6,
  /** Pausa al final del ciclo antes de repetir (s). */
  pausa: 1,
  /** Tope del ciclo (s): un diagrama enorme no hace un ciclo eterno. */
  maxCiclo: 60,
  /** Radio del punto. */
  radio: 5,
} as const;

/** Selector de los rieles que recorre la tortuga, en el orden del DOM (el de los pasos). */
export const SELECTOR_RIELES = '.seq-msg-path, .flow-edge__path, .er-rel__path, .cd-edge__path, .cls-rel__path, .block-edge__path';

/** Anillo de reposo para quitar una tortuga previa antes de sembrar otra. */
const CLASE = 'iswc-turtle-smil';

function largo(p: SVGGeometryElement): number {
  try { return p.getTotalLength(); } catch { return 0; }
}

/**
 * Siembra la tortuga de puntos en `svg` sobre los rieles que traiga (`selector`). No hace nada si el host
 * no permite animación, si el visor está activo (ahí manda la tortuga interactiva) o si no hay rieles.
 * Devuelve la capa creada (o `null`).
 */
export function sembrarTortuga(svg: SVGElement, host: Element, selector: string = SELECTOR_RIELES): SVGGElement | null {
  svg.querySelectorAll(`.${CLASE}`).forEach((n) => n.remove());
  if (!flujoActivo(host)) return null;
  if (host.getAttribute('color') === 'viewer') return null;
  const t = host.getAttribute('turtle');
  if (t === 'off' || t === 'false') return null;
  const rieles = [...svg.querySelectorAll<SVGGeometryElement>(selector)]
    .filter((p) => !p.closest('defs') && p.getAttribute('d'));
  if (!rieles.length) return null;

  const tramos = rieles.map((p) => {
    const l = largo(p);
    return { d: p.getAttribute('d')!, dur: Math.max(TORTUGA.minTramo, l / TORTUGA.velocidad) };
  });
  let total = tramos.reduce((a, b) => a + b.dur, 0);
  // Por encima del tope los tramos se aceleran en proporción (el ciclo cabe en `maxCiclo`).
  const k = total > TORTUGA.maxCiclo ? TORTUGA.maxCiclo / total : 1;
  for (const r of tramos) r.dur *= k;
  total *= k;
  const ciclo = total + TORTUGA.pausa;

  // Color CONCRETO (no `var()`): el SVG exportado se abre en un `<img>` sin los tokens del host.
  const color = host.getAttribute('turtle-color') || getComputedStyle(host).getPropertyValue('--iswc-accent').trim() || '#4f46e5';
  const capa = document.createElementNS(SVG_NS, 'g');
  capa.setAttribute('class', `${CLASE} iswc-flow__dots`);
  capa.setAttribute('pointer-events', 'none');
  capa.setAttribute('aria-hidden', 'true');

  let t0 = 0;
  for (const r of tramos) {
    const a = t0 / ciclo;
    const b = (t0 + r.dur) / ciclo;
    t0 += r.dur;
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('r', String(TORTUGA.radio));
    c.setAttribute('fill', color);
    c.setAttribute('stroke', '#fff');
    c.setAttribute('stroke-width', '1.5');
    // Reposo: invisible. Solo se ve dentro de su tramo del ciclo (discreto).
    c.setAttribute('opacity', '0');
    const vis = document.createElementNS(SVG_NS, 'animate');
    vis.setAttribute('attributeName', 'opacity');
    vis.setAttribute('calcMode', 'discrete');
    vis.setAttribute('values', '0;1;0;0');
    vis.setAttribute('keyTimes', `0;${a.toFixed(5)};${b.toFixed(5)};1`);
    vis.setAttribute('dur', `${ciclo.toFixed(3)}s`);
    vis.setAttribute('repeatCount', 'indefinite');
    c.appendChild(vis);
    const mov = document.createElementNS(SVG_NS, 'animateMotion');
    mov.setAttribute('path', r.d);
    mov.setAttribute('dur', `${ciclo.toFixed(3)}s`);
    mov.setAttribute('repeatCount', 'indefinite');
    mov.setAttribute('calcMode', 'linear');
    mov.setAttribute('keyPoints', '0;0;1;1');
    mov.setAttribute('keyTimes', `0;${a.toFixed(5)};${b.toFixed(5)};1`);
    c.appendChild(mov);
    capa.appendChild(c);
  }
  svg.appendChild(capa);
  return capa;
}
