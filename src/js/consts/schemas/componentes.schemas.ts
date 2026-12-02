// @contexto INDICE.md · skills/iswc-foundation/SKILL.md
/**
 * componentes.schemas.ts — forma de las `props` de cada componente y tipos auxiliares de la base.
 *
 * Regla: los tipos salen de `z.infer<>`; no hay `type`/`interface` sueltos fuera de `*.schemas.ts`.
 * Datos que vienen de fuera (API, URL, almacenamiento) se PARSEAN con su schema (`safeParse`),
 * nunca se castean con `as`.
 */
import { z } from '../../base/zod.js';

/** `<iswdt-app>`: el shell. Recibe la vista activa. */
export const IswdtAppPropsSchema = z.object({
  vista: z.string().default('hola'),
});
export type IswdtAppProps = z.infer<typeof IswdtAppPropsSchema>;

/** `<iswdt-hola>`: pantalla de bienvenida. `modal` abre/cierra el modal. */
export const IswdtHolaPropsSchema = z.object({
  modal: z.boolean().default(false),
});
export type IswdtHolaProps = z.infer<typeof IswdtHolaPropsSchema>;

/** Tarjeta de la portada (dominio de la vista `hola`). */
export const CaracteristicaSchema = z.object({ icono: z.string(), titulo: z.string().min(1), texto: z.string().min(1) });
export type Caracteristica = z.infer<typeof CaracteristicaSchema>;

/** Comando para empezar, con su propósito. */
export const PasoInicioSchema = z.object({ comando: z.string().min(1), para: z.string().min(1) });
export type PasoInicio = z.infer<typeof PasoInicioSchema>;

/** Base (`componente.ts`): atributos e hijos del helper `el()`. */
export type Atributos = Record<string, unknown>;
export type Hijos = Array<Node | string | null | undefined> | Node | string | null | undefined;
