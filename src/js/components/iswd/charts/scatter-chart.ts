// @contexto INDICE.md · src/js/components/iswd/charts/scatter-chart.md
import './chart.js';
import { drawScatterMarks } from './utils/marks-cartesian.js';

(() => {
  window.__isDefineTypedChart?.('iswc-scatter-chart', 'scatter', drawScatterMarks);
})();
