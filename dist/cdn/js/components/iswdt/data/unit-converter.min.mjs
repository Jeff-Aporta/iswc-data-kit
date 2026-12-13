import{E as B}from"../../../../_chunks/chunk-7SEGXDTP.mjs";import{a as J,b as M,c as r,d as c,e as g,f as l,g as a,h as z,i as e}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ei,emit as ni}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as si,prop as b,state as ri,watch as ai}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/iswc-reactive.min.mjs";import{html as F,repetir as H}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/plantilla.min.mjs";import{formato as oi,registrarTerminos as di}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/localize.min.mjs";import{pedirTag as ui}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@4c5653218b2d2eb12fb317723bd92c47f788fc1d/dist/cdn/core/pedir-tag.min.mjs";var G='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success);--warning: var(--iswc-warning);--danger: var(--iswc-danger)}:host{display:block;container-type:inline-size}.base{display:grid;grid-template-columns:minmax(6em,1fr) minmax(7em,auto) auto minmax(7em,auto) minmax(6em,1fr);gap:.5em;align-items:end}.entrada,.unidad{min-inline-size:0}.intercambiar{margin-block-end:.25em}.rendimiento{grid-column:1/-1;margin:0;font-size:.875em;color:var(--muted)}.rendimiento[hidden]{display:none}.sin-unidades{grid-column:1/-1;margin:0;font-size:.875em;color:var(--danger)}.sin-unidades[hidden]{display:none}.sr{position:absolute;inline-size:1px;block-size:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}:host(:state(invalid)) .base{opacity:.75}:host([data-invalid]) .base{opacity:.75}@container (max-width: 34em){.base{grid-template-columns:minmax(0,1fr)}.intercambiar{justify-self:start;rotate:90deg}}';Promise.all(["iswc-input","iswc-select","iswc-option"].map(p=>ui(p)));di("es",{unitConverterCantidad:"Cantidad",unitConverterEquivale:"Equivale a",unitConverterUnidadOrigen:"Unidad de origen",unitConverterUnidadDestino:"Unidad de destino",unitConverterIntercambiar:"Intercambiar las unidades",unitConverterSinUnidades:"El insumo no tiene unidades de medida",unitConverterPorciones:"porciones",unitConverterPorRendimiento:(p,C,i)=>`Por ${String(i)}: ${String(p)} ${String(C)}`,unitConverterAnunciado:(p,C,i,n)=>`${String(p)} ${String(C)} equivalen a ${String(i)} ${String(n)}`});var K=6,Q,V,W,X,Y,Z,_,I,ii,s,N,D,P,O,U,A,L,$,f,t,w,ti,m,h,v,x,S,y,k,R,T,E,o=class extends(ii=si,I=[b()],_=[b({type:"num"})],Z=[b()],Y=[b()],X=[b({type:"num"})],W=[b()],V=[ri()],Q=[ai(["value","from","to","rendimiento","units"])],ii){constructor(){super(...arguments);r(s,5,this);a(this,t);a(this,N,r(s,8,this,"")),r(s,11,this);a(this,D,r(s,12,this,0)),r(s,15,this);a(this,P,r(s,16,this,"")),r(s,19,this);a(this,O,r(s,20,this,"")),r(s,23,this);a(this,U,r(s,24,this,0)),r(s,27,this);a(this,A,r(s,28,this,"")),r(s,31,this);a(this,L,r(s,32,this,0)),r(s,35,this);a(this,$,"");a(this,f,[]);a(this,x,i=>{let n=Number(i.detail?.value??"");Number.isFinite(n)&&(this.value=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,S,i=>{let n=Number(i.detail?.value??"");if(!Number.isFinite(n))return;this.resultado=n;let d=this.factor;d&&(this.value=n/d),e(this,t,v).call(this)});a(this,y,i=>{let n=String(i.detail?.value??"");n&&(this.from=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,k,i=>{let n=String(i.detail?.value??"");n&&(this.to=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,R,()=>{let i=this.value,n=this.resultado,d=this.from;this.from=this.to,this.to=d,this.value=n,this.resultado=i,e(this,t,h).call(this),e(this,t,v).call(this)})}connectedCallback(){super.connectedCallback(),e(this,t,h).call(this)}alCambiar(){e(this,t,h).call(this),e(this,t,v).call(this)}get factor(){let i=e(this,t,m).call(this,this.from),n=e(this,t,m).call(this,this.to);return!i||!n?0:i.factor/n.factor}get porRendimiento(){return this.rendimiento>0?this.resultado/this.rendimiento:null}get etiquetaRendimiento(){return this.rendimientoLabel||this.t("unitConverterPorciones")}render(){let i=e(this,t,w).call(this),n=e(this,t,m).call(this,this.from),d=e(this,t,m).call(this,this.to),q=this.porRendimiento,j=d?.abreviatura||d?.nombre||"";return F`<div class="base" part="base">
      <iswc-input
        class="entrada"
        part="entrada"
        name="origen"
        type="number"
        inputmode="decimal"
        label=${this.t("unitConverterCantidad")}
        value=${e(this,t,T).call(this,this.value)}
        @iswc-input=${l(this,x)}
      ></iswc-input>
      <iswc-select
        class="unidad"
        part="unidad"
        name="from"
        label=${this.t("unitConverterUnidadOrigen")}
        value=${n?.id??""}
        @iswc-change=${l(this,y)}
      >
        ${H(i,u=>u.id,u=>F`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura||u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-button
        class="intercambiar"
        part="intercambiar"
        variant="soft"
        color="neutral"
        padding="square"
        aria-label=${this.t("unitConverterIntercambiar")}
        title=${this.t("unitConverterIntercambiar")}
        @click=${l(this,R)}
      >
        <iswc-icon slot="start" icon="mdi:arrow-expand-horizontal" aria-hidden="true"></iswc-icon>
      </iswc-button>
      <iswc-select
        class="unidad"
        part="unidad"
        name="to"
        label=${this.t("unitConverterUnidadDestino")}
        value=${d?.id??""}
        @iswc-change=${l(this,k)}
      >
        ${H(i,u=>u.id,u=>F`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura||u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-input
        class="entrada"
        part="entrada"
        name="destino"
        type="number"
        inputmode="decimal"
        label=${this.t("unitConverterEquivale")}
        value=${e(this,t,T).call(this,this.resultado)}
        @iswc-input=${l(this,S)}
      ></iswc-input>
      <p class="rendimiento" part="rendimiento" ?hidden=${q===null}>
        ${q===null?"":this.t("unitConverterPorRendimiento",e(this,t,E).call(this,q),j,this.etiquetaRendimiento)}
      </p>
      <p class="sin-unidades" part="sin-unidades" ?hidden=${i.length>0}>${this.t("unitConverterSinUnidades")}</p>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${n&&d?this.t("unitConverterAnunciado",e(this,t,E).call(this,this.value),n.abreviatura||n.nombre,e(this,t,E).call(this,this.resultado),j):""}
      </span>
    </div>`}actualizado(){this.estado("invalid",e(this,t,w).call(this).length===0||!this.factor)}};s=J(ii),N=new WeakMap,D=new WeakMap,P=new WeakMap,O=new WeakMap,U=new WeakMap,A=new WeakMap,L=new WeakMap,$=new WeakMap,f=new WeakMap,t=new WeakSet,w=function(){return l(this,$)===this.units?l(this,f):(z(this,$,this.units),z(this,f,e(this,t,ti).call(this,this.units)),l(this,f))},ti=function(i){if(!i)return[];try{let n=JSON.parse(i),d=B.safeParse(n);return d.success?d.data:[]}catch{return[]}},m=function(i){return i?e(this,t,w).call(this).find(n=>n.id===i)??null:null},h=function(){let i=e(this,t,w).call(this);this.from&&!e(this,t,m).call(this,this.from)&&(this.from=""),this.to&&!e(this,t,m).call(this,this.to)&&(this.to=""),!this.from&&i[0]&&(this.from=i[0].id),!this.to&&i[1]&&(this.to=i[1].id),!this.to&&i[0]&&(this.to=i[0].id),this.resultado=this.value*this.factor},v=function(){ni(this,"iswc-unit-convert",{value:this.value,from:this.from,to:this.to,result:this.resultado,factor:this.factor,rendimiento:this.rendimiento,porRendimiento:this.porRendimiento})},x=new WeakMap,S=new WeakMap,y=new WeakMap,k=new WeakMap,R=new WeakMap,T=function(i){return Number.isFinite(i)?String(Number(i.toFixed(K))):""},E=function(i){return Number.isFinite(i)?oi("number",this.locale,{maximumFractionDigits:K}).format(i):""},c(s,4,"units",I,o,N),c(s,4,"value",_,o,D),c(s,4,"from",Z,o,P),c(s,4,"to",Y,o,O),c(s,4,"rendimiento",X,o,U),c(s,4,"rendimientoLabel",W,o,A),c(s,4,"resultado",V,o,L),c(s,1,"alCambiar",Q,o),M(s,o),g(o,"tag","iswc-unit-converter"),g(o,"css",G),g(o,"shadowInit",{mode:"open",delegatesFocus:!0}),g(o,"deps",["iswc-button","iswc-icon"]);ei(o);
