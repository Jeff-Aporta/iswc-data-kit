import{A as J,B as U}from"../../../../_chunks/chunk-7SEGXDTP.mjs";import{a as _,b as B,c as r,d as h,e as v,f as u,g as c,h as k,i as a}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ct,emit as D}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as dt,prop as y,state as z,watch as lt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-reactive.min.mjs";import{html as q,repetir as ut}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as ht}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/localize.min.mjs";import{pedirTag as mt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/pedir-tag.min.mjs";var W=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(9em,1fr));gap:.5em}.campo{min-inline-size:0}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-existencia,.celda-diferencia{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-conteo{inline-size:8em}.conteo{inline-size:100%}.linea[data-tipo=faltante] .celda-diferencia,.linea[data-tipo=faltante] .celda-estado{color:var(--iswc-color-danger)}.linea[data-tipo=sobrante] .celda-diferencia,.linea[data-tipo=sobrante] .celda-estado{color:var(--iswc-color-warning)}.linea[data-tipo=contado] .celda-diferencia,.linea[data-tipo=contado] .celda-estado{color:var(--iswc-color-success)}.linea[data-tipo=sin-contar] .celda-estado{color:var(--iswc-text-soft)}.resumen{display:flex;flex-wrap:wrap;gap:.75em;margin:.5em 0 0;font-size:.875em;font-variant-numeric:tabular-nums}.resumen-item{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.ajustar{margin-block-start:.25em;justify-self:start}.error{margin:.5em 0 0;font-size:.875em;color:var(--iswc-color-danger)}.error[hidden]{display:none}.sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-input","iswc-button","iswc-icon"].map(s=>mt(s)));ht("es",{stockCountTitle:"Toma de inventario",stockCountWarehouse:"Bodega",stockCountDate:"Fecha",stockCountItem:"Insumo",stockCountStock:"Existencia",stockCountCount:"Conteo",stockCountDifference:"Diferencia",stockCountState:"Estado",stockCountStateUncounted:"Sin contar",stockCountStateCounted:"Contado",stockCountStateShort:"Faltante",stockCountStateOver:"Sobrante",stockCountCountOf:s=>`Conteo de ${String(s)}`,stockCountQuantity:(s,g)=>`${String(s)} ${String(g)}`.trim(),stockCountEmpty:"No hay insumos que contar",stockCountShortTotal:"Faltantes",stockCountOverTotal:"Sobrantes",stockCountNet:"Diferencia neta",stockCountGenerate:"Generar ajuste",stockCountNoCounts:"Cuenta al menos un insumo antes de generar el ajuste",stockCountGenerated:s=>`Ajuste generado con ${String(s)} lineas`,stockCountCounted:(s,g)=>`Conteo de ${String(s)}: diferencia ${String(g)}`});var et=3,pt=()=>{let s=new Date,g=String(s.getMonth()+1).padStart(2,"0"),t=String(s.getDate()).padStart(2,"0");return`${String(s.getFullYear())}-${g}-${t}`},f=s=>Number.isFinite(s)?Number(s.toFixed(et)):0,Q,Y,H,K,V,X,Z,I,tt,o,F,j,O,L,G,R,P,$,b,w,C,e,nt,ot,it,A,at,E,T,N,st,rt,m,M,d=class extends(tt=dt,I=[y()],Z=[y()],X=[y()],V=[y()],K=[z()],H=[z()],Y=[z()],Q=[lt(["existencias","conteos"])],tt){constructor(){super(...arguments);r(o,5,this);c(this,e);c(this,F,r(o,8,this,"")),r(o,11,this);c(this,j,r(o,12,this,"")),r(o,15,this);c(this,O,r(o,16,this,"")),r(o,19,this);c(this,L,r(o,20,this,"")),r(o,23,this);c(this,G,r(o,24,this,{})),r(o,27,this);c(this,R,r(o,28,this,"")),r(o,31,this);c(this,P,r(o,32,this,"")),r(o,35,this);c(this,$,"");c(this,b,[]);c(this,w,"");c(this,C,[]);c(this,E,t=>{this.bodega=String(t.detail?.value??"")});c(this,T,t=>{this.fecha=String(t.detail?.value??"")});c(this,N,()=>{let t=this.lineasContadas;if(!t.length){let l=this.t("stockCountNoCounts");this.error=l,this.anuncio=l,D(this,"iswc-stock-count-error",{motivo:l});return}this.error="";let n=t.filter(l=>l.diferencia<0).length,i=t.filter(l=>l.diferencia>0).length,p=`ti-${String(Date.now().toString(36))}`;this.anuncio=this.t("stockCountGenerated",String(t.length)),D(this,"iswc-stock-count-adjust",{id:p,fecha:this.fecha,bodega:this.bodega,lineas:t.map(l=>({...l})),total_lineas:t.length,faltantes:n,sobrantes:i,diferencia_neta:this.diferenciaNeta})})}get existenciasDatos(){return u(this,$)===this.existencias?u(this,b):(k(this,$,this.existencias),k(this,b,a(this,e,st).call(this,this.existencias)),u(this,b))}get conteosDatos(){return u(this,w)===this.conteos?u(this,C):(k(this,w,this.conteos),k(this,C,a(this,e,rt).call(this,this.conteos)),u(this,C))}get lineas(){return this.existenciasDatos.map(t=>{let n=Object.prototype.hasOwnProperty.call(this.conteo,t.id),i=n?f(this.conteo[t.id]??0):0,p=n?f(i-t.cantidad):0;return{id:t.id,nombre:t.nombre,unidad:t.unidad,existencia:t.cantidad,conteo:i,diferencia:p,tipo:a(this,e,ot).call(this,n,p)}})}get lineasContadas(){return this.lineas.filter(t=>t.tipo!=="sin-contar")}get totalFaltante(){return f(this.lineasContadas.filter(t=>t.diferencia<0).reduce((t,n)=>t+Math.abs(n.diferencia),0))}get totalSobrante(){return f(this.lineasContadas.filter(t=>t.diferencia>0).reduce((t,n)=>t+n.diferencia,0))}get diferenciaNeta(){return f(this.lineasContadas.reduce((t,n)=>t+n.diferencia,0))}alCambiar(){a(this,e,A).call(this)}connectedCallback(){super.connectedCallback(),this.fecha||(this.fecha=pt()),a(this,e,A).call(this)}actualizado(){this.estado("contando",this.lineasContadas.length>0),this.estado("diferencia",this.lineasContadas.some(t=>t.diferencia!==0))}render(){let t=this.lineas,n=this.lineasContadas.length;return q`<div class="base" part="base">
      <section class="toma" part="toma" aria-label=${this.t("stockCountTitle")}>
        <h3 class="titulo" part="titulo">${this.t("stockCountTitle")}</h3>
        <div class="campos" part="campos">
          <iswc-input
            class="campo"
            part="campo"
            name="bodega"
            label=${this.t("stockCountWarehouse")}
            value=${this.bodega}
            @iswc-input=${u(this,E)}
          ></iswc-input>
          <iswc-input
            class="campo"
            part="campo"
            name="fecha"
            label=${this.t("stockCountDate")}
            value=${this.fecha}
            @iswc-input=${u(this,T)}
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
            ${ut(t,i=>i.id,i=>a(this,e,nt).call(this,i))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("stockCountEmpty")}</p>
        <p class="resumen" part="resumen">
          <span class="resumen-item" part="resumen-item">${this.t("stockCountShortTotal")}: ${a(this,e,m).call(this,this.totalFaltante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountOverTotal")}: ${a(this,e,m).call(this,this.totalSobrante)}</span>
          <span class="resumen-item" part="resumen-item">${this.t("stockCountNet")}: ${a(this,e,m).call(this,this.diferenciaNeta)}</span>
        </p>
        <iswc-button
          class="ajustar"
          part="ajustar"
          variant="solid"
          color="brand"
          @click=${u(this,N)}
        >${this.t("stockCountGenerate")}</iswc-button>
        <p class="error" part="error" ?hidden=${!this.error}>${this.error}</p>
        <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
      </section>
    </div>`}};o=_(tt),F=new WeakMap,j=new WeakMap,O=new WeakMap,L=new WeakMap,G=new WeakMap,R=new WeakMap,P=new WeakMap,$=new WeakMap,b=new WeakMap,w=new WeakMap,C=new WeakMap,e=new WeakSet,nt=function(t){let n=t.tipo!=="sin-contar";return q`<tr class="linea" part="linea" data-tipo=${t.tipo}>
      <td class="celda-insumo" part="celda-insumo">${t.nombre}</td>
      <td class="celda-existencia" part="celda-existencia">${a(this,e,m).call(this,t.existencia)} ${t.unidad}</td>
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
          value=${n?a(this,e,m).call(this,t.conteo):""}
          @iswc-input=${i=>a(this,e,at).call(this,t.id,i)}
        ></iswc-input>
      </td>
      <td class="celda-diferencia" part="celda-diferencia">${n?a(this,e,M).call(this,t.diferencia):"\u2014"}</td>
      <td class="celda-estado" part="celda-estado">${a(this,e,it).call(this,t.tipo)}</td>
    </tr>`},ot=function(t,n){return t?n<0?"faltante":n>0?"sobrante":"contado":"sin-contar"},it=function(t){return t==="faltante"?this.t("stockCountStateShort"):t==="sobrante"?this.t("stockCountStateOver"):t==="contado"?this.t("stockCountStateCounted"):this.t("stockCountStateUncounted")},A=function(){let t={...this.conteo};for(let n of this.conteosDatos)t[n.id]=f(n.conteo);this.conteo=t},at=function(t,n){let i=String(n.detail?.value??"");if(!i.trim()){let x={...this.conteo};delete x[t],this.conteo=x,this.error="";return}let p=Number(i),l=Number.isFinite(p)?f(p):0;this.conteo={...this.conteo,[t]:l};let S=this.lineas.find(x=>x.id===t);this.error="",this.anuncio=this.t("stockCountCounted",S?.nombre??t,a(this,e,M).call(this,S?.diferencia??0)),D(this,"iswc-stock-count-count",{insumo_id:t,insumo:S?.nombre??"",conteo:l,diferencia:S?.diferencia??0})},E=new WeakMap,T=new WeakMap,N=new WeakMap,st=function(t){if(!t)return[];try{let n=JSON.parse(t),i=J.safeParse(n);return i.success?i.data:[]}catch{return[]}},rt=function(t){if(!t)return[];try{let n=JSON.parse(t),i=U.safeParse(n);return i.success?i.data:[]}catch{return[]}},m=function(t){return Number.isFinite(t)?String(Number(t.toFixed(et))):"0"},M=function(t){return t>0?`+${a(this,e,m).call(this,t)}`:a(this,e,m).call(this,t)},h(o,4,"existencias",I,d,F),h(o,4,"conteos",Z,d,j),h(o,4,"bodega",X,d,O),h(o,4,"fecha",V,d,L),h(o,4,"conteo",K,d,G),h(o,4,"error",H,d,R),h(o,4,"anuncio",Y,d,P),h(o,1,"alCambiar",Q,d),B(o,d),v(d,"tag","iswc-stock-count"),v(d,"css",W),v(d,"shadowInit",{mode:"open",delegatesFocus:!0}),v(d,"deps",["iswc-input","iswc-button"]);ct(d);
