import{a as te,b as ie}from"../../../../_chunks/chunk-CKW3ZPXF.mjs";import{a as X,b as ee,c,d as u,e as D,f as h,g as n,h as m,i as d}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ze,emit as ne}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Ae,prop as S,state as L}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/core/iswc-reactive.min.mjs";import{html as _,repetir as N}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as Ne}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/core/localize.min.mjs";import{pedirTag as Ce}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/core/pedir-tag.min.mjs";import{z as o}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@89d097f1f3a326c3be5185c4f0fea00ad486df90/dist/cdn/lib/zod.min.mjs";var Te=o.object({id:o.string().min(1),insumo_id:o.string().default(""),insumo:o.string().default(""),cantidad:o.number().default(0),unidad:o.string().default(""),precio:o.number().default(0)}),ae=o.array(Te),Fe=o.object({linea_id:o.string().default(""),bodega_id:o.string().min(1),bodega:o.string().default(""),insumo_id:o.string().default(""),insumo:o.string().default(""),cantidad:o.number().default(0),unidad:o.string().default("")}),se=o.array(Fe),re=o.object({id:o.string().default(""),bodega_id:o.string().default(""),bodega:o.string().default(""),insumo_id:o.string().default(""),insumo:o.string().default(""),anterior:o.number().default(0),ingreso:o.number().default(0),cantidad:o.number().default(0),unidad:o.string().default(""),minimo:o.number().default(0)});var oe='@charset "UTF-8";:host{display:block;container-type:inline-size;font-family:var(--iswc-sans, inherit);color:var(--iswc-text)}:host([hidden]){display:none!important}.base{display:grid;gap:1em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.subtitulo{margin:0 0 .25em;font-size:.8125em;font-weight:600;color:var(--iswc-text-soft)}.datos{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:.5em}.campo{min-inline-size:0}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-cantidad,.celda-repartido,.celda-falta,.celda-antes,.celda-entra,.celda-despues,.celda-asignar{font-variant-numeric:tabular-nums}.celda-asignar{display:flex;flex-wrap:wrap;gap:.25em;align-items:end}.reparto-lista{display:grid;gap:.25em;margin:0;padding:0;list-style:none;font-size:.875em}.reparto-linea{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto auto;gap:.5em;align-items:center}.reparto-cantidad{font-variant-numeric:tabular-nums;font-weight:600}.quitar{padding:0;border:0;background:transparent;color:inherit;font:inherit;display:inline-flex;align-items:center;justify-content:center;inline-size:1.5em;block-size:1.5em;border-radius:var(--iswc-radius-sm);color:var(--iswc-text-soft);cursor:pointer}.quitar:hover{--iswc-surface-bg: var(--iswc-control-bg-hover, transparent);--iswc-surface-text: oklch(from var(--iswc-surface-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-text: var(--iswc-surface-text);--iswc-text-soft: color-mix(in oklab, var(--iswc-surface-text) 72%, var(--iswc-surface-bg));--iswc-text-dim: color-mix(in oklab, var(--iswc-surface-text) 68%, var(--iswc-surface-bg));--iswc-text-page: var(--iswc-text);--iswc-text-page-soft: var(--iswc-text-soft);--iswc-text-page-dim: var(--iswc-text-dim);--iswc-control-text: oklch(from var(--iswc-control-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-brand-text: color-mix(in oklab, var(--iswc-color-brand) 40%, var(--iswc-surface-text));--iswc-success-text: color-mix(in oklab, var(--iswc-color-success) 42%, var(--iswc-surface-text));--iswc-warning-text: color-mix(in oklab, var(--iswc-color-warning) 42%, var(--iswc-surface-text));--iswc-danger-text: color-mix(in oklab, var(--iswc-color-danger) 42%, var(--iswc-surface-text));--iswc-info-text: color-mix(in oklab, var(--iswc-color-info) 42%, var(--iswc-surface-text));color:var(--iswc-surface-text);color:var(--iswc-text);background:var(--iswc-control-bg-hover, transparent)}.quitar:focus-visible{outline:.125em solid var(--iswc-brand-text);outline-offset:.0625em}.acciones{display:flex;flex-wrap:wrap;gap:.5em;align-items:center}.total{margin:0;font-weight:600;font-variant-numeric:tabular-nums}.error{margin:0;font-size:.875em;color:var(--iswc-danger-text)}.error[hidden]{display:none}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 48em){.reparto-linea{grid-template-columns:minmax(0,1fr) auto auto}}';Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-icon"].map(g=>Ce(g)));Ne("es",{receivingSheetTitle:"Ingreso de mercader\xEDa",receivingSheetSupplier:"Proveedor",receivingSheetNumber:"Factura",receivingSheetDate:"Fecha",receivingSheetItem:"Insumo",receivingSheetAmount:"Cantidad",receivingSheetPrice:"Precio unitario",receivingSheetWarehouse:"Bodega",receivingSheetAssigned:"Repartido",receivingSheetPending:"Falta",receivingSheetAssign:"Asignar",receivingSheetRemove:(g,v)=>`Quitar ${String(g)} de ${String(v)}`,receivingSheetClear:"Vaciar el reparto",receivingSheetRegister:"Registrar ingreso",receivingSheetLinesTitle:"L\xEDneas de la factura",receivingSheetDistributionTitle:"Reparto entre bodegas",receivingSheetStockTitle:"Stock despu\xE9s del ingreso",receivingSheetEmptyLines:"La factura no tiene l\xEDneas",receivingSheetEmptyDistribution:"Todav\xEDa no has repartido ninguna l\xEDnea",receivingSheetEmptyStock:"No hay existencias que actualizar",receivingSheetBefore:"Antes",receivingSheetIn:"Entra",receivingSheetAfter:"Despu\xE9s",receivingSheetTotal:"Total",receivingSheetNoWarehouse:"Elige la bodega que recibe la l\xEDnea",receivingSheetNoAmount:"La cantidad a repartir debe ser mayor que cero",receivingSheetTooMuch:"La cantidad supera lo que falta por repartir",receivingSheetPendingLines:g=>`Hay ${String(g)} l\xEDneas sin repartir por completo`,receivingSheetNoLines:"La factura no tiene l\xEDneas",receivingSheetRegistered:(g,v)=>`Ingreso registrado: ${String(g)} l\xEDneas en ${String(v)} bodegas`,receivingSheetAssignedLine:(g,v)=>`${String(g)} a ${String(v)}`});var ce=2,Re=()=>{let g=new Date,v=String(g.getMonth()+1).padStart(2,"0"),e=String(g.getDate()).padStart(2,"0");return`${String(g.getFullYear())}-${v}-${e}`},I=1e-6,de,le,he,ge,ue,pe,me,ve,be,fe,Se,we,$e,a,W,M,O,Z,H,J,Q,U,V,Y,G,K,T,k,F,y,z,E,w,s,xe,ke,ye,C,R,B,P,Ee,De,Le,_e,q,j,x,p,l=class extends($e=Ae,we=[S()],Se=[S()],fe=[S()],be=[S()],ve=[S()],me=[S()],pe=[S()],ue=[L()],ge=[L()],he=[L()],le=[L()],de=[L()],$e){constructor(){super(...arguments);n(this,s);n(this,W,c(a,8,this,"")),c(a,11,this);n(this,M,c(a,12,this,"")),c(a,15,this);n(this,O,c(a,16,this,"")),c(a,19,this);n(this,Z,c(a,20,this,"")),c(a,23,this);n(this,H,c(a,24,this,"")),c(a,27,this);n(this,J,c(a,28,this,"")),c(a,31,this);n(this,Q,c(a,32,this,"$")),c(a,35,this);n(this,U,c(a,36,this,{})),c(a,39,this);n(this,V,c(a,40,this,{})),c(a,43,this);n(this,Y,c(a,44,this,{})),c(a,47,this);n(this,G,c(a,48,this,"")),c(a,51,this);n(this,K,c(a,52,this,"")),c(a,55,this);n(this,T,"");n(this,k,[]);n(this,F,"");n(this,y,[]);n(this,z,"");n(this,E,[]);n(this,w,{});n(this,R,e=>{this.proveedor=String(e.detail?.value??""),this.error=""});n(this,B,e=>{this.numero=String(e.detail?.value??""),this.error=""});n(this,P,e=>{this.fecha=String(e.detail?.value??""),this.error=""});n(this,q,()=>{this.reparto={},this.bodegaElegida={},this.cantidadElegida={},m(this,w,{}),this.error="",this.anuncio=""});n(this,j,()=>{if(!this.lineasDatos.length){d(this,s,x).call(this,this.t("receivingSheetNoLines"));return}if(!this.completo){d(this,s,x).call(this,this.t("receivingSheetPendingLines",String(this.pendientes)));return}let e=this.repartos,t=this.stockIngresado;this.error="",ne(this,"iswc-receiving-sheet-receive",{proveedor:this.proveedor,numero:this.numero,fecha:this.fecha,total:this.total,lineas:this.lineasDatos.map(i=>({...i})),reparto:e,stock:t}),this.reparto={},this.bodegaElegida={},this.cantidadElegida={},m(this,w,{});let r=new Set(e.map(i=>i.bodega_id)).size;this.anuncio=this.t("receivingSheetRegistered",String(e.length),String(r))})}get lineasDatos(){return h(this,T)===this.lineas?h(this,k):(m(this,T,this.lineas),m(this,k,d(this,s,C).call(this,this.lineas,ae)),h(this,k))}get bodegasDatos(){return h(this,F)===this.bodegas?h(this,y):(m(this,F,this.bodegas),m(this,y,d(this,s,C).call(this,this.bodegas,te)),h(this,y))}get stockDatos(){return h(this,z)===this.stock?h(this,E):(m(this,z,this.stock),m(this,E,d(this,s,C).call(this,this.stock,ie)),h(this,E))}get total(){return this.lineasDatos.reduce((e,t)=>e+t.cantidad*t.precio,0)}get repartos(){let e=[];for(let t of this.lineasDatos){let r=this.reparto[t.id]??{};for(let[i,b]of Object.entries(r)){if(b<=0)continue;let f=this.bodegasDatos.find($=>$.id===i);e.push({linea_id:t.id,bodega_id:i,bodega:f?.nombre??i,insumo_id:t.insumo_id,insumo:t.insumo,cantidad:b,unidad:t.unidad})}}return se.parse(e)}get stockIngresado(){let e=this.stockDatos.map(t=>({id:t.id,bodega_id:t.bodega_id,bodega:this.bodegasDatos.find(r=>r.id===t.bodega_id)?.nombre??t.bodega_id,insumo_id:t.insumo_id,insumo:t.insumo,anterior:t.cantidad,ingreso:0,cantidad:t.cantidad,unidad:t.unidad,minimo:t.minimo}));for(let t of this.repartos){let r=e.find(i=>i.bodega_id===t.bodega_id&&i.insumo_id===t.insumo_id);r||(r={id:`s-${t.bodega_id}-${t.insumo_id}`,bodega_id:t.bodega_id,bodega:t.bodega,insumo_id:t.insumo_id,insumo:t.insumo,anterior:0,ingreso:0,cantidad:0,unidad:t.unidad,minimo:0},e.push(r)),r.ingreso+=t.cantidad,r.cantidad+=t.cantidad}return re.array().parse(e)}asignadoDe(e){let t=this.reparto[e.id]??{};return Object.values(t).reduce((r,i)=>r+i,0)}restanteDe(e){return Math.max(0,e.cantidad-this.asignadoDe(e))}get completo(){return this.lineasDatos.length>0&&this.lineasDatos.every(e=>this.restanteDe(e)<=I)}get pendientes(){return this.lineasDatos.filter(e=>this.restanteDe(e)>I).length}connectedCallback(){super.connectedCallback(),this.fecha||(this.fecha=Re())}actualizado(){this.estado("vacio",this.lineasDatos.length===0),this.estado("completo",this.completo),this.estado("pendiente",this.pendientes>0)}render(){let e=this.lineasDatos,t=this.repartos,r=this.stockIngresado.filter(i=>i.ingreso>0);return _`<div class="base" part="base">
      <section class="cabecera" part="cabecera" aria-label=${this.t("receivingSheetTitle")}>
        <h3 class="titulo" part="titulo">${this.t("receivingSheetTitle")}</h3>
        <div class="datos" part="datos">
          <iswc-input
            class="campo"
            part="campo"
            name="proveedor"
            label=${this.t("receivingSheetSupplier")}
            value=${this.proveedor}
            @iswc-input=${h(this,R)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="numero"
            label=${this.t("receivingSheetNumber")}
            value=${this.numero}
            @iswc-input=${h(this,B)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t("receivingSheetDate")}
            value=${this.fecha}
            @iswc-input=${h(this,P)}
          ></iswc-input>
        </div>
      </section>
      <section class="lineas" part="lineas" aria-label=${this.t("receivingSheetLinesTitle")}>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("receivingSheetLinesTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("receivingSheetItem")}</th>
              <th scope="col">${this.t("receivingSheetAmount")}</th>
              <th scope="col">${this.t("receivingSheetAssigned")}</th>
              <th scope="col">${this.t("receivingSheetPending")}</th>
              <th scope="col">${this.t("receivingSheetWarehouse")}</th>
              <th scope="col">${this.t("receivingSheetAssign")}</th>
            </tr>
          </thead>
          <tbody>
            ${N(e,i=>i.id,i=>d(this,s,xe).call(this,i))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${e.length>0}>${this.t("receivingSheetEmptyLines")}</p>
      </section>
      <section class="reparto" part="reparto" aria-label=${this.t("receivingSheetDistributionTitle")}>
        <h4 class="subtitulo" part="subtitulo">${this.t("receivingSheetDistributionTitle")}</h4>
        <ul class="reparto-lista" part="reparto-lista">
          ${N(t,i=>`${i.linea_id}:${i.bodega_id}`,i=>d(this,s,ke).call(this,i))}
        </ul>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("receivingSheetEmptyDistribution")}</p>
      </section>
      <section class="stock" part="stock" aria-label=${this.t("receivingSheetStockTitle")}>
        <h4 class="subtitulo" part="subtitulo">${this.t("receivingSheetStockTitle")}</h4>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("receivingSheetStockTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("receivingSheetWarehouse")}</th>
              <th scope="col">${this.t("receivingSheetItem")}</th>
              <th scope="col">${this.t("receivingSheetBefore")}</th>
              <th scope="col">${this.t("receivingSheetIn")}</th>
              <th scope="col">${this.t("receivingSheetAfter")}</th>
            </tr>
          </thead>
          <tbody>
            ${N(r,i=>i.id,i=>d(this,s,ye).call(this,i))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${r.length>0}>${this.t("receivingSheetEmptyStock")}</p>
      </section>
      <div class="acciones" part="acciones">
        <iswc-button
          class="registrar"
          part="registrar"
          variant="solid"
          color="brand"
          @click=${h(this,j)}
        >${this.t("receivingSheetRegister")}</iswc-button>
        <iswc-button
          class="vaciar"
          part="vaciar"
          variant="ghost"
          @click=${h(this,q)}
        >${this.t("receivingSheetClear")}</iswc-button>
        <p class="total" part="total">${this.t("receivingSheetTotal")}: ${this.moneda} ${d(this,s,p).call(this,this.total)}</p>
      </div>
      <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`}};a=X($e),W=new WeakMap,M=new WeakMap,O=new WeakMap,Z=new WeakMap,H=new WeakMap,J=new WeakMap,Q=new WeakMap,U=new WeakMap,V=new WeakMap,Y=new WeakMap,G=new WeakMap,K=new WeakMap,T=new WeakMap,k=new WeakMap,F=new WeakMap,y=new WeakMap,z=new WeakMap,E=new WeakMap,w=new WeakMap,s=new WeakSet,xe=function(e){let t=this.bodegaElegida[e.id]??"",r=this.cantidadElegida[e.id]??"";return _`<tr class="linea" part="linea">
      <td class="celda-insumo" part="celda-insumo">${e.insumo}</td>
      <td class="celda-cantidad" part="celda-cantidad">${d(this,s,p).call(this,e.cantidad)} ${e.unidad}</td>
      <td class="celda-repartido" part="celda-repartido">${d(this,s,p).call(this,this.asignadoDe(e))}</td>
      <td class="celda-falta" part="celda-falta">${d(this,s,p).call(this,this.restanteDe(e))}</td>
      <td class="celda-bodega" part="celda-bodega">
        <iswc-select
          class="campo"
          part="campo"
          name=${`bodega-${e.id}`}
          label=${this.t("receivingSheetWarehouse")}
          value=${t}
          @iswc-change=${i=>d(this,s,Ee).call(this,e,i)}
        >
          <iswc-option value="">—</iswc-option>
          ${N(this.bodegasDatos,i=>i.id,i=>_`<iswc-option value=${i.id}>${i.nombre}</iswc-option>`)}
        </iswc-select>
      </td>
      <td class="celda-asignar" part="celda-asignar">
        <iswc-input
          class="campo"
          part="campo"
          name=${`cantidad-${e.id}`}
          type="number"
          inputmode="decimal"
          min="0"
          label=${this.t("receivingSheetAmount")}
          value=${r}
          @iswc-input=${i=>d(this,s,De).call(this,e,i)}
        ></iswc-input>
        <iswc-button
          class="asignar"
          part="asignar"
          variant="solid"
          color="brand"
          @click=${()=>d(this,s,Le).call(this,e)}
        >${this.t("receivingSheetAssign")}</iswc-button>
      </td>
    </tr>`},ke=function(e){return _`<li class="reparto-linea" part="reparto-linea">
      <span class="reparto-insumo" part="reparto-insumo">${e.insumo}</span>
      <span class="reparto-bodega" part="reparto-bodega">${e.bodega}</span>
      <span class="reparto-cantidad" part="reparto-cantidad">${d(this,s,p).call(this,e.cantidad)} ${e.unidad}</span>
      <button
        class="quitar"
        part="quitar"
        type="button"
        aria-label=${this.t("receivingSheetRemove",e.insumo,e.bodega)}
        @click=${()=>d(this,s,_e).call(this,e.linea_id,e.bodega_id)}
      >
        <iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon>
      </button>
    </li>`},ye=function(e){return _`<tr class="stock-fila" part="stock-fila">
      <td class="celda-bodega" part="celda-bodega">${e.bodega}</td>
      <td class="celda-insumo" part="celda-insumo">${e.insumo}</td>
      <td class="celda-antes" part="celda-antes">${d(this,s,p).call(this,e.anterior)}</td>
      <td class="celda-entra" part="celda-entra">${d(this,s,p).call(this,e.ingreso)}</td>
      <td class="celda-despues" part="celda-despues">${d(this,s,p).call(this,e.cantidad)}</td>
    </tr>`},C=function(e,t){if(!e)return[];try{let r=JSON.parse(e),i=t.safeParse(r);return i.success?i.data:[]}catch{return[]}},R=new WeakMap,B=new WeakMap,P=new WeakMap,Ee=function(e,t){let r=String(t.detail?.value??""),i={...this.bodegaElegida,[e.id]:r};this.bodegaElegida=i;let b=this.cantidadElegida[e.id]??"",f=h(this,w)[e.id]??"";if(!b||b===f){let $=this.restanteDe(e),A=$>0?String(Number($.toFixed(ce))):"";this.cantidadElegida={...this.cantidadElegida,[e.id]:A},h(this,w)[e.id]=A}this.error=""},De=function(e,t){let r=String(t.detail?.value??"");this.cantidadElegida={...this.cantidadElegida,[e.id]:r},this.error=""},Le=function(e){let t=this.bodegaElegida[e.id]??"";if(!t){d(this,s,x).call(this,this.t("receivingSheetNoWarehouse"));return}let r=this.cantidadElegida[e.id]??"",i=Number(r);if(!Number.isFinite(i)||i<=0){d(this,s,x).call(this,this.t("receivingSheetNoAmount"));return}let b=this.restanteDe(e);if(i>b+I){d(this,s,x).call(this,this.t("receivingSheetTooMuch"));return}let f={...this.reparto[e.id]??{}};f[t]=(f[t]??0)+i,this.reparto={...this.reparto,[e.id]:f},this.error="";let $=this.bodegasDatos.find(A=>A.id===t);this.anuncio=this.t("receivingSheetAssignedLine",d(this,s,p).call(this,i),$?.nombre??t)},_e=function(e,t){let r={...this.reparto[e]??{}};delete r[t],this.reparto={...this.reparto,[e]:r},this.error=""},q=new WeakMap,j=new WeakMap,x=function(e){this.error=e,this.anuncio=e,ne(this,"iswc-receiving-sheet-error",{motivo:e})},p=function(e){return Number.isFinite(e)?String(Number(e.toFixed(ce))):"0"},u(a,4,"lineas",we,l,W),u(a,4,"bodegas",Se,l,M),u(a,4,"stock",fe,l,O),u(a,4,"proveedor",be,l,Z),u(a,4,"numero",ve,l,H),u(a,4,"fecha",me,l,J),u(a,4,"moneda",pe,l,Q),u(a,4,"reparto",ue,l,U),u(a,4,"bodegaElegida",ge,l,V),u(a,4,"cantidadElegida",he,l,Y),u(a,4,"error",le,l,G),u(a,4,"anuncio",de,l,K),ee(a,l),D(l,"tag","iswc-receiving-sheet"),D(l,"css",oe),D(l,"shadowInit",{mode:"open",delegatesFocus:!0}),D(l,"deps",["iswc-button","iswc-icon"]);ze(l);
