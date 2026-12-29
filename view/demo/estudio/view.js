// @contexto INDICE.md
import { bootDiagramStudio } from '../../../dist/cdn/js/diagrams/utils/diagram-studio.min.mjs?v=gx8oj2';
await bootDiagramStudio('view');
const L = globalThis.iswcLoader;
if (L) {
  await L.cargarDeclarativos();
  await L.observar();
}
document.documentElement.setAttribute('data-app-ready', '');
