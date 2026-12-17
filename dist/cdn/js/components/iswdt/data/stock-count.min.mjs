import{a as B,b as J,c,d as h,e as k,f as m,g as d,h as $,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ht,emit as L}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as pt,prop as E,state as j,watch as ft}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/core/iswc-reactive.min.mjs";import{html as Q,repetir as bt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as gt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/core/localize.min.mjs";import{pedirTag as Ct}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/core/pedir-tag.min.mjs";import{z as i}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@bf4028d1d8f538a32ad7b5b30e16e8fb465c581b/dist/cdn/lib/zod.min.mjs";var dt=i.object({id:i.string().min(1),nombre:i.string().default(""),unidad:i.string().default(""),cantidad:i.number().default(0)}),U=i.array(dt),ut=i.object({id:i.string().min(1),conteo:i.number().default(0)}),W=i.array(ut),lt=["sin-contar","contado","faltante","sobrante"],mt=i.object({id:i.string().min(1),nombre:i.string().default(""),unidad:i.string().default(""),existencia:i.number().default(0),conteo:i.number().default(0),diferencia:i.number().default(0),tipo:i.enum(lt).default("sin-contar")}),$t=i.array(mt);var q=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:.5em}.campo{min-inline-size:0}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-existencia,.celda-diferencia{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-conteo{inline-size:8em}.conteo{inline-size:100%}.linea[data-tipo=faltante] .celda-diferencia,.linea[data-tipo=faltante] .celda-estado{color:var(--iswc-color-danger)}.linea[data-tipo=sobrante] .celda-diferencia,.linea[data-tipo=sobrante] .celda-estado{color:var(--iswc-color-warning)}.linea[data-tipo=contado] .celda-diferencia,.linea[data-tipo=contado] .celda-estado{color:var(--iswc-color-success)}.linea[data-tipo=sin-contar] .celda-estado{color:var(--iswc-text-soft)}.resumen{display:flex;flex-wrap:wrap;gap:.75em;margin:.5em 0 0;font-size:.875em;font-variant-numeric:tabular-nums}.resumen-item{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.ajustar{margin-block-start:.25em;justify-self:start}.error{margin:.5em 0 0;font-size:.875em;color:var(--iswc-color-danger)}.error[hidden]{display:none}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-input","iswc-button","iswc-icon"].map(r=>Ct(r)));gt("es",{stockCountTitle:"Toma de inventario",stockCountWarehouse:"Bodega",stockCountDate:"Fecha",stockCountItem:"Insumo",stockCountStock:"Existencia",stockCountCount:"Conteo",stockCountDifference:"Diferencia",stockCountState:"Estado",stockCountStateUncounted:"Sin contar",stockCountStateCounted:"Contado",stockCountStateShort:"Faltante",stockCountStateOver:"Sobrante",stockCountCountOf:r=>`Conteo de ${String(r)}`,stockCountQuantity:(r,g)=>`${String(r)} ${String(g)}`.trim(),stockCountEmpty:"No hay insumos que contar",stockCountShortTotal:"Faltantes",stockCountOverTotal:"Sobrantes",stockCountNet:"Diferencia neta",stockCountGenerate:"Generar ajuste",stockCountNoCounts:"Cuenta al menos un insumo antes de generar el ajuste",stockCountGenerated:r=>`Ajuste generado con ${String(r)} lineas`,stockCountCounted:(r,g)=>`Conteo de ${String(r)}: diferencia ${String(g)}`});var nt=3,vt=()=>{let r=new Date,g=String(r.getMonth()+1).padStart(2,"0"),t=String(r.getDate()).padStart(2,"0");return`${String(r.getFullYear())}-${g}-${t}`},b=r=>Number.isFinite(r)?Number(r.toFixed(nt)):0,Y,H,K,V,X,Z,I,tt,et,o,D,F,O,_,P,A,G,S,C,w,v,e,ot,at,it,R,st,T,N,z,rt,ct,p,M,u=class extends(et=pt,tt=[E()],I=[E()],Z=[E()],X=[E()],V=[j()],K=[j()],H=[j()],Y=[ft(["existencias","conteos"])],et){constructor(){super(...arguments);c(o,5,this);d(this,e);d(this,D,c(o,8,this,"")),c(o,11,this);d(this,F,c(o,12,this,"")),c(o,15,this);d(this,O,c(o,16,this,"")),c(o,19,this);d(this,_,c(o,20,this,"")),c(o,23,this);d(this,P,c(o,24,this,{})),c(o,27,this);d(this,A,c(o,28,this,"")),c(o,31,this);d(this,G,c(o,32,this,"")),c(o,35,this);d(this,S,"");d(this,C,[]);d(this,w,"");d(this,v,[]);d(this,T,t=>{this.bodega=String(t.detail?.value??"")});d(this,N,t=>{this.fecha=String(t.detail?.value??"")});d(this,z,()=>{let t=this.lineasContadas;if(!t.length){let l=this.t("stockCountNoCounts");this.error=l,this.anuncio=l,L(this,"iswc-stock-count-error",{motivo:l});return}this.error="";let n=t.filter(l=>l.diferencia<0).length,a=t.filter(l=>l.diferencia>0).length,f=`ti-${String(Date.now().toString(36))}`;this.anuncio=this.t("stockCountGenerated",String(t.length)),L(this,"iswc-stock-count-adjust",{id:f,fecha:this.fecha,bodega:this.bodega,lineas:t.map(l=>({...l})),total_lineas:t.length,faltantes:n,sobrantes:a,diferencia_neta:this.diferenciaNeta})})}get existenciasDatos(){return m(this,S)===this.existencias?m(this,C):($(this,S,this.existencias),$(this,C,s(this,e,rt).call(this,this.existencias)),m(this,C))}get conteosDatos(){return m(this,w)===this.conteos?m(this,v):($(this,w,this.conteos),$(this,v,s(this,e,ct).call(this,this.conteos)),m(this,v))}get lineas(){return this.existenciasDatos.map(t=>{let n=Object.prototype.hasOwnProperty.call(this.conteo,t.id),a=n?b(this.conteo[t.id]??0):0,f=n?b(a-t.cantidad):0;return{id:t.id,nombre:t.nombre,unidad:t.unidad,existencia:t.cantidad,conteo:a,diferencia:f,tipo:s(this,e,at).call(this,n,f)}})}get lineasContadas(){return this.lineas.filter(t=>t.tipo!=="sin-contar")}get totalFaltante(){return b(this.lineasContadas.filter(t=>t.diferencia<0).reduce((t,n)=>t+Math.abs(n.diferencia),0))}get totalSobrante(){return b(this.lineasContadas.filter(t=>t.diferencia>0).reduce((t,n)=>t+n.diferencia,0))}get diferenciaNeta(){return b(this.lineasContadas.reduce((t,n)=>t+n.diferencia,0))}alCambiar(){s(this,e,R).call(this)}connectedCallback(){super.connectedCallback(),this.fecha||(this.fecha=vt()),s(this,e,R).call(this)}actualizado(){this.estado("contando",this.lineasContadas.length>0),this.estado("diferencia",this.lineasContadas.some(t=>t.diferencia!==0))}render(){let t=this.lineas,n=this.lineasContadas.length;return Q`<div class="base" part="base">
      <section class="toma" part="toma" aria-label=${this.t("stockCountTitle")}>
        <h3 class="titulo" part="titulo">${this.t("stockCountTitle")}</h3>
        <div class="campos" part="campos">
          <iswc-input
            class="campo"
            part="campo"
            name="bodega"
            label=${this.t("stockCountWarehouse")}
            value=${this.bodega}
            @iswc-input=${m(this,T)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t("stockCountDate")}
            value=${this.fecha}
            @iswc-input=${m(this,N)}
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
            ${bt(t,a=>a.id,a=>s(this,e,ot).call(this,a))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("stockCountEmpty")}</p>
        <p class="resumen" part="resumen">
          <span class="resumen-item" part="resumen-item">${this.t("stockCountShortTotal")}: ${s(this,e,p).call(this,this.totalFaltante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountOverTotal")}: ${s(this,e,p).call(this,this.totalSobrante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountNet")}: ${s(this,e,p).call(this,this.diferenciaNeta)}</span>
        </p>
        <iswc-button
          class="ajustar"
          part="ajustar"
          variant="solid"
          color="brand"
          @click=${m(this,z)}
        >${this.t("stockCountGenerate")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
      </section>
    </div>`}};o=B(et),D=new WeakMap,F=new WeakMap,O=new WeakMap,_=new WeakMap,P=new WeakMap,A=new WeakMap,G=new WeakMap,S=new WeakMap,C=new WeakMap,w=new WeakMap,v=new WeakMap,e=new WeakSet,ot=function(t){let n=t.tipo!=="sin-contar";return Q`<tr class="linea" part="linea" data-tipo=${t.tipo}>
      <td class="celda-insumo" part="celda-insumo">${t.nombre}</td>
      <td class="celda-existencia" part="celda-existencia">${s(this,e,p).call(this,t.existencia)} ${t.unidad}</td>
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
          value=${n?s(this,e,p).call(this,t.conteo):""}
          @iswc-input=${a=>s(this,e,st).call(this,t.id,a)}
        ></iswc-input>
      </td>
      <td class="celda-diferencia" part="celda-diferencia">${n?s(this,e,M).call(this,t.diferencia):"\u2014"}</td>
      <td class="celda-estado" part="celda-estado">${s(this,e,it).call(this,t.tipo)}</td>
    </tr>`},at=function(t,n){return t?n<0?"faltante":n>0?"sobrante":"contado":"sin-contar"},it=function(t){return t==="faltante"?this.t("stockCountStateShort"):t==="sobrante"?this.t("stockCountStateOver"):t==="contado"?this.t("stockCountStateCounted"):this.t("stockCountStateUncounted")},R=function(){let t={...this.conteo};for(let n of this.conteosDatos)t[n.id]=b(n.conteo);this.conteo=t},st=function(t,n){let a=String(n.detail?.value??"");if(!a.trim()){let y={...this.conteo};delete y[t],this.conteo=y,this.error="";return}let f=Number(a),l=Number.isFinite(f)?b(f):0;this.conteo={...this.conteo,[t]:l};let x=this.lineas.find(y=>y.id===t);this.error="",this.anuncio=this.t("stockCountCounted",x?.nombre??t,s(this,e,M).call(this,x?.diferencia??0)),L(this,"iswc-stock-count-count",{insumo_id:t,insumo:x?.nombre??"",conteo:l,diferencia:x?.diferencia??0})},T=new WeakMap,N=new WeakMap,z=new WeakMap,rt=function(t){if(!t)return[];try{let n=JSON.parse(t),a=U.safeParse(n);return a.success?a.data:[]}catch{return[]}},ct=function(t){if(!t)return[];try{let n=JSON.parse(t),a=W.safeParse(n);return a.success?a.data:[]}catch{return[]}},p=function(t){return Number.isFinite(t)?String(Number(t.toFixed(nt))):"0"},M=function(t){return t>0?`+${s(this,e,p).call(this,t)}`:s(this,e,p).call(this,t)},h(o,4,"existencias",tt,u,D),h(o,4,"conteos",I,u,F),h(o,4,"bodega",Z,u,O),h(o,4,"fecha",X,u,_),h(o,4,"conteo",V,u,P),h(o,4,"error",K,u,A),h(o,4,"anuncio",H,u,G),h(o,1,"alCambiar",Y,u),J(o,u),k(u,"tag","iswc-stock-count"),k(u,"css",q),k(u,"shadowInit",{mode:"open",delegatesFocus:!0}),k(u,"deps",["iswc-input","iswc-button"]);ht(u);
