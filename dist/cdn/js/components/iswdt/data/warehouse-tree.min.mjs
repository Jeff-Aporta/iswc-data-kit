import{a as ee,b as ie,c,d as f,e as y,f as v,g as h,h as E,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Be,emit as R}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as De,prop as S,state as N,watch as ze}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-reactive.min.mjs";import{html as k,repetir as B}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as Ce}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/localize.min.mjs";import{pedirTag as Oe}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/pedir-tag.min.mjs";import{z as m}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/lib/zod.min.mjs";var Ee=m.object({id:m.string().min(1),nombre:m.string().default(""),padre:m.string().default(""),orden:m.number().default(0),tipo:m.string().default(""),activo:m.boolean().default(!0)}),te=m.array(Ee),Ne=m.object({id:m.string().min(1),bodega_id:m.string().default(""),insumo_id:m.string().default(""),insumo:m.string().default(""),cantidad:m.number().default(0),unidad:m.string().default(""),minimo:m.number().default(0)}),se=m.array(Ne);var oe='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success);--warning: var(--iswc-warning);--danger: var(--iswc-danger)}:host{display:block;container-type:inline-size}.base{display:grid;grid-template-columns:minmax(12em,1fr) minmax(12em,1.2fr) minmax(14em,1.2fr);gap:1em;align-items:start}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--muted)}.arbol-lista{display:grid;gap:.125em;max-block-size:18em;overflow:auto}.nodo{display:flex;align-items:center;gap:.25em;padding:.25em .375em;border-radius:var(--iswc-radius-sm, .375em);cursor:pointer;font-size:.875em}.nodo:hover{background:var(--iswc-surface-hover, transparent)}.nodo:focus-visible{outline:2px solid var(--iswc-focus, currentColor);outline-offset:1px}.nodo[aria-selected=true]{background:var(--iswc-surface-selected, transparent);font-weight:600}.desplegar{padding:0;border:0;background:transparent;font:inherit;display:inline-flex;align-items:center;justify-content:center;inline-size:1.25em;block-size:1.25em;border-radius:var(--iswc-radius-sm, .375em);color:inherit}.desplegar[hidden]{display:none}.nombre{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.resumen-nodo{margin-inline-start:auto;font-size:.8125em;color:var(--muted);white-space:nowrap}.existencias{display:grid;gap:.25em;margin:0;padding:0;list-style:none}.existencia{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.5em;padding:.25em .375em;border-radius:var(--iswc-radius-sm, .375em);font-size:.875em}.cantidad{font-variant-numeric:tabular-nums}.corto-insumo[hidden]{display:none}.resumen{margin:0 0 .5em;font-size:.8125em;color:var(--muted)}.corto{margin:.5em 0 0;font-size:.8125em;color:var(--danger)}.vacio{margin:0;font-size:.875em;color:var(--muted)}.campos{display:grid;gap:.5em}.campo{min-inline-size:0}.enviar{margin-block-start:.5em}.error{margin:.5em 0 0;font-size:.875em;color:var(--danger)}.error[hidden]{display:none}.sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 48em){.base{grid-template-columns:minmax(0,1fr)}}';Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-badge","iswc-icon"].map(g=>Oe(g)));Ce("es",{warehouseTreeTitle:"Bodegas",warehouseTreeEmpty:"No hay bodegas",warehouseTreeStockTitle:"Existencias",warehouseTreeNoStock:"Esta bodega no tiene existencias",warehouseTreeItems:g=>`${String(g)} insumos`,warehouseTreeUnits:g=>`${String(g)} unidades`,warehouseTreeLow:"Bajo minimo",warehouseTreeTotal:"Total",warehouseTreeTransferTitle:"Traspaso entre bodegas",warehouseTreeOrigin:"Bodega de origen",warehouseTreeTarget:"Bodega de destino",warehouseTreeItem:"Insumo",warehouseTreeAmount:"Cantidad",warehouseTreeSend:"Transferir",warehouseTreeSameWarehouse:"El origen y el destino deben ser bodegas distintas",warehouseTreeNoItem:"Elige el insumo a transferir",warehouseTreeNoAmount:"Escribe una cantidad mayor que cero",warehouseTreeNoStockInOrigin:"La bodega de origen no tiene existencias de ese insumo",warehouseTreeNotEnough:(g,O)=>`La bodega de origen solo tiene ${String(g)} ${String(O)}`,warehouseTreeTransferDone:(g,O,e,i,t)=>`Traspaso de ${String(g)} ${String(O)} de ${String(e)}: de ${String(i)} a ${String(t)}`,warehouseTreeSelected:g=>`Bodega seleccionada: ${String(g)}`,warehouseTreeExpanded:g=>`${String(g)} desplegada`,warehouseTreeCollapsed:g=>`${String(g)} plegada`});var je=3,re,ae,ne,de,ce,he,ue,le,me,ge,pe,be,we,r,P,U,M,q,K,G,Q,V,X,Y,Z,z,x,C,T,s,fe,ve,$e,Se,ke,D,I,W,xe,Te,A,_,L,H,F,ye,j,$,u=class extends(we=De,be=[S()],pe=[S()],ge=[S()],me=[S()],le=[S()],ue=[S()],he=[N()],ce=[N()],de=[N()],ne=[N()],ae=[N()],re=[ze(["warehouses","stock"])],we){constructor(){super(...arguments);c(r,5,this);h(this,s);h(this,P,c(r,8,this,"")),c(r,11,this);h(this,U,c(r,12,this,"")),c(r,15,this);h(this,M,c(r,16,this,"")),c(r,19,this);h(this,q,c(r,20,this,"")),c(r,23,this);h(this,K,c(r,24,this,"")),c(r,27,this);h(this,G,c(r,28,this,"")),c(r,31,this);h(this,Q,c(r,32,this,"")),c(r,35,this);h(this,V,c(r,36,this,0)),c(r,39,this);h(this,X,c(r,40,this,"")),c(r,43,this);h(this,Y,c(r,44,this,"")),c(r,47,this);h(this,Z,c(r,48,this,"")),c(r,51,this);h(this,z,"");h(this,x,[]);h(this,C,"");h(this,T,[]);h(this,A,e=>{let i=String(e.detail?.value??"");i&&(this.origen=i,this.insumo="",this.error="")});h(this,_,e=>{let i=String(e.detail?.value??"");i&&(this.destino=i,this.error="")});h(this,L,e=>{let i=String(e.detail?.value??"");i&&(this.insumo=i,this.error="")});h(this,H,e=>{let i=Number(e.detail?.value??"");this.cantidad=Number.isFinite(i)?i:0,this.error=""});h(this,F,()=>{let e=a(this,s,ye).call(this);if(e){this.error=e,R(this,"iswc-warehouse-error",{motivo:e});return}let i=this.bodegas.find(l=>l.id===this.origen),t=this.bodegas.find(l=>l.id===this.destino),n=this.existenciasDe(this.origen).find(l=>(l.insumo_id||l.id)===this.insumo);this.error="",R(this,"iswc-warehouse-transfer",{origen:this.origen,destino:this.destino,insumo_id:this.insumo,insumo:n?.insumo??"",cantidad:this.cantidad,unidad:n?.unidad??""}),a(this,s,j).call(this,this.t("warehouseTreeTransferDone",a(this,s,$).call(this,this.cantidad),n?.unidad??"",n?.insumo??"",i?.nombre??this.origen,t?.nombre??this.destino))})}get bodegas(){return v(this,z)===this.warehouses?v(this,x):(E(this,z,this.warehouses),E(this,x,a(this,s,Se).call(this,this.warehouses)),v(this,x))}get existencias(){return v(this,C)===this.stock?v(this,T):(E(this,C,this.stock),E(this,T,a(this,s,ke).call(this,this.stock)),v(this,T))}existenciasDe(e){return e?this.existencias.filter(i=>i.bodega_id===e):[]}totalDe(e){return this.existenciasDe(e).reduce((i,t)=>i+(Number(t.cantidad)||0),0)}cortosDe(e){return this.existenciasDe(e).filter(i=>(Number(i.cantidad)||0)<(Number(i.minimo)||0)).length}alCambiar(){a(this,s,I).call(this)}connectedCallback(){super.connectedCallback(),a(this,s,I).call(this)}get nodos(){let e=this.bodegas,i=new Map,t=[];for(let d of e){let w=d.padre&&e.some(J=>J.id===d.padre)?d.padre:"";if(!w){t.push(d);continue}let o=i.get(w)??[];o.push(d),i.set(w,o)}let n=d=>[...d].sort((w,o)=>w.orden-o.orden||w.nombre.localeCompare(o.nombre)),l=a(this,s,D).call(this),p=[],b=(d,w)=>{let o=n(i.get(d.id)??[]);if(p.push({bodega:d,nivel:w,tieneHijos:o.length>0,hermanos:o.length,posicion:p.length+1}),!(!o.length||!l.has(d.id)))for(let J of o)b(J,w+1)};for(let d of n(t))b(d,1);return p}render(){let e=this.nodos,i=this.bodegas,t=this.bodegas.find(o=>o.id===this.seleccion)??null,n=this.existenciasDe(this.seleccion),l=this.totalDe(this.seleccion),p=this.cortosDe(this.seleccion),b=i,d=i.filter(o=>o.id!==this.origen),w=this.existenciasDe(this.origen);return k`<div class="base" part="base">
      <div class="arbol" part="arbol">
        <h3 class="titulo" part="titulo">${this.t("warehouseTreeTitle")}</h3>
        <div class="arbol-lista" part="arbol-lista" role="tree" aria-label=${this.t("warehouseTreeTitle")}>
          ${B(e,o=>o.bodega.id,o=>a(this,s,fe).call(this,o,e))}
        </div>
        <p class="vacio" part="vacio" ?hidden=${i.length>0}>${this.t("warehouseTreeEmpty")}</p>
      </div>
      <div class="detalle" part="detalle">
        <h3 class="titulo" part="titulo">${this.t("warehouseTreeStockTitle")}</h3>
        <p class="seleccion" part="seleccion">${t?t.nombre:this.t("warehouseTreeEmpty")}</p>
        <p class="resumen" part="resumen" ?hidden=${!t}>
          ${t?`${this.t("warehouseTreeTotal")}: ${a(this,s,$).call(this,l)}`:""}
        </p>
        <ul class="existencias" part="existencias">
          ${B(n,o=>o.id,o=>a(this,s,ve).call(this,o))}
        </ul>
        <p class="vacio" part="vacio" ?hidden=${n.length>0}>${this.t("warehouseTreeNoStock")}</p>
        <p class="corto" part="corto" ?hidden=${p===0}>${this.t("warehouseTreeLow")} (${String(p)})</p>
      </div>
      <div class="traspaso" part="traspaso">
        <h3 class="titulo" part="titulo">${this.t("warehouseTreeTransferTitle")}</h3>
        <div class="campos">
          <iswc-select
            class="campo"
            part="campo"
            name="origen"
            label=${this.t("warehouseTreeOrigin")}
            value=${this.origen}
            @iswc-change=${v(this,A)}
          >
            ${B(b,o=>o.id,o=>k`<iswc-option value=${o.id}>${o.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="destino"
            label=${this.t("warehouseTreeTarget")}
            value=${this.destino}
            @iswc-change=${v(this,_)}
          >
            ${B(d,o=>o.id,o=>k`<iswc-option value=${o.id}>${o.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="insumo"
            label=${this.t("warehouseTreeItem")}
            value=${this.insumo}
            @iswc-change=${v(this,L)}
          >
            ${B(w,o=>o.insumo_id||o.id,o=>k`<iswc-option value=${o.insumo_id||o.id}>${o.insumo}</iswc-option>`)}
          </iswc-select>
          <iswc-input
            class="campo"
            part="campo"
            name="cantidad"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t("warehouseTreeAmount")}
            value=${a(this,s,$).call(this,this.cantidad)}
            @iswc-input=${v(this,H)}
          ></iswc-input>
        </div>
        <iswc-button
          class="enviar"
          part="enviar"
          variant="solid"
          color="brand"
          @click=${v(this,F)}
        >${this.t("warehouseTreeSend")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${a(this,s,$e).call(this)}</span>
      </div>
    </div>`}};r=ee(we),P=new WeakMap,U=new WeakMap,M=new WeakMap,q=new WeakMap,K=new WeakMap,G=new WeakMap,Q=new WeakMap,V=new WeakMap,X=new WeakMap,Y=new WeakMap,Z=new WeakMap,z=new WeakMap,x=new WeakMap,C=new WeakMap,T=new WeakMap,s=new WeakSet,fe=function(e,i){let t=a(this,s,D).call(this).has(e.bodega.id),n=(this.foco||i[0]?.bodega.id||"")===e.bodega.id,l=this.totalDe(e.bodega.id),p=this.t("warehouseTreeItems",String(this.existenciasDe(e.bodega.id).length));return k`<div
      class="nodo"
      part="nodo"
      role="treeitem"
      tabindex=${n?"0":"-1"}
      data-bodega=${e.bodega.id}
      aria-level=${String(e.nivel)}
      aria-posinset=${String(e.posicion)}
      aria-setsize=${String(e.hermanos)}
      aria-selected=${this.seleccion===e.bodega.id?"true":"false"}
      aria-expanded=${e.tieneHijos?t?"true":"false":null}
      @click=${()=>a(this,s,W).call(this,e.bodega)}
      @keydown=${b=>a(this,s,Te).call(this,b,e,i)}
    >
      <button
        class="desplegar"
        part="desplegar"
        type="button"
        tabindex="-1"
        ?hidden=${!e.tieneHijos}
        aria-hidden="true"
        @click=${b=>a(this,s,xe).call(this,b,e.bodega)}
      >
        <iswc-icon slot="start" icon=${t?"mdi:chevron-down":"mdi:chevron-right"} aria-hidden="true"></iswc-icon>
      </button>
      <span class="nombre" part="nombre">${e.bodega.nombre}</span>
      <span class="resumen-nodo" part="resumen-nodo">${p} · ${a(this,s,$).call(this,l)}</span>
    </div>`},ve=function(e){let i=(Number(e.cantidad)||0)<(Number(e.minimo)||0);return k`<li class="existencia" part="existencia">
      <span class="insumo" part="insumo">${e.insumo}</span>
      <span class="cantidad" part="cantidad">${a(this,s,$).call(this,e.cantidad)} ${e.unidad}</span>
      <iswc-badge
        class="corto-insumo"
        part="corto-insumo"
        color=${i?"danger":"neutral"}
        ?hidden=${!i}
      >${this.t("warehouseTreeLow")}</iswc-badge>
    </li>`},$e=function(){return this.error?this.error:this.anuncio},Se=function(e){if(!e)return[];try{let i=JSON.parse(e),t=te.safeParse(i);return t.success?t.data:[]}catch{return[]}},ke=function(e){if(!e)return[];try{let i=JSON.parse(e),t=se.safeParse(i);return t.success?t.data:[]}catch{return[]}},D=function(){if(!this.expanded){let e=new Set,i=new Set(this.bodegas.map(t=>t.id));for(let t of this.bodegas)(!t.padre||!i.has(t.padre))&&e.add(t.id);return e}try{let e=JSON.parse(this.expanded);return Array.isArray(e)?new Set(e.map(i=>String(i))):new Set}catch{return new Set}},I=function(){let e=new Set(this.bodegas.map(n=>n.id));this.seleccion&&!e.has(this.seleccion)&&(this.seleccion=""),this.origen&&!e.has(this.origen)&&(this.origen=""),this.destino&&!e.has(this.destino)&&(this.destino="");let i=this.nodos.map(n=>n.bodega.id);i.includes(this.foco)||(this.foco=i[0]??"");let t=this.existenciasDe(this.origen);this.insumo&&!t.some(n=>(n.insumo_id||n.id)===this.insumo)&&(this.insumo=t[0]?t[0].insumo_id||t[0].id:"")},W=function(e){this.seleccion=e.id,this.foco=e.id,a(this,s,j).call(this,this.t("warehouseTreeSelected",e.nombre)),R(this,"iswc-warehouse-select",{id:e.id,nombre:e.nombre,bodega:e})},xe=function(e,i){e.stopPropagation();let t=a(this,s,D).call(this),n=t.has(i.id);n?t.delete(i.id):t.add(i.id),this.expanded=JSON.stringify([...t]),this.foco=i.id,a(this,s,j).call(this,this.t(n?"warehouseTreeCollapsed":"warehouseTreeExpanded",i.nombre))},Te=function(e,i,t){let n=e,l=t.findIndex(d=>d.bodega.id===i.bodega.id);if(l<0)return;let p=a(this,s,D).call(this),b=d=>{d<0||d>=t.length||(this.foco=t[d].bodega.id)};switch(n.key){case"ArrowDown":b(l+1);break;case"ArrowUp":b(l-1);break;case"Home":b(0);break;case"End":b(t.length-1);break;case"ArrowRight":i.tieneHijos&&!p.has(i.bodega.id)?(p.add(i.bodega.id),this.expanded=JSON.stringify([...p]),this.foco=i.bodega.id):b(l+1);break;case"ArrowLeft":{let d=t.slice(0,l).reverse().find(w=>w.nivel<i.nivel);i.tieneHijos&&p.has(i.bodega.id)?(p.delete(i.bodega.id),this.expanded=JSON.stringify([...p]),this.foco=i.bodega.id):d&&b(t.indexOf(d));break}case"Enter":case" ":a(this,s,W).call(this,i.bodega);break;default:return}n.preventDefault()},A=new WeakMap,_=new WeakMap,L=new WeakMap,H=new WeakMap,F=new WeakMap,ye=function(){if(!this.origen||!this.destino)return this.t("warehouseTreeSameWarehouse");if(this.origen===this.destino)return this.t("warehouseTreeSameWarehouse");if(!this.insumo)return this.t("warehouseTreeNoItem");if(!(this.cantidad>0))return this.t("warehouseTreeNoAmount");let e=this.existenciasDe(this.origen).find(i=>(i.insumo_id||i.id)===this.insumo);return e?(Number(e.cantidad)||0)<this.cantidad?this.t("warehouseTreeNotEnough",a(this,s,$).call(this,e.cantidad),e.unidad):null:this.t("warehouseTreeNoStockInOrigin")},j=function(e){this.error="",this.anuncio=e},$=function(e){return Number.isFinite(e)?String(Number(e.toFixed(je))):""},f(r,4,"warehouses",be,u,P),f(r,4,"stock",pe,u,U),f(r,4,"seleccion",ge,u,M),f(r,4,"origen",me,u,q),f(r,4,"destino",le,u,K),f(r,4,"expanded",ue,u,G),f(r,4,"insumo",he,u,Q),f(r,4,"cantidad",ce,u,V),f(r,4,"foco",de,u,X),f(r,4,"error",ne,u,Y),f(r,4,"anuncio",ae,u,Z),f(r,1,"alCambiar",re,u),ie(r,u),y(u,"tag","iswc-warehouse-tree"),y(u,"css",oe),y(u,"shadowInit",{mode:"open",delegatesFocus:!0}),y(u,"deps",["iswc-button","iswc-badge","iswc-icon"]);Be(u);
