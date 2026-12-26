// @contexto INDICE.md · agents/specs/foundation/70-pruebas-gate-y-sync.md
// contraste.ts — mide en el navegador el contraste de cada texto con el fondo REAL que tiene debajo: compone las capas
// translúcidas y toma los dos extremos de un degradado. En un SVG cuenta el `fill` y las formas que quedan bajo la letra. Lo deshabilitado y lo oculto no se mide.
import type { Page } from 'playwright';

/** Los textos medidos a la vista y los que no contrastan. */
export function audit(p: Page): Promise<{ measured: number; bad: string[] }> {
  return p.evaluate(() => {
    const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
    const paint = (color: string, base: number[], alpha = 1): number[] => {
      pen.globalAlpha = 1;
      pen.fillStyle = `rgb(${base})`;
      pen.fillRect(0, 0, 1, 1);
      pen.globalAlpha = alpha;
      pen.fillStyle = color;
      pen.fillRect(0, 0, 1, 1);
      return [...pen.getImageData(0, 0, 1, 1).data].slice(0, 3);
    };
    const luminance = (rgb: number[]): number => {
      const [r, g, b] = rgb.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const parentOf = (node: Element): Element | null => node.assignedSlot ?? node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
    const chain = (el: Element): Element[] => {
      const out: Element[] = [];
      for (let at: Element | null = el; at; at = parentOf(at)) out.push(at);
      return out;
    };
    const readable = (root: Document | ShadowRoot): Element[] =>
      [...root.querySelectorAll('*')].flatMap((el) => [
        ...((el.localName === 'iswc-icon' && el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && !['SCRIPT', 'STYLE', 'TITLE', 'OPTION'].includes(el.tagName) && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ? [el] : []),
        ...(el.shadowRoot ? readable(el.shadowRoot) : []),
      ]);
    // Lo que se ve detras de un elemento es lo de su padre con sus propias capas encima: se guarda por nodo.
    const memo = new Map<Element, { back: number[][]; alpha: number }>();
    const behind = (node: Element | null): { back: number[][]; alpha: number } => {
      if (!node) return { back: [[255, 255, 255], [255, 255, 255]], alpha: 1 };
      const known = memo.get(node);
      if (known) return known;
      const parent = behind(parentOf(node));
      const style = getComputedStyle(node);
      const stops = style.backgroundImage.includes('gradient(') ? style.backgroundImage.match(/(?:rgba?|oklch|oklab|color)\([^()]*\)/g) ?? [] : [];
      const back = parent.back.map((base, end) => {
        const flat = paint(style.backgroundColor, base);
        return stops.length ? paint(stops.at(end ? -1 : 0)!, flat) : flat;
      });
      const own = { back, alpha: parent.alpha * Number(style.opacity) };
      memo.set(node, own);
      return own;
    };
    // Letra dibujada: detrás tiene las formas anteriores que contienen su centro, sobre el fondo CSS del SVG.
    const behindDrawn = (el: SVGElement): { back: number[][]; alpha: number } => {
      let top = el.ownerSVGElement!;
      while (top.ownerSVGElement) top = top.ownerSVGElement;
      const opacityOf = (node: Element): number => {
        let value = 1;
        for (let at: Element | null = node; at && at !== top; at = at.parentElement) value *= Number(getComputedStyle(at).opacity);
        return value;
      };
      const box = el.getBoundingClientRect();
      const ground = behind(top);
      let back = ground.back;
      for (const shape of top.querySelectorAll<SVGGeometryElement>('rect, circle, ellipse, path, polygon')) {
        if (!(shape.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) || shape.closest('defs, clipPath, mask, marker, pattern, symbol')) continue;
        const style = getComputedStyle(shape);
        const matrix = shape.getScreenCTM();
        if (style.fill === 'none' || style.display === 'none' || style.visibility === 'hidden' || !matrix) continue;
        if (!shape.isPointInFill(new DOMPoint(box.x + box.width / 2, box.y + box.height / 2).matrixTransform(matrix.inverse()))) continue;
        const alpha = Number(style.fillOpacity) * opacityOf(shape);
        const gradient = /url\("?#([^")]+)/.exec(style.fill)?.[1];
        const stops = gradient ? [...(top.getElementById(gradient)?.querySelectorAll('stop') ?? [])].map((stop) => getComputedStyle(stop)) : [];
        back = back.map((base, end) => {
          const stop = stops.at(end ? -1 : 0);
          return stop ? paint(stop.stopColor, base, alpha * Number(stop.stopOpacity)) : gradient ? base : paint(style.fill, base, alpha);
        });
      }
      return { back, alpha: ground.alpha * opacityOf(el) * Number(getComputedStyle(el).fillOpacity) };
    };
    const ratio = (el: Element): number => {
      const drawn = el instanceof SVGElement && el.ownerSVGElement;
      const { back, alpha } = drawn ? behindDrawn(el as SVGElement) : behind(el);
      const color = drawn ? getComputedStyle(el).fill : getComputedStyle(el).color;
      return Math.min(...back.map((base) => {
        const [a, b] = [luminance(paint(color, base, alpha)), luminance(base)];
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      }));
    };
    const all = readable(document).filter((el) => {
      const box = el.getBoundingClientRect();
      return box.width > 1 && box.height > 1 && !chain(el).some((node) => node.matches(`:disabled, [disabled], [aria-disabled="true"]${el.localName === 'iswc-icon' ? '' : ', [aria-hidden="true"]'}`));
    });
    const bad = all.flatMap((el) => {
      const style = getComputedStyle(el);
      const size = parseFloat(style.fontSize);
      const minimum = el.localName === 'iswc-icon' || size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      const value = ratio(el);
      const host = (el.getRootNode() as ShadowRoot).host?.localName ?? 'página';
      return value < minimum ? [`${host} ${el.localName}.${el.className} «${(el.getAttribute('icon') ?? el.textContent!.trim()).slice(0, 24)}» ${value.toFixed(2)}`] : [];
    });
    return { measured: all.length, bad: [...new Set(bad)] };
  });
}
