// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * props-registro.ts — qué claves de `.props` reconoce cada tag. Lo que no está aquí se avisa.
 *
 * Al crear un componente con `props`: su schema va en `consts/schemas/componentes.schemas.ts` y se
 * registra AQUÍ con una línea. Todo setter de `props` pasa por `revisarProps`.
 */
import { avisarPropsNoIdentificadas, keysOf, installAttributeWatcher } from './zod.js';
import { IswdtAppPropsSchema, IswdtHolaPropsSchema } from '../consts/schemas/components.schemas.js';
import { PanelPropsSchema } from '../consts/schemas/panel.schemas.js';

const MAPA = new Map<string, ReadonlySet<string>>();

export function registerKeys(tag: string, esquema: { shape: object }): void {
  MAPA.set(tag, keysOf(esquema));
}

registerKeys('iswdt-app', IswdtAppPropsSchema);
registerKeys('iswdt-hola', IswdtHolaPropsSchema);
registerKeys('iswdt-panel', PanelPropsSchema);

export function reviewProps(tag: string, valor: unknown): void {
  if (!valor || typeof valor !== 'object') return;
  const claves = MAPA.get(tag);
  if (claves) avisarPropsNoIdentificadas(tag, claves, valor);
}

if (typeof document !== 'undefined') installAttributeWatcher('iswdt');
