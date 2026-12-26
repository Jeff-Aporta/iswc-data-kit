import{a as H,b as K,c as n,d as u,e as w,f as l,g as o,h as f,i as e}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as wi,emit as Z}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as fi,prop as g,state as R,watch as Ei}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-reactive.min.mjs";import{html as N,repetir as ii}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/plantilla.min.mjs";import{formato as ti,registrarTerminos as xi}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/localize.min.mjs";import{pedirTag as $i}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/pedir-tag.min.mjs";import{z as m}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/lib/zod.min.mjs";var vi=m.object({id:m.string().default(""),insumo_id:m.string().default(""),nombre:m.string().default(""),unidad:m.string().default(""),cantidad:m.number().default(0),costo_unitario:m.number().default(0)}),bi=m.object({id:m.string().min(1),nombre:m.string().default(""),unidad:m.string().default(""),costo_unitario:m.number().default(0)}),W=m.array(vi),X=m.array(bi);var Y='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success-text);--warning: var(--iswc-warning-text);--danger: var(--iswc-danger-text)}:host{--iswc-recipe-editor-gap: .75em;--iswc-recipe-editor-radius: var(--iswc-radius-sm);display:block;container-type:inline-size}.base{display:grid;gap:var(--iswc-recipe-editor-gap)}.cabecera{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:var(--iswc-recipe-editor-gap);align-items:end}.campo{min-inline-size:0}.escandallo{inline-size:100%;border-collapse:collapse;font-size:.9375em}.titulo{text-align:start;font-weight:600;font-size:1em;padding-block-end:.25em;color:var(--iswc-text-soft)}.escandallo th{text-align:start;font-weight:500;font-size:.875em;color:var(--iswc-text-soft);padding:.25em .5em .25em 0;border-block-end:.0625em solid var(--iswc-border)}.escandallo td{padding:.25em .5em .25em 0;border-block-end:.0625em solid var(--iswc-border-soft);vertical-align:middle}.insumo{font-weight:500}.unidad{color:var(--iswc-text-soft);white-space:nowrap}.subtotal{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}.accion{inline-size:1%;white-space:nowrap}.celda-campo{min-inline-size:5em}.vacio{margin:0;font-size:.875em;color:var(--iswc-text-soft)}.vacio[hidden]{display:none}.agregar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--iswc-recipe-editor-gap);align-items:end}.agregar-boton{margin-block-end:.25em}.resumen{--iswc-surface-bg: var(--iswc-bg-soft);--iswc-surface-text: oklch(from var(--iswc-surface-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-text: var(--iswc-surface-text);--iswc-text-soft: color-mix(in oklab, var(--iswc-surface-text) 72%, var(--iswc-surface-bg));--iswc-text-dim: color-mix(in oklab, var(--iswc-surface-text) 68%, var(--iswc-surface-bg));--iswc-text-page: var(--iswc-text);--iswc-text-page-soft: var(--iswc-text-soft);--iswc-text-page-dim: var(--iswc-text-dim);--iswc-control-text: oklch(from var(--iswc-control-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-brand-text: color-mix(in oklab, var(--iswc-color-brand) 45%, var(--iswc-surface-text));--iswc-success-text: color-mix(in oklab, var(--iswc-color-success) 50%, var(--iswc-surface-text));--iswc-warning-text: color-mix(in oklab, var(--iswc-color-warning) 50%, var(--iswc-surface-text));--iswc-danger-text: color-mix(in oklab, var(--iswc-color-danger) 50%, var(--iswc-surface-text));--iswc-info-text: color-mix(in oklab, var(--iswc-color-info) 50%, var(--iswc-surface-text));color:var(--iswc-surface-text);display:grid;gap:.25em;margin:0;padding:.75em;border:.0625em solid var(--iswc-border);border-radius:var(--iswc-recipe-editor-radius);background:var(--iswc-bg-soft)}.resumen-fila{display:flex;justify-content:space-between;gap:1em}.resumen dt{color:var(--iswc-text-soft)}.resumen dd{margin:0;font-variant-numeric:tabular-nums;font-weight:600}.aviso{margin:0;font-size:.875em;color:var(--iswc-danger-text)}.aviso[hidden]{display:none}.acciones{display:flex;justify-content:flex-end}:host(:state(negativo)) [part=margen]{color:var(--iswc-danger-text)}:host(:state(empty)) .escandallo{display:none}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 34em){.cabecera{grid-template-columns:minmax(0,1fr)}}';Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-icon"].map(y=>$i(y)));xi("es",{recipeEditorRendimiento:"Rendimiento",recipeEditorPrecioVenta:"Precio de venta",recipeEditorInsumo:"Insumo",recipeEditorCantidad:"Cantidad",recipeEditorUnidad:"Unidad",recipeEditorCostoUnitario:"Costo unitario",recipeEditorSubtotal:"Subtotal",recipeEditorAcciones:"Acciones",recipeEditorTitulo:"Escandallo de la receta",recipeEditorVacio:"La receta todav\xEDa no tiene insumos",recipeEditorAgregar:"Agregar insumo",recipeEditorAgregarBoton:"Agregar",recipeEditorQuitar:"Quitar el insumo del escandallo",recipeEditorCostoTotal:"Costo total",recipeEditorCostoPorcion:"Costo por porci\xF3n",recipeEditorMargen:"Margen",recipeEditorPorciones:"porciones",recipeEditorSinPrecio:"Sin precio de venta no hay margen",recipeEditorMargenNegativo:"El margen es negativo: el plato se vende por debajo del costo",recipeEditorGuardar:"Guardar escandallo",recipeEditorAnunciado:(y,B,i)=>`Costo total ${String(y)}, costo por porci\xF3n ${String(B)}, margen ${String(i)}`});var V=2,Ci=1,ei,ai,si,ri,oi,ni,ci,di,li,mi,s,_,F,j,D,M,U,I,Q,x,v,$,b,t,q,ui,P,G,pi,k,S,C,J,hi,O,L,A,T,z,h,E,p,gi,c=class extends(mi=fi,li=[g()],di=[g()],ci=[g({type:"num"})],ni=[g()],oi=[g({type:"num"})],ri=[g()],si=[R()],ai=[R()],ei=[Ei(["items","insumos"])],mi){constructor(){super(...arguments);n(s,5,this);o(this,t);o(this,_,n(s,8,this,"")),n(s,11,this);o(this,F,n(s,12,this,"")),n(s,15,this);o(this,j,n(s,16,this,0)),n(s,19,this);o(this,D,n(s,20,this,"")),n(s,23,this);o(this,M,n(s,24,this,0)),n(s,27,this);o(this,U,n(s,28,this,"$")),n(s,31,this);o(this,I,n(s,32,this,[])),n(s,35,this);o(this,Q,n(s,36,this,"")),n(s,39,this);o(this,x,"");o(this,v,[]);o(this,$,"");o(this,b,[]);o(this,k,i=>{let a=Number(i.detail?.value??"");Number.isFinite(a)&&(this.rendimiento=a,e(this,t,h).call(this))});o(this,S,i=>{let a=Number(i.detail?.value??"");Number.isFinite(a)&&(this.precioVenta=a,e(this,t,h).call(this))});o(this,C,i=>{let a=e(this,t,J).call(this,i),d=Number(i.detail?.value??"");!a||!Number.isFinite(d)||(e(this,t,hi).call(this,i)==="costo"?e(this,t,O).call(this,a,"costo_unitario",d):e(this,t,O).call(this,a,"cantidad",d))});o(this,L,i=>{let a=e(this,t,J).call(this,i);a&&(this.lineas=this.lineas.filter(d=>d.id!==a),e(this,t,h).call(this))});o(this,A,i=>{this.seleccion=String(i.detail?.value??"")});o(this,T,()=>{let i=e(this,t,P).call(this).find(d=>d.id===this.seleccion);if(!i)return;let a={id:i.id,insumo_id:i.id,nombre:i.nombre,unidad:i.unidad,cantidad:0,costo_unitario:i.costo_unitario};this.lineas=[...this.lineas,a],this.seleccion="",e(this,t,h).call(this)});o(this,z,()=>{Z(this,"iswc-recipe-save",this.escandallo)})}connectedCallback(){super.connectedCallback(),e(this,t,q).call(this),e(this,t,h).call(this)}alCambiarDatos(){e(this,t,q).call(this)}get costoTotal(){return this.lineas.reduce((i,a)=>i+a.cantidad*a.costo_unitario,0)}get costoPorcion(){return this.rendimiento>0?this.costoTotal/this.rendimiento:0}get margen(){return this.precioVenta>0?this.precioVenta-this.costoPorcion:0}get margenPorcentaje(){return this.precioVenta>0?this.margen/this.precioVenta*100:0}get escandallo(){return{lineas:this.lineas.map(i=>({...i})),rendimiento:this.rendimiento,precioVenta:this.precioVenta,costoTotal:this.costoTotal,costoPorcion:this.costoPorcion,margen:this.margen,margenPorcentaje:this.margenPorcentaje}}get escandalloJson(){return JSON.stringify(this.escandallo)}render(){let i=this.lineas,a=e(this,t,pi).call(this),d=this.rendimientoLabel||this.t("recipeEditorPorciones");return N`<div class="base" part="base">
      <div class="cabecera" part="cabecera">
        <iswc-input
          class="campo"
          part="campo"
          type="number"
          inputmode="numeric"
          min="0"
          label=${this.t("recipeEditorRendimiento")}
          hint=${d}
          value=${e(this,t,E).call(this,this.rendimiento)}
          @iswc-input=${l(this,k)}
        ></iswc-input>
        <iswc-input
          class="campo"
          part="campo"
          type="number"
          inputmode="decimal"
          min="0"
          step="0.01"
          label=${this.t("recipeEditorPrecioVenta")}
          prefix=${this.moneda}
          value=${e(this,t,E).call(this,this.precioVenta)}
          @iswc-input=${l(this,S)}
        ></iswc-input>
      </div>
      <table class="escandallo" part="escandallo">
        <caption class="titulo" part="titulo">${this.t("recipeEditorTitulo")}</caption>
        <thead>
          <tr>
            <th scope="col">${this.t("recipeEditorInsumo")}</th>
            <th scope="col">${this.t("recipeEditorCantidad")}</th>
            <th scope="col">${this.t("recipeEditorUnidad")}</th>
            <th scope="col">${this.t("recipeEditorCostoUnitario")}</th>
            <th scope="col">${this.t("recipeEditorSubtotal")}</th>
            <th scope="col"><span class="sr">${this.t("recipeEditorAcciones")}</span></th>
          </tr>
        </thead>
        <tbody>
          ${ii(i,r=>r.id,r=>N`<tr part="fila">
            <td class="celda insumo" part="celda">${r.nombre}</td>
            <td class="celda" part="celda">
              <iswc-input
                class="celda-campo"
                part="entrada"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.01"
                data-item=${r.id}
                data-campo="cantidad"
                aria-label=${this.t("recipeEditorCantidad")}
                value=${e(this,t,E).call(this,r.cantidad)}
                @iswc-input=${l(this,C)}
              ></iswc-input>
            </td>
            <td class="celda unidad" part="celda">${r.unidad}</td>
            <td class="celda" part="celda">
              <iswc-input
                class="celda-campo"
                part="entrada"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.001"
                data-item=${r.id}
                data-campo="costo"
                aria-label=${this.t("recipeEditorCostoUnitario")}
                value=${e(this,t,E).call(this,r.costo_unitario)}
                @iswc-input=${l(this,C)}
              ></iswc-input>
            </td>
            <td class="celda subtotal" part="subtotal">${e(this,t,p).call(this,r.cantidad*r.costo_unitario)}</td>
            <td class="celda accion" part="celda">
              <iswc-button
                class="quitar"
                part="quitar"
                variant="soft"
                color="neutral"
                padding="square"
                data-item=${r.id}
                aria-label=${this.t("recipeEditorQuitar")}
                title=${this.t("recipeEditorQuitar")}
                @click=${l(this,L)}
              >
                <iswc-icon slot="start" icon="mdi:close" aria-hidden="true"></iswc-icon>
              </iswc-button>
            </td>
          </tr>`)}
        </tbody>
      </table>
      <p class="vacio" part="vacio" ?hidden=${i.length>0}>${this.t("recipeEditorVacio")}</p>
      <div class="agregar" part="agregar">
        <iswc-select
          class="campo"
          part="campo"
          label=${this.t("recipeEditorAgregar")}
          value=${this.seleccion}
          @iswc-change=${l(this,A)}
        >
          ${ii(a,r=>r.id,r=>N`<iswc-option value=${r.id}>${r.nombre}</iswc-option>`)}
        </iswc-select>
        <iswc-button
          class="agregar-boton"
          part="agregar-boton"
          variant="soft"
          color="neutral"
          ?disabled=${!this.seleccion}
          @click=${l(this,T)}
        >
          <iswc-icon slot="start" icon="mdi:plus" aria-hidden="true"></iswc-icon>
          ${this.t("recipeEditorAgregarBoton")}
        </iswc-button>
      </div>
      <dl class="resumen" part="resumen">
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t("recipeEditorCostoTotal")}</dt>
          <dd part="costo-total">${e(this,t,p).call(this,this.costoTotal)}</dd>
        </div>
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t("recipeEditorCostoPorcion")}</dt>
          <dd part="costo-porcion">${e(this,t,p).call(this,this.costoPorcion)}</dd>
        </div>
        <div class="resumen-fila" part="resumen-fila">
          <dt>${this.t("recipeEditorMargen")}</dt>
          <dd part="margen">${e(this,t,p).call(this,this.margen)} (${e(this,t,gi).call(this,this.margenPorcentaje)} %)</dd>
        </div>
      </dl>
      <p class="aviso" part="aviso" ?hidden=${!(this.precioVenta>0)}>${this.t("recipeEditorSinPrecio")}</p>
      <p class="aviso" part="aviso" ?hidden=${this.margen>=0}>${this.t("recipeEditorMargenNegativo")}</p>
      <div class="acciones" part="acciones">
        <iswc-button class="guardar" part="guardar" variant="solid" color="primary" @click=${l(this,z)}>
          <iswc-icon slot="start" icon="mdi:content-save-outline" aria-hidden="true"></iswc-icon>
          ${this.t("recipeEditorGuardar")}
        </iswc-button>
      </div>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${this.t("recipeEditorAnunciado",e(this,t,p).call(this,this.costoTotal),e(this,t,p).call(this,this.costoPorcion),e(this,t,p).call(this,this.margen))}
      </span>
    </div>`}actualizado(){this.estado("empty",this.lineas.length===0),this.estado("negativo",this.margen<0)}};s=H(mi),_=new WeakMap,F=new WeakMap,j=new WeakMap,D=new WeakMap,M=new WeakMap,U=new WeakMap,I=new WeakMap,Q=new WeakMap,x=new WeakMap,v=new WeakMap,$=new WeakMap,b=new WeakMap,t=new WeakSet,q=function(){this.lineas=e(this,t,ui).call(this),e(this,t,P).call(this)},ui=function(){if(l(this,x)===this.items)return l(this,v);f(this,x,this.items);let i=W.safeParse(e(this,t,G).call(this,this.items)),a=i.success?i.data:[];return f(this,v,a.map((d,r)=>({...d,id:d.id||d.insumo_id||`linea-${r}`}))),l(this,v)},P=function(){if(l(this,$)===this.insumos)return l(this,b);f(this,$,this.insumos);let i=X.safeParse(e(this,t,G).call(this,this.insumos));return f(this,b,i.success?i.data:[]),l(this,b)},G=function(i){if(!i)return[];try{return JSON.parse(i)}catch{return[]}},pi=function(){let i=new Set(this.lineas.map(a=>a.insumo_id).filter(Boolean));return e(this,t,P).call(this).filter(a=>!i.has(a.id))},k=new WeakMap,S=new WeakMap,C=new WeakMap,J=function(i){return i.target?.getAttribute("data-item")??""},hi=function(i){return i.target?.getAttribute("data-campo")??"cantidad"},O=function(i,a,d){this.lineas=this.lineas.map(r=>r.id===i?{...r,[a]:d}:r),e(this,t,h).call(this)},L=new WeakMap,A=new WeakMap,T=new WeakMap,z=new WeakMap,h=function(){Z(this,"iswc-recipe-change",this.escandallo)},E=function(i){return Number.isFinite(i)?String(Number(i.toFixed(V+2))):""},p=function(i){if(!Number.isFinite(i))return"";let a=ti("number",this.locale,{minimumFractionDigits:V,maximumFractionDigits:V}).format(i);return`${this.moneda} ${a}`},gi=function(i){return Number.isFinite(i)?ti("number",this.locale,{minimumFractionDigits:0,maximumFractionDigits:Ci}).format(i):""},u(s,4,"items",li,c,_),u(s,4,"insumos",di,c,F),u(s,4,"rendimiento",ci,c,j),u(s,4,"rendimientoLabel",ni,c,D),u(s,4,"precioVenta",oi,c,M),u(s,4,"moneda",ri,c,U),u(s,4,"lineas",si,c,I),u(s,4,"seleccion",ai,c,Q),u(s,1,"alCambiarDatos",ei,c),K(s,c),w(c,"tag","iswc-recipe-editor"),w(c,"css",Y),w(c,"shadowInit",{mode:"open",delegatesFocus:!0}),w(c,"deps",["iswc-button","iswc-icon"]);wi(c);
