// @contexto INDICE.md
import { bootDiagramStudio } from '../../../dist/cdn/js/diagrams/utils/diagram-studio.min.mjs?v=mk5jfq';
await bootDiagramStudio('edit');
const L = globalThis.iswcLoader;
if (L) {
  await L.cargarDeclarativos();
  await L.observar();
}
document.documentElement.setAttribute('data-app-ready', '');
