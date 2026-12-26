import{a as E,b as P,c as d,d as g,e as h,f,g as u,h as w,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as Q,emit as k}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as U,prop as D,state as W,watch as Y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/iswc-reactive.min.mjs";import{html as c,repetir as Z}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as B}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/localize.min.mjs";import{pedirTag as tt}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/core/pedir-tag.min.mjs";import{z as r}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@b1157468355750c3d5896cb75fcc7359c8ae6caa/dist/cdn/lib/zod.min.mjs";var J=["productos","proveedores","ingredientes"],G=["pendiente","en-proceso","completada","error","cancelada"],K=r.object({id:r.string().min(1),origen:r.string().default(""),destino:r.string().default(""),tipo:r.enum(J).default("productos"),estado:r.enum(G).default("pendiente"),total:r.number().default(0),completados:r.number().default(0),errores:r.number().default(0),fecha:r.string().default(""),mensaje:r.string().default("")}),R=r.array(K);var z=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.panel{--iswc-surface-bg: var(--iswc-bg-soft);--iswc-surface-text: oklch(from var(--iswc-surface-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-text: var(--iswc-surface-text);--iswc-text-soft: color-mix(in oklab, var(--iswc-surface-text) 72%, var(--iswc-surface-bg));--iswc-text-dim: color-mix(in oklab, var(--iswc-surface-text) 68%, var(--iswc-surface-bg));--iswc-text-page: var(--iswc-text);--iswc-text-page-soft: var(--iswc-text-soft);--iswc-text-page-dim: var(--iswc-text-dim);--iswc-control-text: oklch(from var(--iswc-control-bg) clamp(0, round(calc((var(--iswc-bg2font-umbral, .65) + c * .5 - l) * 1000), 1), 1) 0 0);--iswc-brand-text: color-mix(in oklab, var(--iswc-color-brand) 45%, var(--iswc-surface-text));--iswc-success-text: color-mix(in oklab, var(--iswc-color-success) 50%, var(--iswc-surface-text));--iswc-warning-text: color-mix(in oklab, var(--iswc-color-warning) 50%, var(--iswc-surface-text));--iswc-danger-text: color-mix(in oklab, var(--iswc-color-danger) 50%, var(--iswc-surface-text));--iswc-info-text: color-mix(in oklab, var(--iswc-color-info) 50%, var(--iswc-surface-text));color:var(--iswc-surface-text);display:grid;gap:.375em;padding:.75em;border:.0625em solid var(--iswc-border);border-radius:var(--iswc-radius);background:var(--iswc-bg-soft)}.actual-ruta{margin:0;font-weight:600}.actual-tipo{margin:0;font-size:.8125em;color:var(--iswc-text-soft)}.barra{inline-size:100%}.actual-cifras{display:flex;flex-wrap:wrap;gap:.75em;margin:0;font-size:.8125em;font-variant-numeric:tabular-nums;color:var(--iswc-text-soft)}.actual-estado{margin:0;font-size:.8125em;font-weight:600;width:fit-content;padding:.125em .5em;border-radius:999em;border:.0625em solid var(--iswc-border)}.actual-estado[data-estado=en-proceso]{color:var(--iswc-info-text);border-color:var(--iswc-color-info)}.actual-estado[data-estado=completada]{color:var(--iswc-success-text);border-color:var(--iswc-color-success)}.actual-estado[data-estado=error]{color:var(--iswc-danger-text);border-color:var(--iswc-color-danger)}.actual-estado[data-estado=cancelada]{color:var(--iswc-warning-text);border-color:var(--iswc-color-warning)}.actual-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-progreso,.celda-fecha{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-acciones{display:flex;flex-wrap:wrap;gap:.25em}.celda-estado[data-estado=en-proceso]{color:var(--iswc-info-text)}.celda-estado[data-estado=completada]{color:var(--iswc-success-text)}.celda-estado[data-estado=error]{color:var(--iswc-danger-text)}.celda-estado[data-estado=cancelada]{color:var(--iswc-warning-text)}.celda-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-button","iswc-progress-bar"].map(o=>tt(o)));B("es",{bulkCloneTitle:"Clonaci\xF3n masiva",bulkCloneCurrent:"En curso",bulkCloneHistory:"Historial de clonaciones",bulkCloneEmpty:"No hay clonaciones que mostrar",bulkCloneDate:"Fecha",bulkCloneOrigin:"Origen",bulkCloneTarget:"Destino",bulkCloneType:"Datos",bulkCloneProgress:"Progreso",bulkCloneState:"Estado",bulkCloneActions:"Acciones",bulkCloneTypeProducts:"Productos",bulkCloneTypeSuppliers:"Proveedores",bulkCloneTypeIngredients:"Ingredientes",bulkCloneStatePending:"Pendiente",bulkCloneStateRunning:"En proceso",bulkCloneStateDone:"Completada",bulkCloneStateError:"Con error",bulkCloneStateCancelled:"Cancelada",bulkCloneProgressOf:(o,p)=>`${String(o)} de ${String(p)}`,bulkClonePercent:o=>`${String(o)}%`,bulkCloneRemaining:o=>`Faltan ${String(o)}`,bulkCloneErrors:o=>`Con error: ${String(o)}`,bulkCloneView:"Ver",bulkCloneCancel:"Cancelar",bulkCloneRetry:"Reintentar",bulkCloneRoute:(o,p)=>`${String(o)} \u2192 ${String(p)}`,bulkCloneAnnounce:(o,p,t,a)=>`Clonaci\xF3n: ${String(o)} de ${String(p)} elementos, ${String(t)}`});var A={productos:"bulkCloneTypeProducts",proveedores:"bulkCloneTypeSuppliers",ingredientes:"bulkCloneTypeIngredients"},v={pendiente:"bulkCloneStatePending","en-proceso":"bulkCloneStateRunning",completada:"bulkCloneStateDone",error:"bulkCloneStateError",cancelada:"bulkCloneStateCancelled"},N,j,_,H,L,i,x,$,S,m,b,e,M,F,I,y,V,T,X,O,q,n=class extends(L=U,H=[D()],_=[D()],j=[W()],N=[Y("clonaciones")],L){constructor(){super(...arguments);d(i,5,this);u(this,e);u(this,x,d(i,8,this,"")),d(i,11,this);u(this,$,d(i,12,this,"")),d(i,15,this);u(this,S,d(i,16,this,"")),d(i,19,this);u(this,m,"");u(this,b,[])}get clonacionesDatos(){return f(this,m)===this.clonaciones?f(this,b):(w(this,m,this.clonaciones),w(this,b,s(this,e,q).call(this,this.clonaciones)),f(this,b))}get enCurso(){let t=this.clonacionesDatos;if(!t.length)return null;let a=t.find(C=>C.id===this.actual);return a||(t.find(C=>C.estado==="en-proceso")??t[0]??null)}alCambiar(){s(this,e,O).call(this)}connectedCallback(){super.connectedCallback(),s(this,e,O).call(this)}actualizado(){let t=this.enCurso;this.estado("en-proceso",t?.estado==="en-proceso"),this.estado("vacio",this.clonacionesDatos.length===0)}render(){let t=this.clonacionesDatos,a=this.enCurso;return c`<div class="base" part="base">
      <section class="actual" part="actual" aria-label=${this.t("bulkCloneCurrent")}>
        <h3 class="titulo" part="titulo">${this.t("bulkCloneCurrent")}</h3>
        ${a?s(this,e,M).call(this,a):c`<p class="vacio" part="vacio">${this.t("bulkCloneEmpty")}</p>`}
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
            ${Z(t,l=>l.id,l=>s(this,e,F).call(this,l))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("bulkCloneEmpty")}</p>
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`}};i=E(L),x=new WeakMap,$=new WeakMap,S=new WeakMap,m=new WeakMap,b=new WeakMap,e=new WeakSet,M=function(t){let a=s(this,e,y).call(this,t),l=Math.max(0,t.total-t.completados);return c`<div class="panel" part="panel" data-estado=${t.estado}>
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
        <span class="cifra" part="cifra">${this.t("bulkCloneRemaining",String(l))}</span>
        <span class="cifra" part="cifra">${this.t("bulkCloneErrors",String(t.errores))}</span>
      </p>
      <p class="actual-estado" part="actual-estado" data-estado=${t.estado}>${this.t(v[t.estado])}</p>
      ${t.estado==="en-proceso"?c`<iswc-button
            class="accion"
            part="accion"
            variant="outlined"
            color="danger"
            @click=${()=>s(this,e,T).call(this,t)}
          >${this.t("bulkCloneCancel")}</iswc-button>`:c``}
    </div>`},F=function(t){let a=s(this,e,y).call(this,t);return c`<tr class="fila" part="fila" data-estado=${t.estado} data-id=${t.id}>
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
        ${t.estado==="en-proceso"?c`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              color="danger"
              @click=${()=>s(this,e,T).call(this,t)}
            >${this.t("bulkCloneCancel")}</iswc-button>`:c``}
        ${t.estado==="error"?c`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              @click=${()=>s(this,e,X).call(this,t)}
            >${this.t("bulkCloneRetry")}</iswc-button>`:c``}
      </td>
    </tr>`},I=function(t){return t.estado==="completada"?"success":t.estado==="error"?"danger":t.estado==="cancelada"?"warning":"brand"},y=function(t){if(t.total<=0)return t.estado==="completada"?100:0;let a=Math.round(t.completados/t.total*100);return Math.min(100,Math.max(0,a))},V=function(t){this.actual=t.id,k(this,"iswc-bulk-clone-progress-select",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo,estado:t.estado})},T=function(t){k(this,"iswc-bulk-clone-progress-cancel",{id:t.id,origen:t.origen,destino:t.destino,completados:t.completados,total:t.total})},X=function(t){k(this,"iswc-bulk-clone-progress-retry",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo})},O=function(){let t=this.enCurso;if(!t){this.anuncio="";return}this.anuncio=this.t("bulkCloneAnnounce",String(t.completados),String(t.total),this.t(v[t.estado]))},q=function(t){if(!t)return[];try{let a=JSON.parse(t),l=R.safeParse(a);return l.success?l.data:[]}catch{return[]}},g(i,4,"clonaciones",H,n,x),g(i,4,"actual",_,n,$),g(i,4,"anuncio",j,n,S),g(i,1,"alCambiar",N,n),P(i,n),h(n,"tag","iswc-bulk-clone-progress"),h(n,"css",z),h(n,"shadowInit",{mode:"open",delegatesFocus:!0}),h(n,"deps",["iswc-button"]);Q(n);
