import{e as P}from"../../../../_chunks/chunk-7SEGXDTP.mjs";import{a as E,b as R,c,d as b,e as h,f as C,g as d,h as k,i as s}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as G,emit as f}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as K,prop as O,state as L,watch as Q}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-reactive.min.mjs";import{html as n,repetir as U}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/plantilla.min.mjs";import{registrarTerminos as W}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/localize.min.mjs";import{pedirTag as Y}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/pedir-tag.min.mjs";var z=":host{display:block;container-type:inline-size}.base{display:grid;gap:.75em}.titulo{margin:0 0 .5em;font-size:.875em;font-weight:600;color:var(--iswc-text-soft)}.panel{display:grid;gap:.375em;padding:.75em;border:.0625em solid var(--iswc-border);border-radius:.5em;background:var(--iswc-bg-soft)}.actual-ruta{margin:0;font-weight:600}.actual-tipo{margin:0;font-size:.8125em;color:var(--iswc-text-soft)}.barra{inline-size:100%}.actual-cifras{display:flex;flex-wrap:wrap;gap:.75em;margin:0;font-size:.8125em;font-variant-numeric:tabular-nums;color:var(--iswc-text-soft)}.actual-estado{margin:0;font-size:.8125em;font-weight:600;width:fit-content;padding:.125em .5em;border-radius:999px;border:.0625em solid var(--iswc-border)}.actual-estado[data-estado=en-proceso]{color:var(--iswc-color-info);border-color:var(--iswc-color-info)}.actual-estado[data-estado=completada]{color:var(--iswc-color-success);border-color:var(--iswc-color-success)}.actual-estado[data-estado=error]{color:var(--iswc-color-danger);border-color:var(--iswc-color-danger)}.actual-estado[data-estado=cancelada]{color:var(--iswc-color-warning);border-color:var(--iswc-color-warning)}.actual-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.tabla{inline-size:100%;border-collapse:collapse;font-size:.875em}.tabla th,.tabla td{padding:.25em .375em;text-align:start;border-block-end:.0625em solid var(--iswc-border);vertical-align:middle}.tabla th{font-weight:600;color:var(--iswc-text-soft)}.celda-progreso,.celda-fecha{font-variant-numeric:tabular-nums;white-space:nowrap}.celda-acciones{display:flex;flex-wrap:wrap;gap:.25em}.celda-estado[data-estado=en-proceso]{color:var(--iswc-color-info)}.celda-estado[data-estado=completada]{color:var(--iswc-color-success)}.celda-estado[data-estado=error]{color:var(--iswc-color-danger)}.celda-estado[data-estado=cancelada]{color:var(--iswc-color-warning)}.celda-estado[data-estado=pendiente]{color:var(--iswc-text-soft)}.vacio{margin:.25em 0 0;font-size:.875em;color:var(--iswc-text-soft)}.sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}";Promise.all(["iswc-button","iswc-progress-bar"].map(o=>Y(o)));W("es",{bulkCloneTitle:"Clonaci\xF3n masiva",bulkCloneCurrent:"En curso",bulkCloneHistory:"Historial de clonaciones",bulkCloneEmpty:"No hay clonaciones que mostrar",bulkCloneDate:"Fecha",bulkCloneOrigin:"Origen",bulkCloneTarget:"Destino",bulkCloneType:"Datos",bulkCloneProgress:"Progreso",bulkCloneState:"Estado",bulkCloneActions:"Acciones",bulkCloneTypeProducts:"Productos",bulkCloneTypeSuppliers:"Proveedores",bulkCloneTypeIngredients:"Ingredientes",bulkCloneStatePending:"Pendiente",bulkCloneStateRunning:"En proceso",bulkCloneStateDone:"Completada",bulkCloneStateError:"Con error",bulkCloneStateCancelled:"Cancelada",bulkCloneProgressOf:(o,p)=>`${String(o)} de ${String(p)}`,bulkClonePercent:o=>`${String(o)}%`,bulkCloneRemaining:o=>`Faltan ${String(o)}`,bulkCloneErrors:o=>`Con error: ${String(o)}`,bulkCloneView:"Ver",bulkCloneCancel:"Cancelar",bulkCloneRetry:"Reintentar",bulkCloneRoute:(o,p)=>`${String(o)} \u2192 ${String(p)}`,bulkCloneAnnounce:(o,p,t,e)=>`Clonaci\xF3n: ${String(o)} de ${String(p)} elementos, ${String(t)}`});var D={productos:"bulkCloneTypeProducts",proveedores:"bulkCloneTypeSuppliers",ingredientes:"bulkCloneTypeIngredients"},v={pendiente:"bulkCloneStatePending","en-proceso":"bulkCloneStateRunning",completada:"bulkCloneStateDone",error:"bulkCloneStateError",cancelada:"bulkCloneStateCancelled"},A,H,M,j,F,i,w,$,S,g,u,a,V,N,X,y,_,T,q,x,J,r=class extends(F=K,j=[O()],M=[O()],H=[L()],A=[Q("clonaciones")],F){constructor(){super(...arguments);c(i,5,this);d(this,a);d(this,w,c(i,8,this,"")),c(i,11,this);d(this,$,c(i,12,this,"")),c(i,15,this);d(this,S,c(i,16,this,"")),c(i,19,this);d(this,g,"");d(this,u,[])}get clonacionesDatos(){return C(this,g)===this.clonaciones?C(this,u):(k(this,g,this.clonaciones),k(this,u,s(this,a,J).call(this,this.clonaciones)),C(this,u))}get enCurso(){let t=this.clonacionesDatos;if(!t.length)return null;let e=t.find(m=>m.id===this.actual);return e||(t.find(m=>m.estado==="en-proceso")??t[0]??null)}alCambiar(){s(this,a,x).call(this)}connectedCallback(){super.connectedCallback(),s(this,a,x).call(this)}actualizado(){let t=this.enCurso;this.estado("en-proceso",t?.estado==="en-proceso"),this.estado("vacio",this.clonacionesDatos.length===0)}render(){let t=this.clonacionesDatos,e=this.enCurso;return n`<div class="base" part="base">
      <section class="actual" part="actual" aria-label=${this.t("bulkCloneCurrent")}>
        <h3 class="titulo" part="titulo">${this.t("bulkCloneCurrent")}</h3>
        ${e?s(this,a,V).call(this,e):n`<p class="vacio" part="vacio">${this.t("bulkCloneEmpty")}</p>`}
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
            ${U(t,l=>l.id,l=>s(this,a,N).call(this,l))}
          </tbody>
        </table>
        <p class="vacio" part="vacio" ?hidden=${t.length>0}>${this.t("bulkCloneEmpty")}</p>
      </section>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">${this.anuncio}</span>
    </div>`}};i=E(F),w=new WeakMap,$=new WeakMap,S=new WeakMap,g=new WeakMap,u=new WeakMap,a=new WeakSet,V=function(t){let e=s(this,a,y).call(this,t),l=Math.max(0,t.total-t.completados);return n`<div class="panel" part="panel" data-estado=${t.estado}>
      <p class="actual-ruta" part="actual-ruta">${this.t("bulkCloneRoute",t.origen,t.destino)}</p>
      <p class="actual-tipo" part="actual-tipo">${this.t(D[t.tipo])}</p>
      <iswc-progress-bar
        class="barra"
        part="barra"
        value=${e}
        color=${s(this,a,X).call(this,t)}
        label=${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))}
      ></iswc-progress-bar>
      <p class="actual-cifras" part="actual-cifras">
        <span class="cifra" part="cifra">${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))}</span>
        <span class="cifra" part="cifra">${this.t("bulkClonePercent",String(e))}</span>
        <span class="cifra" part="cifra">${this.t("bulkCloneRemaining",String(l))}</span>
        <span class="cifra" part="cifra">${this.t("bulkCloneErrors",String(t.errores))}</span>
      </p>
      <p class="actual-estado" part="actual-estado" data-estado=${t.estado}>${this.t(v[t.estado])}</p>
      ${t.estado==="en-proceso"?n`<iswc-button
            class="accion"
            part="accion"
            variant="outlined"
            color="danger"
            @click=${()=>s(this,a,T).call(this,t)}
          >${this.t("bulkCloneCancel")}</iswc-button>`:n``}
    </div>`},N=function(t){let e=s(this,a,y).call(this,t);return n`<tr class="fila" part="fila" data-estado=${t.estado} data-id=${t.id}>
      <td class="celda-fecha" part="celda-fecha">${t.fecha}</td>
      <td class="celda-origen" part="celda-origen">${t.origen}</td>
      <td class="celda-destino" part="celda-destino">${t.destino}</td>
      <td class="celda-tipo" part="celda-tipo">${this.t(D[t.tipo])}</td>
      <td class="celda-progreso" part="celda-progreso">
        ${this.t("bulkCloneProgressOf",String(t.completados),String(t.total))} (${this.t("bulkClonePercent",String(e))})
      </td>
      <td class="celda-estado" part="celda-estado" data-estado=${t.estado}>${this.t(v[t.estado])}</td>
      <td class="celda-acciones" part="celda-acciones">
        <iswc-button
          class="accion"
          part="accion"
          variant="plain"
          @click=${()=>s(this,a,_).call(this,t)}
        >${this.t("bulkCloneView")}</iswc-button>
        ${t.estado==="en-proceso"?n`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              color="danger"
              @click=${()=>s(this,a,T).call(this,t)}
            >${this.t("bulkCloneCancel")}</iswc-button>`:n``}
        ${t.estado==="error"?n`<iswc-button
              class="accion"
              part="accion"
              variant="plain"
              @click=${()=>s(this,a,q).call(this,t)}
            >${this.t("bulkCloneRetry")}</iswc-button>`:n``}
      </td>
    </tr>`},X=function(t){return t.estado==="completada"?"success":t.estado==="error"?"danger":t.estado==="cancelada"?"warning":"brand"},y=function(t){if(t.total<=0)return t.estado==="completada"?100:0;let e=Math.round(t.completados/t.total*100);return Math.min(100,Math.max(0,e))},_=function(t){this.actual=t.id,f(this,"iswc-bulk-clone-progress-select",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo,estado:t.estado})},T=function(t){f(this,"iswc-bulk-clone-progress-cancel",{id:t.id,origen:t.origen,destino:t.destino,completados:t.completados,total:t.total})},q=function(t){f(this,"iswc-bulk-clone-progress-retry",{id:t.id,origen:t.origen,destino:t.destino,tipo:t.tipo})},x=function(){let t=this.enCurso;if(!t){this.anuncio="";return}this.anuncio=this.t("bulkCloneAnnounce",String(t.completados),String(t.total),this.t(v[t.estado]))},J=function(t){if(!t)return[];try{let e=JSON.parse(t),l=P.safeParse(e);return l.success?l.data:[]}catch{return[]}},b(i,4,"clonaciones",j,r,w),b(i,4,"actual",M,r,$),b(i,4,"anuncio",H,r,S),b(i,1,"alCambiar",A,r),R(i,r),h(r,"tag","iswc-bulk-clone-progress"),h(r,"css",z),h(r,"shadowInit",{mode:"open",delegatesFocus:!0}),h(r,"deps",["iswc-button"]);G(r);
