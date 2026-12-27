import{a as te,b as re,c as i,d as u,e as w,f as h,g as s,h as g,i as n}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as qe,emit as x}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Fe,prop as f,state as v,watch as _e}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/core/iswc-reactive.min.mjs";import{html as b,repetir as y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as Pe}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/core/localize.min.mjs";import{pedirTag as je}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/core/pedir-tag.min.mjs";import{z as l}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bb82895435a48247daf557a27c32bb9011ca08be/dist/cdn/lib/zod.min.mjs";var ze=l.object({id:l.string().min(1),nombre:l.string().default(""),contacto:l.string().default(""),nit:l.string().default("")}),ae=l.array(ze),j=l.object({id:l.string().default(""),insumo:l.string().min(1),cantidad:l.number().default(0),precio:l.number().default(0),unidad:l.string().default("")}),S=["borrador","enviada","recibida"],Re=l.object({id:l.string().default(""),proveedor_id:l.string().default(""),proveedor:l.string().default(""),fecha:l.string().default(""),estado:l.enum(S).default("borrador"),lineas:l.array(j).default([]),total:l.number().default(0)}),ie=l.array(Re);var se=":host{display:block;container-type:inline-size}.base{display:grid;grid-template-columns:minmax(16em,1.2fr) minmax(16em,1fr);gap:1.5em;align-items:start}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.titulo-detalle{margin:0 0 .25em;font-size:.875em;font-weight:600}.campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:.5em}.linea-campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(8em,1fr));gap:.5em;margin-block-start:.75em;align-items:end}.campo{min-inline-size:0}.agregar{align-self:end}.tabla{inline-size:100%;margin-block-start:.5em;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border)}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-cantidad,.celda-precio,.celda-subtotal,.celda-total,.detalle-cantidad,.detalle-subtotal{font-variant-numeric:tabular-nums}.celda-accion{inline-size:1%;white-space:nowrap}.quitar,.abrir{padding:0;border:0;background:transparent;color:inherit;font:inherit;display:inline-flex;align-items:center;justify-content:center;inline-size:1.5em;block-size:1.5em;border-radius:var(--iswc-radius-sm);color:var(--iswc-text-soft);cursor:pointer}.quitar:hover,.abrir:hover{--iswc-surface-bg: var(--iswc-control-bg-hover, transparent);--iswc-surface-text: oklch(from var(--iswc-surface-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-text: var(--iswc-surface-text);--iswc-text-soft: color-mix(in oklab, var(--iswc-surface-text) 72%, var(--iswc-surface-bg));--iswc-text-dim: color-mix(in oklab, var(--iswc-surface-text) 68%, var(--iswc-surface-bg));--iswc-text-page: var(--iswc-text);--iswc-text-page-soft: var(--iswc-text-soft);--iswc-text-page-dim: var(--iswc-text-dim);--iswc-control-text: oklch(from var(--iswc-control-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-brand-text: color-mix(in oklab, var(--iswc-color-brand) 40%, var(--iswc-surface-text));--iswc-success-text: color-mix(in oklab, var(--iswc-color-success) 42%, var(--iswc-surface-text));--iswc-warning-text: color-mix(in oklab, var(--iswc-color-warning) 42%, var(--iswc-surface-text));--iswc-danger-text: color-mix(in oklab, var(--iswc-color-danger) 42%, var(--iswc-surface-text));--iswc-info-text: color-mix(in oklab, var(--iswc-color-info) 42%, var(--iswc-surface-text));color:var(--iswc-surface-text);color:var(--iswc-text);background:var(--iswc-control-bg-hover, transparent)}.quitar:focus-visible,.abrir:focus-visible{outline:.125em solid var(--iswc-brand-text);outline-offset:.0625em}.total{margin:.5em 0;font-weight:600;font-variant-numeric:tabular-nums}.guardar{margin-block-start:.25em}.error{margin:.5em 0 0;font-size:.875em;color:var(--iswc-danger-text)}.error[hidden]{display:none}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.detalle{margin-block-start:.75em}.detalle-lineas{display:grid;gap:.25em;margin:0;padding:0;list-style:none}.detalle-linea{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:.5em;font-size:.875em}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 48em){.base{grid-template-columns:minmax(0,1fr)}}";Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-icon"].map(p=>je(p)));Pe("es",{purchaseOrderTitle:"Orden de compra",purchaseOrderListTitle:"Ordenes guardadas",purchaseOrderSupplier:"Proveedor",purchaseOrderDate:"Fecha",purchaseOrderState:"Estado",purchaseOrderItem:"Insumo",purchaseOrderAmount:"Cantidad",purchaseOrderPrice:"Precio unitario",purchaseOrderUnit:"Unidad",purchaseOrderAddLine:"Agregar linea",purchaseOrderSave:"Guardar orden",purchaseOrderRemoveLine:p=>`Quitar la linea de ${String(p)}`,purchaseOrderOpen:p=>`Ver la orden ${String(p)}`,purchaseOrderEmptyLines:"La orden no tiene lineas",purchaseOrderEmptyOrders:"Todavia no hay ordenes guardadas",purchaseOrderEmptySuppliers:"No hay proveedores dados de alta",purchaseOrderTotal:"Total",purchaseOrderLines:"Lineas",purchaseOrderActions:"Acciones",purchaseOrderNoSupplier:"Elige el proveedor de la orden",purchaseOrderNoLines:"Agrega al menos una linea a la orden",purchaseOrderNoAmount:"La cantidad de la linea debe ser mayor que cero",purchaseOrderNoPrice:"El precio de la linea debe ser mayor que cero",purchaseOrderNoItem:"Escribe el insumo de la linea",purchaseOrderSaved:(p,N)=>`Orden guardada con ${String(p)} lineas por ${String(N)}`,purchaseOrderLineAdded:p=>`Linea agregada: ${String(p)}`,purchaseOrderLineRemoved:p=>`Linea quitada: ${String(p)}`,purchaseOrderOpened:p=>`Orden abierta: ${String(p)}`});var Ue=2,oe=()=>{let p=new Date,N=String(p.getMonth()+1).padStart(2,"0"),e=String(p.getDate()).padStart(2,"0");return`${String(p.getFullYear())}-${N}-${e}`},ne,ce,de,le,pe,he,ue,me,ve,be,ge,fe,Oe,$e,we,Se,t,U,J,M,G,Q,V,Y,B,H,K,W,X,Z,I,L,k,O,C,$,r,xe,ye,Ee,Le,ke,ee,D,T,A,z,R,q,F,_,Ce,Ne,P,De,Te,E,m,d=class extends(Se=Fe,we=[f()],$e=[f()],Oe=[f()],fe=[f()],ge=[f({enum:S})],be=[f()],ve=[v()],me=[v()],ue=[v()],he=[v()],pe=[v()],le=[v()],de=[v()],ce=[v()],ne=[_e(["proveedores","ordenes"])],Se){constructor(){super(...arguments);i(t,5,this);s(this,r);s(this,U,i(t,8,this,"")),i(t,11,this);s(this,J,i(t,12,this,"")),i(t,15,this);s(this,M,i(t,16,this,"")),i(t,19,this);s(this,G,i(t,20,this,"")),i(t,23,this);s(this,Q,i(t,24,this,"borrador")),i(t,27,this);s(this,V,i(t,28,this,"$")),i(t,31,this);s(this,Y,i(t,32,this,[])),i(t,35,this);s(this,B,i(t,36,this,"")),i(t,39,this);s(this,H,i(t,40,this,0)),i(t,43,this);s(this,K,i(t,44,this,0)),i(t,47,this);s(this,W,i(t,48,this,"")),i(t,51,this);s(this,X,i(t,52,this,"")),i(t,55,this);s(this,Z,i(t,56,this,"")),i(t,59,this);s(this,I,i(t,60,this,"")),i(t,63,this);s(this,L,0);s(this,k,"");s(this,O,[]);s(this,C,"");s(this,$,[]);s(this,D,e=>{let a=String(e.detail?.value??"");a&&(this.proveedor=a,this.error="")});s(this,T,e=>{let a=String(e.detail?.value??"");a&&(this.estadoOrden=S.includes(a)?a:"borrador",this.error="")});s(this,A,e=>{this.fecha=String(e.detail?.value??""),this.error=""});s(this,z,e=>{this.insumo=String(e.detail?.value??""),this.error=""});s(this,R,e=>{let a=Number(e.detail?.value??"");this.cantidad=Number.isFinite(a)?a:0,this.error=""});s(this,q,e=>{let a=Number(e.detail?.value??"");this.precio=Number.isFinite(a)?a:0,this.error=""});s(this,F,e=>{this.unidad=String(e.detail?.value??""),this.error=""});s(this,_,()=>{let e=n(this,r,De).call(this);if(e){this.error=e,x(this,"iswc-purchase-order-error",{motivo:e});return}g(this,L,h(this,L)+1);let a={id:`l${String(h(this,L))}`,insumo:this.insumo.trim(),cantidad:this.cantidad,precio:this.precio,unidad:this.unidad.trim()},c=j.safeParse(a);if(!c.success){this.error=this.t("purchaseOrderNoItem"),x(this,"iswc-purchase-order-error",{motivo:this.error});return}this.lineas=[...this.lineas,c.data],this.insumo="",this.cantidad=0,this.precio=0,this.unidad="",this.error="",n(this,r,E).call(this,this.t("purchaseOrderLineAdded",a.insumo))});s(this,P,()=>{let e=n(this,r,Te).call(this);if(e){this.error=e,x(this,"iswc-purchase-order-error",{motivo:e});return}let a=this.proveedoresDatos.find(Ae=>Ae.id===this.proveedor),c=this.total,o={id:`oc-${String(Date.now().toString(36))}`,proveedor_id:this.proveedor,proveedor:a?.nombre??this.proveedor,fecha:this.fecha,estado:this.estadoOrden,lineas:this.lineasOrden,total:c};this.error="",x(this,"iswc-purchase-order-save",{...o,lineas:o.lineas}),this.lineas=[],this.insumo="",this.cantidad=0,this.precio=0,this.unidad="",n(this,r,E).call(this,this.t("purchaseOrderSaved",String(o.lineas.length),n(this,r,m).call(this,c)))})}get proveedoresDatos(){return h(this,k)===this.proveedores?h(this,O):(g(this,k,this.proveedores),g(this,O,n(this,r,Le).call(this,this.proveedores)),h(this,O))}get ordenesDatos(){return h(this,C)===this.ordenes?h(this,$):(g(this,C,this.ordenes),g(this,$,n(this,r,ke).call(this,this.ordenes)),h(this,$))}get lineasOrden(){return this.lineas.map(e=>({...e}))}get total(){return this.lineas.reduce((e,a)=>e+(Number(a.cantidad)||0)*(Number(a.precio)||0),0)}get ordenAbierta(){return this.ordenesDatos.find(e=>e.id===this.abierta)??null}alCambiar(){n(this,r,ee).call(this)}connectedCallback(){super.connectedCallback(),this.fecha||(this.fecha=oe()),n(this,r,ee).call(this)}render(){let e=this.proveedoresDatos,a=this.ordenesDatos,c=this.ordenAbierta;return b`<div class="base" part="base">
      <section class="orden" part="orden" aria-label=${this.t("purchaseOrderTitle")}>
        <h3 class="titulo" part="titulo">${this.t("purchaseOrderTitle")}</h3>
        <div class="campos" part="campos">
          <iswc-select
            class="campo"
            part="campo"
            name="proveedor"
            label=${this.t("purchaseOrderSupplier")}
            value=${this.proveedor}
            @iswc-change=${h(this,D)}
          >
            ${y(e,o=>o.id,o=>b`<iswc-option value=${o.id}>${o.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t("purchaseOrderDate")}
            value=${this.fecha}
            @iswc-input=${h(this,A)}
          ></iswc-input>
          <iswc-select
            class="campo"
            part="campo"
            name="estado"
            label=${this.t("purchaseOrderState")}
            value=${this.estadoOrden}
            @iswc-change=${h(this,T)}
          >
            ${y(S,o=>o,o=>b`<iswc-option value=${o}>${o}</iswc-option>`)}
          </iswc-select>
        </div>
        <p class="vacio" part="vacio" ?hidden=${e.length>0}>${this.t("purchaseOrderEmptySuppliers")}</p>
        <div class="linea-campos" part="linea-campos">
          <iswc-input
            class="campo"
            part="campo"
            name="insumo"
            label=${this.t("purchaseOrderItem")}
            value=${this.insumo}
            @iswc-input=${h(this,z)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="cantidad"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t("purchaseOrderAmount")}
            value=${n(this,r,m).call(this,this.cantidad)}
            @iswc-input=${h(this,R)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="precio"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t("purchaseOrderPrice")}
            value=${n(this,r,m).call(this,this.precio)}
            @iswc-input=${h(this,q)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="unidad"
            label=${this.t("purchaseOrderUnit")}
            value=${this.unidad}
            @iswc-input=${h(this,F)}
          ></iswc-input>
          <iswc-button
            class="agregar"
            part="agregar"
            variant="solid"
            color="brand"
            @click=${h(this,_)}
          >${this.t("purchaseOrderAddLine")}</iswc-button>
        </div>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("purchaseOrderTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("purchaseOrderItem")}</th>
              <th scope="col">${this.t("purchaseOrderAmount")}</th>
              <th scope="col">${this.t("purchaseOrderPrice")}</th>
              <th scope="col">${this.t("purchaseOrderTotal")}</th>
              <th scope="col">${this.t("purchaseOrderActions")}</th>
            </tr>
          </thead>
          <tbody>
            ${y(this.lineas,o=>o.id,o=>n(this,r,xe).call(this,o))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${this.lineas.length>0}>${this.t("purchaseOrderEmptyLines")}</p>
        <p class="total" part="total">${this.t("purchaseOrderTotal")}: ${this.moneda} ${n(this,r,m).call(this,this.total)}</p>
        <iswc-button
          class="guardar"
          part="guardar"
          variant="solid"
          color="brand"
          @click=${h(this,P)}
        >${this.t("purchaseOrderSave")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
      </section>
      <section class="listado" part="listado" aria-label=${this.t("purchaseOrderListTitle")}>
        <h3 class="titulo" part="titulo">${this.t("purchaseOrderListTitle")}</h3>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("purchaseOrderListTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("purchaseOrderDate")}</th>
              <th scope="col">${this.t("purchaseOrderSupplier")}</th>
              <th scope="col">${this.t("purchaseOrderState")}</th>
              <th scope="col">${this.t("purchaseOrderLines")}</th>
              <th scope="col">${this.t("purchaseOrderTotal")}</th>
              <th scope="col">${this.t("purchaseOrderActions")}</th>
            </tr>
          </thead>
          <tbody>
            ${y(a,o=>o.id,o=>n(this,r,ye).call(this,o))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${a.length>0}>${this.t("purchaseOrderEmptyOrders")}</p>
        ${c?b`<div class="detalle" part="detalle">
          <h4 class="titulo-detalle" part="titulo-detalle">${c.proveedor}</h4>
          <ul class="detalle-lineas" part="detalle-lineas">
            ${y(c.lineas,o=>o.id,o=>b`<li class="detalle-linea" part="detalle-linea">
              <span class="detalle-insumo" part="detalle-insumo">${o.insumo}</span>
              <span class="detalle-cantidad" part="detalle-cantidad">${n(this,r,m).call(this,o.cantidad)} ${o.unidad}</span>
              <span class="detalle-subtotal" part="detalle-subtotal">${this.moneda} ${n(this,r,m).call(this,o.cantidad*o.precio)}</span>
            </li>`)}
          </ul>
          <p class="total" part="total">${this.t("purchaseOrderTotal")}: ${this.moneda} ${n(this,r,m).call(this,c.total)}</p>
        </div>`:""}
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${n(this,r,Ee).call(this)}</span>
    </div>`}};t=te(Se),U=new WeakMap,J=new WeakMap,M=new WeakMap,G=new WeakMap,Q=new WeakMap,V=new WeakMap,Y=new WeakMap,B=new WeakMap,H=new WeakMap,K=new WeakMap,W=new WeakMap,X=new WeakMap,Z=new WeakMap,I=new WeakMap,L=new WeakMap,k=new WeakMap,O=new WeakMap,C=new WeakMap,$=new WeakMap,r=new WeakSet,xe=function(e){return b`<tr class="linea" part="linea">
      <td class="celda-insumo" part="celda-insumo">${e.insumo}</td>
      <td class="celda-cantidad" part="celda-cantidad">${n(this,r,m).call(this,e.cantidad)} ${e.unidad}</td>
      <td class="celda-precio" part="celda-precio">${this.moneda} ${n(this,r,m).call(this,e.precio)}</td>
      <td class="celda-subtotal" part="celda-subtotal">${this.moneda} ${n(this,r,m).call(this,e.cantidad*e.precio)}</td>
      <td class="celda-accion" part="celda-accion">
        <button
          class="quitar"
          part="quitar"
          type="button"
          aria-label=${this.t("purchaseOrderRemoveLine",e.insumo)}
          @click=${()=>n(this,r,Ce).call(this,e.id)}
        >
          <iswc-icon icon="mdi:close" aria-hidden="true"></iswc-icon>
        </button>
      </td>
    </tr>`},ye=function(e){let a=this.abierta===e.id;return b`<tr class="orden-fila" part="orden-fila" aria-selected=${a?"true":"false"}>
      <td class="celda-fecha" part="celda-fecha">${e.fecha}</td>
      <td class="celda-proveedor" part="celda-proveedor">${e.proveedor}</td>
      <td class="celda-estado" part="celda-estado">${e.estado}</td>
      <td class="celda-lineas" part="celda-lineas">${String(e.lineas.length)}</td>
      <td class="celda-total" part="celda-total">${this.moneda} ${n(this,r,m).call(this,e.total)}</td>
      <td class="celda-accion" part="celda-accion">
        <button
          class="abrir"
          part="abrir"
          type="button"
          aria-label=${this.t("purchaseOrderOpen",e.id)}
          aria-expanded=${a?"true":"false"}
          @click=${()=>n(this,r,Ne).call(this,e)}
        >
          <iswc-icon icon="mdi:cart-outline" aria-hidden="true"></iswc-icon>
        </button>
      </td>
    </tr>`},Ee=function(){return this.error?this.error:this.anuncio},Le=function(e){if(!e)return[];try{let a=JSON.parse(e),c=ae.safeParse(a);return c.success?c.data:[]}catch{return[]}},ke=function(e){if(!e)return[];try{let a=JSON.parse(e),c=ie.safeParse(a);return c.success?c.data:[]}catch{return[]}},ee=function(){let e=new Set(this.proveedoresDatos.map(c=>c.id));this.proveedor&&!e.has(this.proveedor)&&(this.proveedor=""),this.fecha||(this.fecha=oe()),this.ordenesDatos.find(c=>c.id===this.abierta)||(this.abierta="")},D=new WeakMap,T=new WeakMap,A=new WeakMap,z=new WeakMap,R=new WeakMap,q=new WeakMap,F=new WeakMap,_=new WeakMap,Ce=function(e){let a=this.lineas.find(c=>c.id===e);a&&(this.lineas=this.lineas.filter(c=>c.id!==e),n(this,r,E).call(this,this.t("purchaseOrderLineRemoved",a.insumo)))},Ne=function(e){this.abierta=this.abierta===e.id?"":e.id,n(this,r,E).call(this,this.t("purchaseOrderOpened",e.id)),x(this,"iswc-purchase-order-select",{id:e.id,orden:e})},P=new WeakMap,De=function(){return this.insumo.trim()?this.cantidad>0?this.precio>0?null:this.t("purchaseOrderNoPrice"):this.t("purchaseOrderNoAmount"):this.t("purchaseOrderNoItem")},Te=function(){return this.proveedor?this.lineas.length?null:this.t("purchaseOrderNoLines"):this.t("purchaseOrderNoSupplier")},E=function(e){this.error="",this.anuncio=e},m=function(e){return Number.isFinite(e)?String(Number(e.toFixed(Ue))):"0"},u(t,4,"proveedores",we,d,U),u(t,4,"ordenes",$e,d,J),u(t,4,"proveedor",Oe,d,M),u(t,4,"fecha",fe,d,G),u(t,4,"estadoOrden",ge,d,Q),u(t,4,"moneda",be,d,V),u(t,4,"lineas",ve,d,Y),u(t,4,"insumo",me,d,B),u(t,4,"cantidad",ue,d,H),u(t,4,"precio",he,d,K),u(t,4,"unidad",pe,d,W),u(t,4,"abierta",le,d,X),u(t,4,"error",de,d,Z),u(t,4,"anuncio",ce,d,I),u(t,1,"alCambiar",ne,d),re(t,d),w(d,"tag","iswc-purchase-order"),w(d,"css",se),w(d,"shadowInit",{mode:"open",delegatesFocus:!0}),w(d,"deps",["iswc-button","iswc-icon"]);qe(d);
