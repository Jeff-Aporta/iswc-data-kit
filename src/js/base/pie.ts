// @contexto INDICE.md
/**
 * pie.ts — el pie de las páginas de la LIB: la paleta y el modo.
 *
 * `<iswdt-page-footer class="pie-tema">` lo pone el build (`inyectarPieTema`) en TODAS las páginas de `view/`. Aquí se
 * define la etiqueta: pinta los dos controles del kit, en el DOM de la página (sin shadow). La clase viene en el HTML,
 * así que su caja se ve igual antes de que cargue este módulo.
 */
class PageFooter extends HTMLElement {
  connectedCallback(): void {
    if (this.childElementCount) return;
    this.setAttribute('role', 'contentinfo');
    this.innerHTML = '<iswc-palette-selector class="pie-tema__paleta" scope="root" aria-label="Elegir paleta"></iswc-palette-selector><iswc-theme-toggle class="pie-tema__modo" scope="root"></iswc-theme-toggle>';
  }
}
if (!customElements.get('iswdt-page-footer')) customElements.define('iswdt-page-footer', PageFooter);
