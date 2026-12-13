import{t as K,u as W}from"../../../../_chunks/chunk-7SEGXDTP.mjs";import{a as H,b as I,c as n,d as m,e as b,f as l,g as o,h as f,i as e}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as gi,emit as Y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as vi,prop as h,state as Z,watch as bi}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-reactive.min.mjs";import{html as V,repetir as R}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/plantilla.min.mjs";import{formato as ii,registrarTerminos as fi}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/localize.min.mjs";import{pedirTag as wi}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/pedir-tag.min.mjs";var X='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success);--warning: var(--iswc-warning);--danger: var(--iswc-danger)}:host{--iswc-recipe-editor-gap: .75em;--iswc-recipe-editor-radius: var(--iswc-radius-sm);display:block;container-type:inline-size}.base{display:grid;gap:var(--iswc-recipe-editor-gap)}.cabecera{display:grid;grid-template-columns:repeat(auto-fit,minmax(10em,1fr));gap:var(--iswc-recipe-editor-gap);align-items:end}.campo{min-inline-size:0}.escandallo{inline-size:100%;border-collapse:collapse;font-size:.9375em}.titulo{text-align:start;font-weight:600;font-size:1em;padding-block-end:.25em;color:var(--iswc-text-soft)}.escandallo th{text-align:start;font-weight:500;font-size:.875em;color:var(--iswc-text-soft);padding:.25em .5em .25em 0;border-block-end:.0625em solid var(--iswc-border)}.escandallo td{padding:.25em .5em .25em 0;border-block-end:.0625em solid var(--iswc-border-soft);vertical-align:middle}.insumo{font-weight:500}.unidad{color:var(--iswc-text-soft);white-space:nowrap}.subtotal{text-align:end;font-variant-numeric:tabular-nums;white-space:nowrap}.accion{inline-size:1%;white-space:nowrap}.celda-campo{min-inline-size:5em}.vacio{margin:0;font-size:.875em;color:var(--iswc-text-soft)}.vacio[hidden]{display:none}.agregar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:var(--iswc-recipe-editor-gap);align-items:end}.agregar-boton{margin-block-end:.25em}.resumen{display:grid;gap:.25em;margin:0;padding:.75em;border:.0625em solid var(--iswc-border);border-radius:var(--iswc-recipe-editor-radius);background:var(--iswc-bg-soft)}.resumen-fila{display:flex;justify-content:space-between;gap:1em}.resumen dt{color:var(--iswc-text-soft)}.resumen dd{margin:0;font-variant-numeric:tabular-nums;font-weight:600}.aviso{margin:0;font-size:.875em;color:var(--iswc-danger-text)}.aviso[hidden]{display:none}.acciones{display:flex;justify-content:flex-end}:host(:state(negativo)) [part=margen]{color:var(--iswc-danger-text)}:host(:state(empty)) .escandallo{display:none}.sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 34em){.cabecera{grid-template-columns:minmax(0,1fr)}}';Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-icon"].map(y=>wi(y)));fi("es",{recipeEditorRendimiento:"Rendimiento",recipeEditorPrecioVenta:"Precio de venta",recipeEditorInsumo:"Insumo",recipeEditorCantidad:"Cantidad",recipeEditorUnidad:"Unidad",recipeEditorCostoUnitario:"Costo unitario",recipeEditorSubtotal:"Subtotal",recipeEditorAcciones:"Acciones",recipeEditorTitulo:"Escandallo de la receta",recipeEditorVacio:"La receta todav\xEDa no tiene insumos",recipeEditorAgregar:"Agregar insumo",recipeEditorAgregarBoton:"Agregar",recipeEditorQuitar:"Quitar el insumo del escandallo",recipeEditorCostoTotal:"Costo total",recipeEditorCostoPorcion:"Costo por porci\xF3n",recipeEditorMargen:"Margen",recipeEditorPorciones:"porciones",recipeEditorSinPrecio:"Sin precio de venta no hay margen",recipeEditorMargenNegativo:"El margen es negativo: el plato se vende por debajo del costo",recipeEditorGuardar:"Guardar escandallo",recipeEditorAnunciado:(y,B,i)=>`Costo total ${String(y)}, costo por porci\xF3n ${String(B)}, margen ${String(i)}`});var z=2,Ei=1,ti,ei,ai,si,ri,oi,ni,ci,di,li,s,F,L,_,D,M,j,U,Q,E,g,$,v,t,q,mi,x,G,pi,P,S,C,J,ui,O,A,k,N,T,u,w,p,hi,c=class extends(li=vi,di=[h()],ci=[h()],ni=[h({type:"num"})],oi=[h()],ri=[h({type:"num"})],si=[h()],ai=[Z()],ei=[Z()],ti=[bi(["items","insumos"])],li){constructor(){super(...arguments);n(s,5,this);o(this,t);o(this,F,n(s,8,this,"")),n(s,11,this);o(this,L,n(s,12,this,"")),n(s,15,this);o(this,_,n(s,16,this,0)),n(s,19,this);o(this,D,n(s,20,this,"")),n(s,23,this);o(this,M,n(s,24,this,0)),n(s,27,this);o(this,j,n(s,28,this,"$")),n(s,31,this);o(this,U,n(s,32,this,[])),n(s,35,this);o(this,Q,n(s,36,this,"")),n(s,39,this);o(this,E,"");o(this,g,[]);o(this,$,"");o(this,v,[]);o(this,P,i=>{let a=Number(i.detail?.value??"");Number.isFinite(a)&&(this.rendimiento=a,e(this,t,u).call(this))});o(this,S,i=>{let a=Number(i.detail?.value??"");Number.isFinite(a)&&(this.precioVenta=a,e(this,t,u).call(this))});o(this,C,i=>{let a=e(this,t,J).call(this,i),d=Number(i.detail?.value??"");!a||!Number.isFinite(d)||(e(this,t,ui).call(this,i)==="costo"?e(this,t,O).call(this,a,"costo_unitario",d):e(this,t,O).call(this,a,"cantidad",d))});o(this,A,i=>{let a=e(this,t,J).call(this,i);a&&(this.lineas=this.lineas.filter(d=>d.id!==a),e(this,t,u).call(this))});o(this,k,i=>{this.seleccion=String(i.detail?.value??"")});o(this,N,()=>{let i=e(this,t,x).call(this).find(d=>d.id===this.seleccion);if(!i)return;let a={id:i.id,insumo_id:i.id,nombre:i.nombre,unidad:i.unidad,cantidad:0,costo_unitario:i.costo_unitario};this.lineas=[...this.lineas,a],this.seleccion="",e(this,t,u).call(this)});o(this,T,()=>{Y(this,"iswc-recipe-save",this.escandallo)})}connectedCallback(){super.connectedCallback(),e(this,t,q).call(this),e(this,t,u).call(this)}alCambiarDatos(){e(this,t,q).call(this)}get costoTotal(){return this.lineas.reduce((i,a)=>i+a.cantidad*a.costo_unitario,0)}get costoPorcion(){return this.rendimiento>0?this.costoTotal/this.rendimiento:0}get margen(){return this.precioVenta>0?this.precioVenta-this.costoPorcion:0}get margenPorcentaje(){return this.precioVenta>0?this.margen/this.precioVenta*100:0}get escandallo(){return{lineas:this.lineas.map(i=>({...i})),rendimiento:this.rendimiento,precioVenta:this.precioVenta,costoTotal:this.costoTotal,costoPorcion:this.costoPorcion,margen:this.margen,margenPorcentaje:this.margenPorcentaje}}get escandalloJson(){return JSON.stringify(this.escandallo)}render(){let i=this.lineas,a=e(this,t,pi).call(this),d=this.rendimientoLabel||this.t("recipeEditorPorciones");return V`<div class="base" part="base">
      <div class="cabecera" part="cabecera">
        <iswc-input
          class="campo"
          part="campo"
          type="number"
          inputmode="numeric"
          min="0"
          label=${this.t("recipeEditorRendimiento")}
          hint=${d}
          value=${e(this,t,w).call(this,this.rendimiento)}
          @iswc-input=${l(this,P)}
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
          value=${e(this,t,w).call(this,this.precioVenta)}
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
          ${R(i,r=>r.id,r=>V`<tr part="fila">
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
                value=${e(this,t,w).call(this,r.cantidad)}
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
                value=${e(this,t,w).call(this,r.costo_unitario)}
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
                @click=${l(this,A)}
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
          @iswc-change=${l(this,k)}
        >
          ${R(a,r=>r.id,r=>V`<iswc-option value=${r.id}>${r.nombre}</iswc-option>`)}
        </iswc-select>
        <iswc-button
          class="agregar-boton"
          part="agregar-boton"
          variant="soft"
          color="neutral"
          ?disabled=${!this.seleccion}
          @click=${l(this,N)}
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
          <dd part="margen">${e(this,t,p).call(this,this.margen)} (${e(this,t,hi).call(this,this.margenPorcentaje)} %)</dd>
        </div>
      </dl>
      <p class="aviso" part="aviso" ?hidden=${!(this.precioVenta>0)}>${this.t("recipeEditorSinPrecio")}</p>
      <p class="aviso" part="aviso" ?hidden=${this.margen>=0}>${this.t("recipeEditorMargenNegativo")}</p>
      <div class="acciones" part="acciones">
        <iswc-button class="guardar" part="guardar" variant="solid" color="primary" @click=${l(this,T)}>
          <iswc-icon slot="start" icon="mdi:content-save-outline" aria-hidden="true"></iswc-icon>
          ${this.t("recipeEditorGuardar")}
        </iswc-button>
      </div>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${this.t("recipeEditorAnunciado",e(this,t,p).call(this,this.costoTotal),e(this,t,p).call(this,this.costoPorcion),e(this,t,p).call(this,this.margen))}
      </span>
    </div>`}actualizado(){this.estado("empty",this.lineas.length===0),this.estado("negativo",this.margen<0)}};s=H(li),F=new WeakMap,L=new WeakMap,_=new WeakMap,D=new WeakMap,M=new WeakMap,j=new WeakMap,U=new WeakMap,Q=new WeakMap,E=new WeakMap,g=new WeakMap,$=new WeakMap,v=new WeakMap,t=new WeakSet,q=function(){this.lineas=e(this,t,mi).call(this),e(this,t,x).call(this)},mi=function(){if(l(this,E)===this.items)return l(this,g);f(this,E,this.items);let i=K.safeParse(e(this,t,G).call(this,this.items)),a=i.success?i.data:[];return f(this,g,a.map((d,r)=>({...d,id:d.id||d.insumo_id||`linea-${r}`}))),l(this,g)},x=function(){if(l(this,$)===this.insumos)return l(this,v);f(this,$,this.insumos);let i=W.safeParse(e(this,t,G).call(this,this.insumos));return f(this,v,i.success?i.data:[]),l(this,v)},G=function(i){if(!i)return[];try{return JSON.parse(i)}catch{return[]}},pi=function(){let i=new Set(this.lineas.map(a=>a.insumo_id).filter(Boolean));return e(this,t,x).call(this).filter(a=>!i.has(a.id))},P=new WeakMap,S=new WeakMap,C=new WeakMap,J=function(i){return i.target?.getAttribute("data-item")??""},ui=function(i){return i.target?.getAttribute("data-campo")??"cantidad"},O=function(i,a,d){this.lineas=this.lineas.map(r=>r.id===i?{...r,[a]:d}:r),e(this,t,u).call(this)},A=new WeakMap,k=new WeakMap,N=new WeakMap,T=new WeakMap,u=function(){Y(this,"iswc-recipe-change",this.escandallo)},w=function(i){return Number.isFinite(i)?String(Number(i.toFixed(z+2))):""},p=function(i){if(!Number.isFinite(i))return"";let a=ii("number",this.locale,{minimumFractionDigits:z,maximumFractionDigits:z}).format(i);return`${this.moneda} ${a}`},hi=function(i){return Number.isFinite(i)?ii("number",this.locale,{minimumFractionDigits:0,maximumFractionDigits:Ei}).format(i):""},m(s,4,"items",di,c,F),m(s,4,"insumos",ci,c,L),m(s,4,"rendimiento",ni,c,_),m(s,4,"rendimientoLabel",oi,c,D),m(s,4,"precioVenta",ri,c,M),m(s,4,"moneda",si,c,j),m(s,4,"lineas",ai,c,U),m(s,4,"seleccion",ei,c,Q),m(s,1,"alCambiarDatos",ti,c),I(s,c),b(c,"tag","iswc-recipe-editor"),b(c,"css",X),b(c,"shadowInit",{mode:"open",delegatesFocus:!0}),b(c,"deps",["iswc-button","iswc-icon"]);gi(c);
