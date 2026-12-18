---
name: demo-componente
description: Escribir el playground .json (iswc-preview/v1) y registrar un componente en la galería de la app. Úsala al crear un componente o al cambiar su API pública.
---

# Demo de componente (`<tag>.json` + galería)

La galería (`view/demo/index.html`) es la **compartida del kit** (el shell `<iswc-doc-demo>` + la
galería del kit): la app no pinta nav, ni layout, ni playground. Solo aporta su catálogo
(`view/demo/manifest.json`), que el kit valida (Zod: la forma canónica completa es
`@iswc/component-schemas`) y monta con `<iswc-preview-component>`. Lo que no valida se avisa y no se
muestra. Contrato y ejemplo: [17-demo-compartida.md](https://raw.githubusercontent.com/Jeff-Aporta/is-webcomponents/main/skills/iswc-foundation/references/17-demo-compartida.md).

## Forma

```json
{
  "$schema": "iswc-preview/v1",
  "tag": "iswdt-x",
  "category": "<vista o 'shell'>",
  "navTitle": "X",
  "title": "&lt;iswdt-x&gt;",
  "titleHtml": false,
  "storageKey": "docs-iswdt-x",
  "styles": "<css del escenario>",
  "sections": [
    {
      "id": "intro",
      "title": "&lt;iswdt-x&gt;",
      "lede": "Una línea: qué es.",
      "blocks": [
        { "kind": "demo", "html": "<iswdt-x id=\"x\"></iswdt-x>", "target": "#x",
          "props": { },
          "controls": [ { "control": "text", "prop": "props:nombre", "label": "nombre", "default": "" } ] },
        { "kind": "html", "html": "<iswc-callout color=\"brand\"><strong slot=\"title\">Cuándo usarlo</strong>…</iswc-callout><iswc-callout color=\"warning\"><strong slot=\"title\">Cuándo no</strong>…</iswc-callout>" }
      ]
    }
  ]
}
```

## Controles

| `prop` | Efecto |
| --- | --- |
| `attr:<nombre>` | Escribe/borra el atributo (booleano = presencia) |
| `prop:<nombre>` | Asigna la propiedad JS |
| `props:<clave>` | Mezcla `{ clave: valor }` en `.props` (componentes con props) |

`control` ∈ `select` (con `options`), `text`, `boolean`, `number` (`min`, `max`, `step`).

## Reglas

- Al menos un bloque `demo` vivo con los controles de su API clave, y un bloque `html` con dos
  `iswc-callout`: «Cuándo usarlo» / «Cuándo no».
- Todo componente tiene su línea en `view/demo/manifest.json` y viceversa (`{ "tag", "file" }`, `file`
  relativo a `view/demo/`; admite `?v=<hash>`).
- **Todo componente tiene demo con playground** (≥1 bloque `demo` con `controls`); sin excepción por tamaño.
- El guardián `W-DEMO-01..04` (`deno run -A https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@<sha40>/dist/cdn/vendor-distributions/shared/tools/demo-compartida.ts`) comprueba
  que la demo está armada con el kit y que el catálogo cubre **todos** los componentes registrados.
- Componente general (sin dominio de la app): `"reuso": { "candidato": "iswc-base", "motivo": "…", "propuesta": "iswc-…" }`
  en la raíz del `.json` (`ReusoDemoSchema`); se revisan periódicamente para subirlos al kit.
- La ficha `.md` y el `.json` cuentan lo mismo: si cambias la API pública, cambian los dos.
- Cada vista tiene además su `view/demo/index.html` con las sub-piezas aisladas y datos de muestra.

Siguiente: [`nuevo-componente.md`](nuevo-componente.md) · [`nueva-vista.md`](nueva-vista.md).
