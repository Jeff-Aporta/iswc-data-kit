import{a as Y,b as B,c,d as m,e as k,f as h,g as u,h as $,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as mt,emit as L}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as pt,prop as E,state as j,watch as ft}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/iswc-reactive.min.mjs";import{html as q,repetir as bt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as gt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/localize.min.mjs";import{pedirTag as Ct}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/core/pedir-tag.min.mjs";import{z as s}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@9c60537221ee77c69cea876345bb2d0516ddf8e5/dist/cdn/lib/zod.min.mjs";var ut=s.object({id:s.string().min(1),nombre:s.string().default(""),unidad:s.string().default(""),cantidad:s.number().default(0)}),J=s.array(ut),dt=s.object({id:s.string().min(1),conteo:s.number().default(0)}),U=s.array(dt),lt=["sin-contar","contado","faltante","sobrante"],ht=s.object({id:s.string().min(1),nombre:s.string().default(""),unidad:s.string().default(""),existencia:s.number().default(0),conteo:s.number().default(0),diferencia:s.number().default(0),tipo:s.enum(lt).default("sin-contar")}),$t=s.array(ht);var W=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:.5em}.campo{min-inline-size:0}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-existencia,.celda-diferencia{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-conteo{inline-size:8em}.conteo{inline-size:100%}.linea[data-tipo=faltante] .celda-diferencia,.linea[data-tipo=faltante] .celda-estado{color:var(--iswc-color-danger)}.linea[data-tipo=sobrante] .celda-diferencia,.linea[data-tipo=sobrante] .celda-estado{color:var(--iswc-color-warning)}.linea[data-tipo=contado] .celda-diferencia,.linea[data-tipo=contado] .celda-estado{color:var(--iswc-color-success)}.linea[data-tipo=sin-contar] .celda-estado{color:var(--iswc-text-soft)}.resumen{display:flex;flex-wrap:wrap;gap:.75em;margin:.5em 0 0;font-size:.875em;font-variant-numeric:tabular-nums}.resumen-item{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.ajustar{margin-block-start:.25em;justify-self:start}.error{margin:.5em 0 0;font-size:.875em;color:var(--iswc-color-danger)}.error[hidden]{display:none}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-input","iswc-button","iswc-icon"].map(r=>Ct(r)));gt("es",{stockCountTitle:"Toma de inventario",stockCountWarehouse:"Bodega",stockCountDate:"Fecha",stockCountItem:"Insumo",stockCountStock:"Existencia",stockCountCount:"Conteo",stockCountDifference:"Diferencia",stockCountState:"Estado",stockCountStateUncounted:"Sin contar",stockCountStateCounted:"Contado",stockCountStateShort:"Faltante",stockCountStateOver:"Sobrante",stockCountCountOf:r=>`Conteo de ${String(r)}`,stockCountQuantity:(r,g)=>`${String(r)} ${String(g)}`.trim(),stockCountEmpty:"No hay insumos que contar",stockCountShortTotal:"Faltantes",stockCountOverTotal:"Sobrantes",stockCountNet:"Diferencia neta",stockCountGenerate:"Generar ajuste",stockCountNoCounts:"Cuenta al menos un insumo antes de generar el ajuste",stockCountGenerated:r=>`Ajuste generado con ${String(r)} lineas`,stockCountCounted:(r,g)=>`Conteo de ${String(r)}: diferencia ${String(g)}`});var nt=3,vt=()=>{let r=new Date,g=String(r.getMonth()+1).padStart(2,"0"),t=String(r.getDate()).padStart(2,"0");return`${String(r.getFullYear())}-${g}-${t}`},b=r=>Number.isFinite(r)?Number(r.toFixed(nt)):0,Q,H,K,V,X,Z,I,tt,et,o,D,F,O,_,P,G,R,S,C,w,v,e,ot,it,st,A,at,N,T,z,rt,ct,p,M,d=class extends(et=pt,tt=[E()],I=[E()],Z=[E()],X=[E()],V=[j()],K=[j()],H=[j()],Q=[ft(["existencias","conteos"])],et){constructor(){super(...arguments);c(o,5,this);u(this,e);u(this,D,c(o,8,this,"")),c(o,11,this);u(this,F,c(o,12,this,"")),c(o,15,this);u(this,O,c(o,16,this,"")),c(o,19,this);u(this,_,c(o,20,this,"")),c(o,23,this);u(this,P,c(o,24,this,{})),c(o,27,this);u(this,G,c(o,28,this,"")),c(o,31,this);u(this,R,c(o,32,this,"")),c(o,35,this);u(this,S,"");u(this,C,[]);u(this,w,"");u(this,v,[]);u(this,N,t=>{this.bodega=String(t.detail?.value??"")});u(this,T,t=>{this.fecha=String(t.detail?.value??"")});u(this,z,()=>{let t=this.lineasContadas;if(!t.length){let l=this.t("stockCountNoCounts");this.error=l,this.anuncio=l,L(this,"iswc-stock-count-error",{motivo:l});return}this.error="";let n=t.filter(l=>l.diferencia<0).length,i=t.filter(l=>l.diferencia>0).length,f=`ti-${String(Date.now().toString(36))}`;this.anuncio=this.t("stockCountGenerated",String(t.length)),L(this,"iswc-stock-count-adjust",{id:f,fecha:this.fecha,bodega:this.bodega,lineas:t.map(l=>({...l})),total_lineas:t.length,faltantes:n,sobrantes:i,diferencia_neta:this.diferenciaNeta})})}get existenciasDatos(){return h(this,S)===this.existencias?h(this,C):($(this,S,this.existencias),$(this,C,a(this,e,rt).call(this,this.existencias)),h(this,C))}get conteosDatos(){return h(this,w)===this.conteos?h(this,v):($(this,w,this.conteos),$(this,v,a(this,e,ct).call(this,this.conteos)),h(this,v))}get lineas(){return this.existenciasDatos.map(t=>{let n=Object.prototype.hasOwnProperty.call(this.conteo,t.id),i=n?b(this.conteo[t.id]??0):0,f=n?b(i-t.cantidad):0;return{id:t.id,nombre:t.nombre,unidad:t.unidad,existencia:t.cantidad,conteo:i,diferencia:f,tipo:a(this,e,it).call(this,n,f)}})}get lineasContadas(){return this.lineas.filter(t=>t.tipo!=="sin-contar")}get totalFaltante(){return b(this.lineasContadas.filter(t=>t.diferencia<0).reduce((t,n)=>t+Math.abs(n.diferencia),0))}get totalSobrante(){return b(this.lineasContadas.filter(t=>t.diferencia>0).reduce((t,n)=>t+n.diferencia,0))}get diferenciaNeta(){return b(this.lineasContadas.reduce((t,n)=>t+n.diferencia,0))}alCambiar(){a(this,e,A).call(this)}connectedCallback(){super.connectedCallback(),this.fecha||(this.fecha=vt()),a(this,e,A).call(this)}actualizado(){this.estado("contando",this.lineasContadas.length>0),this.estado("diferencia",this.lineasContadas.some(t=>t.diferencia!==0))}render(){let t=this.lineas,n=this.lineasContadas.length;return q`<div class="base" part="base">
      <section class="toma" part="toma" aria-label=${this.t("stockCountTitle")}>
        <h3 class="titulo" part="titulo">${this.t("stockCountTitle")}</h3>
        <div class="campos" part="campos">
          <iswc-input
            class="campo"
            part="campo"
            name="bodega"
            label=${this.t("stockCountWarehouse")}
            value=${this.bodega}
            @iswc-input=${h(this,N)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t("stockCountDate")}
            value=${this.fecha}
            @iswc-input=${h(this,T)}
          ></iswc-input>
        </div>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("stockCountTitle")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("stockCountItem")}</th>
              <th scope="col">${this.t("stockCountStock")}</th>
              <th scope="col">${this.t("stockCountCount")}</th>
              <th scope="col">${this.t("stockCountDifference")}</th>
              <th scope="col">${this.t("stockCountState")}</th>
            </tr>
          </thead>
          <tbody>
            ${bt(t,i=>i.id,i=>a(this,e,ot).call(this,i))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("stockCountEmpty")}</p>
        <p class="resumen" part="resumen">
          <span class="resumen-item" part="resumen-item">${this.t("stockCountShortTotal")}: ${a(this,e,p).call(this,this.totalFaltante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountOverTotal")}: ${a(this,e,p).call(this,this.totalSobrante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountNet")}: ${a(this,e,p).call(this,this.diferenciaNeta)}</span>
        </p>
        <iswc-button
          class="ajustar"
          part="ajustar"
          variant="solid"
          color="brand"
          @click=${h(this,z)}
        >${this.t("stockCountGenerate")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
      </section>
    </div>`}};o=Y(et),D=new WeakMap,F=new WeakMap,O=new WeakMap,_=new WeakMap,P=new WeakMap,G=new WeakMap,R=new WeakMap,S=new WeakMap,C=new WeakMap,w=new WeakMap,v=new WeakMap,e=new WeakSet,ot=function(t){let n=t.tipo!=="sin-contar";return q`<tr class="linea" part="linea" data-tipo=${t.tipo}>
      <td class="celda-insumo" part="celda-insumo">${t.nombre}</td>
      <td class="celda-existencia" part="celda-existencia">${a(this,e,p).call(this,t.existencia)} ${t.unidad}</td>
      <td class="celda-conteo" part="celda-conteo">
        <iswc-input
          class="conteo"
          part="conteo"
          name=${`conteo-${t.id}`}
          type="number"
          inputmode="decimal"
          min="0"
          label-placement="float"
          label=${this.t("stockCountCountOf",t.nombre)}
          value=${n?a(this,e,p).call(this,t.conteo):""}
          @iswc-input=${i=>a(this,e,at).call(this,t.id,i)}
        ></iswc-input>
      </td>
      <td class="celda-diferencia" part="celda-diferencia">${n?a(this,e,M).call(this,t.diferencia):"\u2014"}</td>
      <td class="celda-estado" part="celda-estado">${a(this,e,st).call(this,t.tipo)}</td>
    </tr>`},it=function(t,n){return t?n<0?"faltante":n>0?"sobrante":"contado":"sin-contar"},st=function(t){return t==="faltante"?this.t("stockCountStateShort"):t==="sobrante"?this.t("stockCountStateOver"):t==="contado"?this.t("stockCountStateCounted"):this.t("stockCountStateUncounted")},A=function(){let t={...this.conteo};for(let n of this.conteosDatos)t[n.id]=b(n.conteo);this.conteo=t},at=function(t,n){let i=String(n.detail?.value??"");if(!i.trim()){let y={...this.conteo};delete y[t],this.conteo=y,this.error="";return}let f=Number(i),l=Number.isFinite(f)?b(f):0;this.conteo={...this.conteo,[t]:l};let x=this.lineas.find(y=>y.id===t);this.error="",this.anuncio=this.t("stockCountCounted",x?.nombre??t,a(this,e,M).call(this,x?.diferencia??0)),L(this,"iswc-stock-count-count",{insumo_id:t,insumo:x?.nombre??"",conteo:l,diferencia:x?.diferencia??0})},N=new WeakMap,T=new WeakMap,z=new WeakMap,rt=function(t){if(!t)return[];try{let n=JSON.parse(t),i=J.safeParse(n);return i.success?i.data:[]}catch{return[]}},ct=function(t){if(!t)return[];try{let n=JSON.parse(t),i=U.safeParse(n);return i.success?i.data:[]}catch{return[]}},p=function(t){return Number.isFinite(t)?String(Number(t.toFixed(nt))):"0"},M=function(t){return t>0?`+${a(this,e,p).call(this,t)}`:a(this,e,p).call(this,t)},m(o,4,"existencias",tt,d,D),m(o,4,"conteos",I,d,F),m(o,4,"bodega",Z,d,O),m(o,4,"fecha",X,d,_),m(o,4,"conteo",V,d,P),m(o,4,"error",K,d,G),m(o,4,"anuncio",H,d,R),m(o,1,"alCambiar",Q,d),B(o,d),k(d,"tag","iswc-stock-count"),k(d,"css",W),k(d,"shadowInit",{mode:"open",delegatesFocus:!0}),k(d,"deps",["iswc-input","iswc-button"]);mt(d);
