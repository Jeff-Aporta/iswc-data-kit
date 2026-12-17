import{a as ie,b as se}from"../../../../_chunks/chunk-CKW3ZPXF.mjs";import{a as W,b as ee,c,d as w,e as x,f,g as h,h as y,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ye,emit as J}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as Ne,prop as $,state as N,watch as Ee}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/iswc-reactive.min.mjs";import{html as S,repetir as E}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as De}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/localize.min.mjs";import{pedirTag as Be}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/pedir-tag.min.mjs";var te='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success-text);--warning: var(--iswc-warning-text);--danger: var(--iswc-danger-text)}:host{display:block;container-type:inline-size}.base{display:grid;grid-template-columns:minmax(12em,1fr) minmax(12em,1.2fr) minmax(14em,1.2fr);gap:1em;align-items:start}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--muted)}.arbol-lista{display:grid;gap:.125em;max-block-size:18em;overflow:auto}.nodo{display:flex;align-items:center;gap:.25em;padding:.25em .375em;border-radius:var(--iswc-radius-sm, .375em);cursor:pointer;font-size:.875em}.nodo:hover{background:var(--iswc-surface-hover, transparent)}.nodo:focus-visible{outline:.125em solid var(--iswc-focus, currentColor);outline-offset:.0625em}.nodo[aria-selected=true]{background:var(--iswc-surface-selected, transparent);font-weight:600}.desplegar{padding:0;border:0;background:transparent;font:inherit;display:inline-flex;align-items:center;justify-content:center;inline-size:1.25em;block-size:1.25em;border-radius:var(--iswc-radius-sm, .375em);color:inherit}.desplegar[hidden]{display:none}.nombre{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.resumen-nodo{margin-inline-start:auto;font-size:.8125em;color:var(--muted);white-space:nowrap}.existencias{display:grid;gap:.25em;margin:0;padding:0;list-style:none}.existencia{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.5em;padding:.25em .375em;border-radius:var(--iswc-radius-sm, .375em);font-size:.875em}.cantidad{font-variant-numeric:tabular-nums}.corto-insumo[hidden]{display:none}.resumen{margin:0 0 .5em;font-size:.8125em;color:var(--muted)}.corto{margin:.5em 0 0;font-size:.8125em;color:var(--danger)}.vacio{margin:0;font-size:.875em;color:var(--muted)}.campos{display:grid;gap:.5em}.campo{min-inline-size:0}.enviar{margin-block-start:.5em}.error{margin:.5em 0 0;font-size:.875em;color:var(--danger)}.error[hidden]{display:none}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}@container (max-width: 48em){.base{grid-template-columns:minmax(0,1fr)}}';Promise.all(["iswc-input","iswc-select","iswc-option","iswc-button","iswc-badge","iswc-icon"].map(m=>Be(m)));De("es",{warehouseTreeTitle:"Bodegas",warehouseTreeEmpty:"No hay bodegas",warehouseTreeStockTitle:"Existencias",warehouseTreeNoStock:"Esta bodega no tiene existencias",warehouseTreeItems:m=>`${String(m)} insumos`,warehouseTreeUnits:m=>`${String(m)} unidades`,warehouseTreeLow:"Bajo minimo",warehouseTreeTotal:"Total",warehouseTreeTransferTitle:"Traspaso entre bodegas",warehouseTreeOrigin:"Bodega de origen",warehouseTreeTarget:"Bodega de destino",warehouseTreeItem:"Insumo",warehouseTreeAmount:"Cantidad",warehouseTreeSend:"Transferir",warehouseTreeSameWarehouse:"El origen y el destino deben ser bodegas distintas",warehouseTreeNoItem:"Elige el insumo a transferir",warehouseTreeNoAmount:"Escribe una cantidad mayor que cero",warehouseTreeNoStockInOrigin:"La bodega de origen no tiene existencias de ese insumo",warehouseTreeNotEnough:(m,z)=>`La bodega de origen solo tiene ${String(m)} ${String(z)}`,warehouseTreeTransferDone:(m,z,e,i,s)=>`Traspaso de ${String(m)} ${String(z)} de ${String(e)}: de ${String(i)} a ${String(s)}`,warehouseTreeSelected:m=>`Bodega seleccionada: ${String(m)}`,warehouseTreeExpanded:m=>`${String(m)} desplegada`,warehouseTreeCollapsed:m=>`${String(m)} plegada`});var Ce=3,oe,re,ae,ne,de,ce,he,le,ue,me,ge,pe,be,r,R,P,U,M,q,K,G,Q,V,X,Y,B,k,C,T,t,we,fe,ve,$e,Se,D,Z,I,ke,Te,j,A,L,_,H,xe,O,v,l=class extends(be=Ne,pe=[$()],ge=[$()],me=[$()],ue=[$()],le=[$()],he=[$()],ce=[N()],de=[N()],ne=[N()],ae=[N()],re=[N()],oe=[Ee(["warehouses","stock"])],be){constructor(){super(...arguments);c(r,5,this);h(this,t);h(this,R,c(r,8,this,"")),c(r,11,this);h(this,P,c(r,12,this,"")),c(r,15,this);h(this,U,c(r,16,this,"")),c(r,19,this);h(this,M,c(r,20,this,"")),c(r,23,this);h(this,q,c(r,24,this,"")),c(r,27,this);h(this,K,c(r,28,this,"")),c(r,31,this);h(this,G,c(r,32,this,"")),c(r,35,this);h(this,Q,c(r,36,this,0)),c(r,39,this);h(this,V,c(r,40,this,"")),c(r,43,this);h(this,X,c(r,44,this,"")),c(r,47,this);h(this,Y,c(r,48,this,"")),c(r,51,this);h(this,B,"");h(this,k,[]);h(this,C,"");h(this,T,[]);h(this,j,e=>{let i=String(e.detail?.value??"");i&&(this.origen=i,this.insumo="",this.error="")});h(this,A,e=>{let i=String(e.detail?.value??"");i&&(this.destino=i,this.error="")});h(this,L,e=>{let i=String(e.detail?.value??"");i&&(this.insumo=i,this.error="")});h(this,_,e=>{let i=Number(e.detail?.value??"");this.cantidad=Number.isFinite(i)?i:0,this.error=""});h(this,H,()=>{let e=a(this,t,xe).call(this);if(e){this.error=e,J(this,"iswc-warehouse-error",{motivo:e});return}let i=this.bodegas.find(u=>u.id===this.origen),s=this.bodegas.find(u=>u.id===this.destino),n=this.existenciasDe(this.origen).find(u=>(u.insumo_id||u.id)===this.insumo);this.error="",J(this,"iswc-warehouse-transfer",{origen:this.origen,destino:this.destino,insumo_id:this.insumo,insumo:n?.insumo??"",cantidad:this.cantidad,unidad:n?.unidad??""}),a(this,t,O).call(this,this.t("warehouseTreeTransferDone",a(this,t,v).call(this,this.cantidad),n?.unidad??"",n?.insumo??"",i?.nombre??this.origen,s?.nombre??this.destino))})}get bodegas(){return f(this,B)===this.warehouses?f(this,k):(y(this,B,this.warehouses),y(this,k,a(this,t,$e).call(this,this.warehouses)),f(this,k))}get existencias(){return f(this,C)===this.stock?f(this,T):(y(this,C,this.stock),y(this,T,a(this,t,Se).call(this,this.stock)),f(this,T))}existenciasDe(e){return e?this.existencias.filter(i=>i.bodega_id===e):[]}totalDe(e){return this.existenciasDe(e).reduce((i,s)=>i+(Number(s.cantidad)||0),0)}cortosDe(e){return this.existenciasDe(e).filter(i=>(Number(i.cantidad)||0)<(Number(i.minimo)||0)).length}alCambiar(){a(this,t,Z).call(this)}connectedCallback(){super.connectedCallback(),a(this,t,Z).call(this)}get nodos(){let e=this.bodegas,i=new Map,s=[];for(let d of e){let b=d.padre&&e.some(F=>F.id===d.padre)?d.padre:"";if(!b){s.push(d);continue}let o=i.get(b)??[];o.push(d),i.set(b,o)}let n=d=>[...d].sort((b,o)=>b.orden-o.orden||b.nombre.localeCompare(o.nombre)),u=a(this,t,D).call(this),g=[],p=(d,b)=>{let o=n(i.get(d.id)??[]);if(g.push({bodega:d,nivel:b,tieneHijos:o.length>0,hermanos:o.length,posicion:g.length+1}),!(!o.length||!u.has(d.id)))for(let F of o)p(F,b+1)};for(let d of n(s))p(d,1);return g}render(){let e=this.nodos,i=this.bodegas,s=this.bodegas.find(o=>o.id===this.seleccion)??null,n=this.existenciasDe(this.seleccion),u=this.totalDe(this.seleccion),g=this.cortosDe(this.seleccion),p=i,d=i.filter(o=>o.id!==this.origen),b=this.existenciasDe(this.origen);return S`<div class="base" part="base">
      <div class="arbol" part="arbol">
        <h3 class="titulo" part="titulo">${this.t("warehouseTreeTitle")}</h3>
        <div class="arbol-lista" part="arbol-lista" role="tree" aria-label=${this.t("warehouseTreeTitle")}>
          ${E(e,o=>o.bodega.id,o=>a(this,t,we).call(this,o,e))}
        </div>
        <p class="vacio" part="vacio" ?hidden=${i.length>0}>${this.t("warehouseTreeEmpty")}</p>
      </div>
      <div class="detalle" part="detalle">
        <h3 class="titulo" part="titulo">${this.t("warehouseTreeStockTitle")}</h3>
        <p class="seleccion" part="seleccion">${s?s.nombre:this.t("warehouseTreeEmpty")}</p>
        <p class="resumen" part="resumen" ?hidden=${!s}>
          ${s?`${this.t("warehouseTreeTotal")}: ${a(this,t,v).call(this,u)}`:""}
        </p>
        <ul class="existencias" part="existencias">
          ${E(n,o=>o.id,o=>a(this,t,fe).call(this,o))}
        </ul>
        <p class="vacio" part="vacio" ?hidden=${n.length>0}>${this.t("warehouseTreeNoStock")}</p>
        <p class="corto" part="corto" ?hidden=${g===0}>${this.t("warehouseTreeLow")} (${String(g)})</p>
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
            @iswc-change=${f(this,j)}
          >
            ${E(p,o=>o.id,o=>S`<iswc-option value=${o.id}>${o.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="destino"
            label=${this.t("warehouseTreeTarget")}
            value=${this.destino}
            @iswc-change=${f(this,A)}
          >
            ${E(d,o=>o.id,o=>S`<iswc-option value=${o.id}>${o.nombre}</iswc-option>`)}
          </iswc-select>
          <iswc-select
            class="campo"
            part="campo"
            name="insumo"
            label=${this.t("warehouseTreeItem")}
            value=${this.insumo}
            @iswc-change=${f(this,L)}
          >
            ${E(b,o=>o.insumo_id||o.id,o=>S`<iswc-option value=${o.insumo_id||o.id}>${o.insumo}</iswc-option>`)}
          </iswc-select>
          <iswc-input
            class="campo"
            part="campo"
            name="cantidad"
            type="number"
            inputmode="decimal"
            min="0"
            label=${this.t("warehouseTreeAmount")}
            value=${a(this,t,v).call(this,this.cantidad)}
            @iswc-input=${f(this,_)}
          ></iswc-input>
        </div>
        <iswc-button
          class="enviar"
          part="enviar"
          variant="solid"
          color="brand"
          @click=${f(this,H)}
        >${this.t("warehouseTreeSend")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${a(this,t,ve).call(this)}</span>
      </div>
    </div>`}};r=W(be),R=new WeakMap,P=new WeakMap,U=new WeakMap,M=new WeakMap,q=new WeakMap,K=new WeakMap,G=new WeakMap,Q=new WeakMap,V=new WeakMap,X=new WeakMap,Y=new WeakMap,B=new WeakMap,k=new WeakMap,C=new WeakMap,T=new WeakMap,t=new WeakSet,we=function(e,i){let s=a(this,t,D).call(this).has(e.bodega.id),n=(this.foco||i[0]?.bodega.id||"")===e.bodega.id,u=this.totalDe(e.bodega.id),g=this.t("warehouseTreeItems",String(this.existenciasDe(e.bodega.id).length));return S`<div
      class="nodo"
      part="nodo"
      role="treeitem"
      tabindex=${n?"0":"-1"}
      data-bodega=${e.bodega.id}
      aria-level=${String(e.nivel)}
      aria-posinset=${String(e.posicion)}
      aria-setsize=${String(e.hermanos)}
      aria-selected=${this.seleccion===e.bodega.id?"true":"false"}
      aria-expanded=${e.tieneHijos?s?"true":"false":null}
      @click=${()=>a(this,t,I).call(this,e.bodega)}
      @keydown=${p=>a(this,t,Te).call(this,p,e,i)}
    >
      <button
        class="desplegar"
        part="desplegar"
        type="button"
        tabindex="-1"
        ?hidden=${!e.tieneHijos}
        aria-hidden="true"
        @click=${p=>a(this,t,ke).call(this,p,e.bodega)}
      >
        <iswc-icon slot="start" icon=${s?"mdi:chevron-down":"mdi:chevron-right"} aria-hidden="true"></iswc-icon>
      </button>
      <span class="nombre" part="nombre">${e.bodega.nombre}</span>
      <span class="resumen-nodo" part="resumen-nodo">${g} · ${a(this,t,v).call(this,u)}</span>
    </div>`},fe=function(e){let i=(Number(e.cantidad)||0)<(Number(e.minimo)||0);return S`<li class="existencia" part="existencia">
      <span class="insumo" part="insumo">${e.insumo}</span>
      <span class="cantidad" part="cantidad">${a(this,t,v).call(this,e.cantidad)} ${e.unidad}</span>
      <iswc-badge
        class="corto-insumo"
        part="corto-insumo"
        color=${i?"danger":"neutral"}
        ?hidden=${!i}
      >${this.t("warehouseTreeLow")}</iswc-badge>
    </li>`},ve=function(){return this.error?this.error:this.anuncio},$e=function(e){if(!e)return[];try{let i=JSON.parse(e),s=ie.safeParse(i);return s.success?s.data:[]}catch{return[]}},Se=function(e){if(!e)return[];try{let i=JSON.parse(e),s=se.safeParse(i);return s.success?s.data:[]}catch{return[]}},D=function(){if(!this.expanded){let e=new Set,i=new Set(this.bodegas.map(s=>s.id));for(let s of this.bodegas)(!s.padre||!i.has(s.padre))&&e.add(s.id);return e}try{let e=JSON.parse(this.expanded);return Array.isArray(e)?new Set(e.map(i=>String(i))):new Set}catch{return new Set}},Z=function(){let e=new Set(this.bodegas.map(n=>n.id));this.seleccion&&!e.has(this.seleccion)&&(this.seleccion=""),this.origen&&!e.has(this.origen)&&(this.origen=""),this.destino&&!e.has(this.destino)&&(this.destino="");let i=this.nodos.map(n=>n.bodega.id);i.includes(this.foco)||(this.foco=i[0]??"");let s=this.existenciasDe(this.origen);this.insumo&&!s.some(n=>(n.insumo_id||n.id)===this.insumo)&&(this.insumo=s[0]?s[0].insumo_id||s[0].id:"")},I=function(e){this.seleccion=e.id,this.foco=e.id,a(this,t,O).call(this,this.t("warehouseTreeSelected",e.nombre)),J(this,"iswc-warehouse-select",{id:e.id,nombre:e.nombre,bodega:e})},ke=function(e,i){e.stopPropagation();let s=a(this,t,D).call(this),n=s.has(i.id);n?s.delete(i.id):s.add(i.id),this.expanded=JSON.stringify([...s]),this.foco=i.id,a(this,t,O).call(this,this.t(n?"warehouseTreeCollapsed":"warehouseTreeExpanded",i.nombre))},Te=function(e,i,s){let n=e,u=s.findIndex(d=>d.bodega.id===i.bodega.id);if(u<0)return;let g=a(this,t,D).call(this),p=d=>{d<0||d>=s.length||(this.foco=s[d].bodega.id)};switch(n.key){case"ArrowDown":p(u+1);break;case"ArrowUp":p(u-1);break;case"Home":p(0);break;case"End":p(s.length-1);break;case"ArrowRight":i.tieneHijos&&!g.has(i.bodega.id)?(g.add(i.bodega.id),this.expanded=JSON.stringify([...g]),this.foco=i.bodega.id):p(u+1);break;case"ArrowLeft":{let d=s.slice(0,u).reverse().find(b=>b.nivel<i.nivel);i.tieneHijos&&g.has(i.bodega.id)?(g.delete(i.bodega.id),this.expanded=JSON.stringify([...g]),this.foco=i.bodega.id):d&&p(s.indexOf(d));break}case"Enter":case" ":a(this,t,I).call(this,i.bodega);break;default:return}n.preventDefault()},j=new WeakMap,A=new WeakMap,L=new WeakMap,_=new WeakMap,H=new WeakMap,xe=function(){if(!this.origen||!this.destino)return this.t("warehouseTreeSameWarehouse");if(this.origen===this.destino)return this.t("warehouseTreeSameWarehouse");if(!this.insumo)return this.t("warehouseTreeNoItem");if(!(this.cantidad>0))return this.t("warehouseTreeNoAmount");let e=this.existenciasDe(this.origen).find(i=>(i.insumo_id||i.id)===this.insumo);return e?(Number(e.cantidad)||0)<this.cantidad?this.t("warehouseTreeNotEnough",a(this,t,v).call(this,e.cantidad),e.unidad):null:this.t("warehouseTreeNoStockInOrigin")},O=function(e){this.error="",this.anuncio=e},v=function(e){return Number.isFinite(e)?String(Number(e.toFixed(Ce))):""},w(r,4,"warehouses",pe,l,R),w(r,4,"stock",ge,l,P),w(r,4,"seleccion",me,l,U),w(r,4,"origen",ue,l,M),w(r,4,"destino",le,l,q),w(r,4,"expanded",he,l,K),w(r,4,"insumo",ce,l,G),w(r,4,"cantidad",de,l,Q),w(r,4,"foco",ne,l,V),w(r,4,"error",ae,l,X),w(r,4,"anuncio",re,l,Y),w(r,1,"alCambiar",oe,l),ee(r,l),x(l,"tag","iswc-warehouse-tree"),x(l,"css",te),x(l,"shadowInit",{mode:"open",delegatesFocus:!0}),x(l,"deps",["iswc-button","iswc-badge","iswc-icon"]);ye(l);
