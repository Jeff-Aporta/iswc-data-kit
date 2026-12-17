import{a as M,b as B,c as s,d as c,e as w,f as m,g as a,h as U,i as e}from"../../../../_chunks/chunk-GHZXRHJP.mjs";import{define as ri,emit as si}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/core/iswc-element.min.mjs";import{IswcReactive as ai,prop as f,state as oi,watch as di}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/core/iswc-reactive.min.mjs";import{html as F,repetir as K}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/core/plantilla.min.mjs";import{formato as ui,registrarTerminos as ci}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/core/localize.min.mjs";import{pedirTag as mi}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/core/pedir-tag.min.mjs";import{z as b}from"https://cdn.jsdelivr.net/gh/Jeff-Aporta/is-webcomponents@cdada0caa90addd486967538e29685e0fb2ac17f/dist/cdn/lib/zod.min.mjs";var ni=b.object({id:b.string().min(1),nombre:b.string().default(""),abreviatura:b.string().default(""),factor:b.number().positive()}),G=b.array(ni);var H='@charset "UTF-8";:host{--bg: var(--iswc-bg-elev);--fg: var(--iswc-text);--muted: color-mix(in srgb, var(--fg) 65%, transparent);--border: var(--iswc-border);--brand: var(--iswc-color-brand);--success: var(--iswc-success-text);--warning: var(--iswc-warning-text);--danger: var(--iswc-danger-text)}:host{display:block;container-type:inline-size}.base{display:grid;grid-template-columns:minmax(6em,1fr) minmax(7em,auto) auto minmax(7em,auto) minmax(6em,1fr);gap:.5em;align-items:end}.entrada,.unidad{min-inline-size:0}.intercambiar{margin-block-end:.25em}.rendimiento{grid-column:1/-1;margin:0;font-size:.875em;color:var(--muted)}.rendimiento[hidden]{display:none}.sin-unidades{grid-column:1/-1;margin:0;font-size:.875em;color:var(--danger)}.sin-unidades[hidden]{display:none}.sr{position:absolute;inline-size:.0625em;block-size:.0625em;margin:-.0625em;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}:host(:state(invalid)) .base{opacity:.75}:host([data-invalid]) .base{opacity:.75}@container (max-width: 34em){.base{grid-template-columns:minmax(0,1fr)}.intercambiar{justify-self:start;rotate:90deg}}';Promise.all(["iswc-input","iswc-select","iswc-option"].map(p=>mi(p)));ci("es",{unitConverterCantidad:"Cantidad",unitConverterEquivale:"Equivale a",unitConverterUnidadOrigen:"Unidad de origen",unitConverterUnidadDestino:"Unidad de destino",unitConverterIntercambiar:"Intercambiar las unidades",unitConverterSinUnidades:"El insumo no tiene unidades de medida",unitConverterPorciones:"porciones",unitConverterPorRendimiento:(p,x,i)=>`Por ${String(i)}: ${String(p)} ${String(x)}`,unitConverterAnunciado:(p,x,i,n)=>`${String(p)} ${String(x)} equivalen a ${String(i)} ${String(n)}`});var Q=6,V,W,X,Y,Z,_,I,ii,ti,r,N,D,P,O,j,A,L,C,g,t,$,ei,l,h,v,S,y,k,R,z,T,E,o=class extends(ti=ai,ii=[f()],I=[f({type:"num"})],_=[f()],Z=[f()],Y=[f({type:"num"})],X=[f()],W=[oi()],V=[di(["value","from","to","rendimiento","units"])],ti){constructor(){super(...arguments);s(r,5,this);a(this,t);a(this,N,s(r,8,this,"")),s(r,11,this);a(this,D,s(r,12,this,0)),s(r,15,this);a(this,P,s(r,16,this,"")),s(r,19,this);a(this,O,s(r,20,this,"")),s(r,23,this);a(this,j,s(r,24,this,0)),s(r,27,this);a(this,A,s(r,28,this,"")),s(r,31,this);a(this,L,s(r,32,this,0)),s(r,35,this);a(this,C,"");a(this,g,[]);a(this,S,i=>{let n=Number(i.detail?.value??"");Number.isFinite(n)&&(this.value=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,y,i=>{let n=Number(i.detail?.value??"");if(!Number.isFinite(n))return;this.resultado=n;let d=this.factor;d&&(this.value=n/d),e(this,t,v).call(this)});a(this,k,i=>{let n=String(i.detail?.value??"");n&&(this.from=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,R,i=>{let n=String(i.detail?.value??"");n&&(this.to=n,e(this,t,h).call(this),e(this,t,v).call(this))});a(this,z,()=>{let i=this.value,n=this.resultado,d=this.from;this.from=this.to,this.to=d,this.value=n,this.resultado=i,e(this,t,h).call(this),e(this,t,v).call(this)})}connectedCallback(){super.connectedCallback(),e(this,t,h).call(this)}alCambiar(){e(this,t,h).call(this),e(this,t,v).call(this)}get factor(){let i=e(this,t,l).call(this,this.from),n=e(this,t,l).call(this,this.to);return!i||!n?0:i.factor/n.factor}get porRendimiento(){return this.rendimiento>0?this.resultado/this.rendimiento:null}get etiquetaRendimiento(){return this.rendimientoLabel||this.t("unitConverterPorciones")}render(){let i=e(this,t,$).call(this),n=e(this,t,l).call(this,this.from),d=e(this,t,l).call(this,this.to),q=this.porRendimiento,J=d?.abreviatura||d?.nombre||"";return F`<div class="base" part="base">
      <iswc-input
        class="entrada"
        part="entrada"
        name="origen"
        type="number"
        inputmode="decimal"
        label=${this.t("unitConverterCantidad")}
        value=${e(this,t,T).call(this,this.value)}
        @iswc-input=${m(this,S)}
      ></iswc-input>
      <iswc-select
        class="unidad"
        part="unidad"
        name="from"
        label=${this.t("unitConverterUnidadOrigen")}
        value=${n?.id??""}
        @iswc-change=${m(this,k)}
      >
        ${K(i,u=>u.id,u=>F`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura||u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-button
        class="intercambiar"
        part="intercambiar"
        variant="soft"
        color="neutral"
        padding="square"
        aria-label=${this.t("unitConverterIntercambiar")}
        title=${this.t("unitConverterIntercambiar")}
        @click=${m(this,z)}
      >
        <iswc-icon slot="start" icon="mdi:arrow-expand-horizontal" aria-hidden="true"></iswc-icon>
      </iswc-button>
      <iswc-select
        class="unidad"
        part="unidad"
        name="to"
        label=${this.t("unitConverterUnidadDestino")}
        value=${d?.id??""}
        @iswc-change=${m(this,R)}
      >
        ${K(i,u=>u.id,u=>F`<iswc-option value=${u.id}><span class="etiqueta">${u.abreviatura||u.nombre}</span></iswc-option>`)}
      </iswc-select>
      <iswc-input
        class="entrada"
        part="entrada"
        name="destino"
        type="number"
        inputmode="decimal"
        label=${this.t("unitConverterEquivale")}
        value=${e(this,t,T).call(this,this.resultado)}
        @iswc-input=${m(this,y)}
      ></iswc-input>
      <p class="rendimiento" part="rendimiento" ?hidden=${q===null}>
        ${q===null?"":this.t("unitConverterPorRendimiento",e(this,t,E).call(this,q),J,this.etiquetaRendimiento)}
      </p>
      <p class="sin-unidades" part="sin-unidades" ?hidden=${i.length>0}>${this.t("unitConverterSinUnidades")}</p>
      <span class="sr" part="anuncio" aria-live="polite" aria-atomic="true">
        ${n&&d?this.t("unitConverterAnunciado",e(this,t,E).call(this,this.value),n.abreviatura||n.nombre,e(this,t,E).call(this,this.resultado),J):""}
      </span>
    </div>`}actualizado(){this.estado("invalid",e(this,t,$).call(this).length===0||!this.factor)}};r=M(ti),N=new WeakMap,D=new WeakMap,P=new WeakMap,O=new WeakMap,j=new WeakMap,A=new WeakMap,L=new WeakMap,C=new WeakMap,g=new WeakMap,t=new WeakSet,$=function(){return m(this,C)===this.units?m(this,g):(U(this,C,this.units),U(this,g,e(this,t,ei).call(this,this.units)),m(this,g))},ei=function(i){if(!i)return[];try{let n=JSON.parse(i),d=G.safeParse(n);return d.success?d.data:[]}catch{return[]}},l=function(i){return i?e(this,t,$).call(this).find(n=>n.id===i)??null:null},h=function(){let i=e(this,t,$).call(this);this.from&&!e(this,t,l).call(this,this.from)&&(this.from=""),this.to&&!e(this,t,l).call(this,this.to)&&(this.to=""),!this.from&&i[0]&&(this.from=i[0].id),!this.to&&i[1]&&(this.to=i[1].id),!this.to&&i[0]&&(this.to=i[0].id),this.resultado=this.value*this.factor},v=function(){si(this,"iswc-unit-convert",{value:this.value,from:this.from,to:this.to,result:this.resultado,factor:this.factor,rendimiento:this.rendimiento,porRendimiento:this.porRendimiento})},S=new WeakMap,y=new WeakMap,k=new WeakMap,R=new WeakMap,z=new WeakMap,T=function(i){return Number.isFinite(i)?String(Number(i.toFixed(Q))):""},E=function(i){return Number.isFinite(i)?ui("number",this.locale,{maximumFractionDigits:Q}).format(i):""},c(r,4,"units",ii,o,N),c(r,4,"value",I,o,D),c(r,4,"from",_,o,P),c(r,4,"to",Z,o,O),c(r,4,"rendimiento",Y,o,j),c(r,4,"rendimientoLabel",X,o,A),c(r,4,"resultado",W,o,L),c(r,1,"alCambiar",V,o),B(r,o),w(o,"tag","iswc-unit-converter"),w(o,"css",H),w(o,"shadowInit",{mode:"open",delegatesFocus:!0}),w(o,"deps",["iswc-button","iswc-icon"]);ri(o);
