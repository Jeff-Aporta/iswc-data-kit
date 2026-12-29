// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * props-registro.ts — qué claves de `.props` reconoce cada tag. Lo que no está aquí se avisa.
 *
 * Al crear un componente con `props`: su schema va en `consts/schemas/componentes.schemas.ts` y se
 * registra AQUÍ con una línea. Quien avisa es `Componente`, del núcleo; el módulo del componente importa este.
 */
import { instalarVigilanciaAtributos, registrarClaves } from '@jeff-aporta/iswc-base/core/componente.min.mjs';
import { IswdtAppPropsSchema, IswdtHolaPropsSchema } from '../consts/schemas/componentes.schemas.js';
import { PanelPropsSchema } from '../consts/schemas/panel.schemas.js';

registrarClaves('iswdt-app', IswdtAppPropsSchema);
registrarClaves('iswdt-hola', IswdtHolaPropsSchema);
registrarClaves('iswdt-panel', PanelPropsSchema);

instalarVigilanciaAtributos('iswdt');
