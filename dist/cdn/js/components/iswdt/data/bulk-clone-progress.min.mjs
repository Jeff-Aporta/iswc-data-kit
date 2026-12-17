import{a as E,b as P,c as d,d as h,e as g,f as m,g as p,h as k,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Q,emit as w}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as U,prop as D,state as W,watch as Y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/iswc-reactive.min.mjs";import{html as l,repetir as Z}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as B}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/localize.min.mjs";import{pedirTag as tt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/core/pedir-tag.min.mjs";import{z as r}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@586fbe2a4e7bf58f7942e6e4cebbc91ba29f6057/dist/cdn/lib/zod.min.mjs";var J=["productos","proveedores","ingredientes"],G=["pendiente","en-proceso","completada","error","cancelada"],K=r.object({id:r.string().min(1),origen:r.string().default(""),destino:r.string().default(""),tipo:r.enum(J).default("productos"),estado:r.enum(G).default("pendiente"),total:r.number().default(0),completados:r.number().default(0),errores:r.number().default(0),fecha:r.string().default(""),mensaje:r.string().default("")}),R=r.array(K);var z=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.panel{display:grid;gap:.375em;padding:.75em;border:.0625em solid var(--iswc-border);border-radius:.5em;background:var(--iswc-bg-soft)}.actual-ruta{margin:0;font-weight:600}.actual-tipo{margin:0;font-size:.8125em;color:var(--iswc-text-soft)}.barra{inline-size:100%}.actual-cifras{display:flex;flex-wrap:wrap;gap:.75em;margin:0;font-size:.8125em;font-variant-numeric:tabular-nums;color:var(--iswc-text-soft)}.actual-estado{margin:0;font-size:.8125em;font-weight:600;width:fit-content;padding:.125em .5em;border-radius:62.4375em;border:.0625em solid var(--iswc-border)}.actual-estado[data-estado=en-proceso]{color:var(--iswc-color-info);border-color:var(--iswc-color-info)}.actual-estado[data-estado=completada]{color:var(--iswc-color-success);border-color:var(--iswc-color-success)}.actual-estado[data-estado=error]{color:var(--iswc-color-danger);border-color:var(--iswc-color-danger)}.actual-estado[data-estado=cancelada]{color:var(--iswc-color-warning);border-color:var(--iswc-color-warning)}.actual-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-progreso,.celda-fecha{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-acciones{display:flex;flex-wrap:wrap;gap:.25em}.celda-estado[data-estado=en-proceso]{color:var(--iswc-color-info)}.celda-estado[data-estado=completada]{color:var(--iswc-color-success)}.celda-estado[data-estado=error]{color:var(--iswc-color-danger)}.celda-estado[data-estado=cancelada]{color:var(--iswc-color-warning)}.celda-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-button","iswc-progress-bar"].map(o=>tt(o)));B("es",{bulkCloneTitle:"Clonaci\xF3n masiva",bulkCloneCurrent:"En curso",bulkCloneHistory:"Historial de clonaciones",bulkCloneEmpty:"No hay clonaciones que mostrar",bulkCloneDate:"Fecha",bulkCloneOrigin:"Origen",bulkCloneTarget:"Destino",bulkCloneType:"Datos",bulkCloneProgress:"Progreso",bulkCloneState:"Estado",bulkCloneActions:"Acciones",bulkCloneTypeProducts:"Productos",bulkCloneTypeSuppliers:"Proveedores",bulkCloneTypeIngredients:"Ingredientes",bulkCloneStatePending:"Pendiente",bulkCloneStateRunning:"En proceso",bulkCloneStateDone:"Completada",bulkCloneStateError:"Con error",bulkCloneStateCancelled:"Cancelada",bulkCloneProgressOf:(o,u)=>`${String(o)} de ${String(u)}`,bulkClonePercent:o=>`${String(o)}%`,bulkCloneRemaining:o=>`Faltan ${String(o)}`,bulkCloneErrors:o=>`Con error: ${String(o)}`,bulkCloneView:"Ver",bulkCloneCancel:"Cancelar",bulkCloneRetry:"Reintentar",bulkCloneRoute:(o,u)=>`${String(o)} \u2192 ${String(u)}`,bulkCloneAnnounce:(o,u,t,a)=>`Clonaci\xF3n: ${String(o)} de ${String(u)} elementos, ${String(t)}`});var A={productos:"bulkCloneTypeProducts",proveedores:"bulkCloneTypeSuppliers",ingredientes:"bulkCloneTypeIngredients"},v={pendiente:"bulkCloneStatePending","en-proceso":"bulkCloneStateRunning",completada:"bulkCloneStateDone",error:"bulkCloneStateError",cancelada:"bulkCloneStateCancelled"},N,j,_,H,L,n,$,S,y,C,b,e,M,F,I,T,V,O,X,x,q,i=class extends(L=U,H=[D()],_=[D()],j=[W()],N=[Y("clonaciones")],L){constructor(){super(...arguments);d(n,5,this);p(this,e);p(this,$,d(n,8,this,"")),d(n,11,this);p(this,S,d(n,12,this,"")),d(n,15,this);p(this,y,d(n,16,this,"")),d(n,19,this);p(this,C,"");p(this,b,[])}get clonacionesDatos(){return m(this,C)===this.clonaciones?m(this,b):(k(this,C,this.clonaciones),k(this,b,s(this,e,q).call(this,this.clonaciones)),m(this,b))}get enCurso(){let t=this.clonacionesDatos;if(!t.length)return null;let a=t.find(f=>f.id===this.actual);return a||(t.find(f=>f.estado==="en-proceso")??t[0]??null)}alCambiar(){s(this,e,x).call(this)}connectedCallback(){super.connectedCallback(),s(this,e,x).call(this)}actualizado(){let t=this.enCurso;this.estado("en-proceso",t?.estado==="en-proceso"),this.estado("vacio",this.clonacionesDatos.length===0)}render(){let t=this.clonacionesDatos,a=this.enCurso;return l`<div class="base" part="base">
      <section class="actual" part="actual" aria-label=${this.t("bulkCloneCurrent")}>
        <h3 class="titulo" part="titulo">${this.t("bulkCloneCurrent")}</h3>
        ${a?s(this,e,M).call(this,a):l`<p class="vacio" part="vacio">${this.t("bulkCloneEmpty")}</p>`}
      </section>
      <section class="historial" part="historial" aria-label=${this.t("bulkCloneHistory")}>
        <h3 class="titulo" part="titulo">${this.t("bulkCloneHistory")}</h3>
        <table class="tabla" part="tabla">
          <caption class="sr">${this.t("bulkCloneHistory")}</caption>
          <thead>
            <tr>
              <th scope="col">${this.t("bulkCloneDate")}</th>
              <th scope="col">${this.t("bulkCloneOrigin")}</th>
              <th scope="col">${this.t("bulkCloneTarget")}</th>
              <th scope="col">${this.t("bulkCloneType")}</th>
              <th scope="col">${this.t("bulkCloneProgress")}</th>
              <th scope="col">${this.t("bulkCloneState")}</th>
              <th scope="col">${this.t("bulkCloneActions")}</th>
            </tr>
          </thead>
          <tbody>
            ${Z(t,c=>c.id,c=>s(this,e,F).call(this,c))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("bulkCloneEmpty")}</p>
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`}};n=E(L),$=new WeakMap,S=new WeakMap,y=new WeakMap,C=new WeakMap,b=new WeakMap,e=new WeakSet,M=function(t){let a=s(this,e,T).call(this,t),c=Math.max(0,t.total-t.completados);return l`<div class="panel" part="panel" data-estado=${t.estado}>
      <p class="actual-ruta" part="actual-ruta">${this.t("bulkCloneRoute",t.origen,t.destino)}</p>
      <p class="actual-tipo" part="actual-tipo">${this.t(A[t.tipo])}</p>
      <iswc-progress-bar
        class="barra"
        part="barra"
        value=${a}
        color=${s(this,e,I).call(this,t)}
        label=${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))}
      ></iswc-progress-bar>
      <p class="actual-cifras" part="actual-cifras">
        <span class="cifra" part="cifra">${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))}</span>
        <span class="cifra" part="cifra">${this.t("bulkClonePercent",String(a))}</span>
        <span class="cifra" part="cifra">${this.t("bulkCloneRemaining",String(c))}</span>
        <span class="cifra" part="cifra">${this.t("bulkCloneErrors",String(t.errores))}</span>
      </p>
      <p class="actual-estado" part="actual-estado" data-estado=${t.estado}>${this.t(v[t.estado])}</p>
      ${t.estado==="en-proceso"?l`<iswc-button
            class="accion"
            part="accion"
            variant="outlined"
            color="danger"
            @click=${()=>s(this,e,O).call(this,t)}
          >${this.t("bulkCloneCancel")}</iswc-button>`:l``}
    </div>`},F=function(t){let a=s(this,e,T).call(this,t);return l`<tr class="fila" part="fila" data-estado=${t.estado} data-id=${t.id}>
      <td class="celda-fecha" part="celda-fecha">${t.fecha}</td>
      <td class="celda-origen" part="celda-origen">${t.origen}</td>
      <td class="celda-destino" part="celda-destino">${t.destino}</td>
      <td class="celda-tipo" part="celda-tipo">${this.t(A[t.tipo])}</td>
      <td class="celda-progreso" part="celda-progreso">
        ${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))} (${this.t("bulkClonePercent",String(a))})
      </td>
      <td class="celda-estado" part="celda-estado" data-estado=${t.estado}>${this.t(v[t.estado])}</td>
      <td class="celda-acciones" part="celda-acciones">
        <iswc-button
          class="accion"
          part="accion"
          variant="plain"
          @click=${()=>s(this,e,V).call(this,t)}
        >${this.t("bulkCloneView")}</iswc-button>
        ${t.estado==="en-proceso"?l`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              color="danger"
              @click=${()=>s(this,e,O).call(this,t)}
            >${this.t("bulkCloneCancel")}</iswc-button>`:l``}
        ${t.estado==="error"?l`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              @click=${()=>s(this,e,X).call(this,t)}
            >${this.t("bulkCloneRetry")}</iswc-button>`:l``}
      </td>
    </tr>`},I=function(t){return t.estado==="completada"?"success":t.estado==="error"?"danger":t.estado==="cancelada"?"warning":"brand"},T=function(t){if(t.total<=0)return t.estado==="completada"?100:0;let a=Math.round(t.completados/t.total*100);return Math.min(100,Math.max(0,a))},V=function(t){this.actual=t.id,w(this,"iswc-bulk-clone-progress-select",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo,estado:t.estado})},O=function(t){w(this,"iswc-bulk-clone-progress-cancel",{id:t.id,origen:t.origen,destino:t.destino,completados:t.completados,total:t.total})},X=function(t){w(this,"iswc-bulk-clone-progress-retry",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo})},x=function(){let t=this.enCurso;if(!t){this.anuncio="";return}this.anuncio=this.t("bulkCloneAnnounce",String(t.completados),String(t.total),this.t(v[t.estado]))},q=function(t){if(!t)return[];try{let a=JSON.parse(t),c=R.safeParse(a);return c.success?c.data:[]}catch{return[]}},h(n,4,"clonaciones",H,i,$),h(n,4,"actual",_,i,S),h(n,4,"anuncio",j,i,y),h(n,1,"alCambiar",N,i),P(n,i),g(i,"tag","iswc-bulk-clone-progress"),g(i,"css",z),g(i,"shadowInit",{mode:"open",delegatesFocus:!0}),g(i,"deps",["iswc-button"]);Q(i);
