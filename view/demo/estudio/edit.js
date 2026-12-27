// @contexto INDICE.md
import { bootDiagramStudio } from '../../../dist/cdn/js/diagrams/utils/diagram-studio.min.mjs?v=0zo0n1';
await bootDiagramStudio('edit');
const L = globalThis.iswcLoader;
if (L) {
  await L.cargarDeclarativos();
  await L.observar();
}
document.documentElement.setAttribute('data-app-ready', '');
