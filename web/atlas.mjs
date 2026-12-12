import {summarize} from "./core.mjs";
const $=id=>document.getElementById(id);
const svg=(tag,attrs={})=>{const n=document.createElementNS("http://www.w3.org/2000/svg",tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function createAtlas({coverage,selectState}){
 let boundaries=null,matching=[],selected="",error=false;
 const states=coverage.map(c=>c.state);
 const map=$("atlas-map"),list=$("atlas-list");
 function choose(state){selectState(state);}
 $("atlas-clear").addEventListener("click",()=>choose(""));
 $("atlas-unknown").addEventListener("click",()=>choose("__unknown"));
 function render(){
 const stats=summarize(matching,coverage),counts=new Map(stats.states),max=Math.max(1,...stats.states.map(x=>x[1]));
 const rows=states.slice().sort((a,b)=>a.localeCompare(b,"es")).map(state=>{const b=el("button",state+" · "+(counts.get(state)??0));b.type="button";b.dataset.state=state;b.setAttribute("aria-pressed",String(state===selected));b.addEventListener("click",()=>choose(state===selected?"":state));return b;});
 list.replaceChildren(...rows);
 $("atlas-unknown").textContent="No documented state · "+stats.unknown;
 $("atlas-unknown").setAttribute("aria-pressed",String(selected==="__unknown"));
 $("atlas-clear").setAttribute("aria-pressed",String(!selected));
 $("atlas-note").textContent=matching.length+" matching entities; "+stats.unknown+" without a documented state. "+(error?"Boundary layer unavailable; state list remains usable.":boundaries?"Regional counts overlap. No institutional point locations are inferred.":"Loading boundary reference…");
 if(!boundaries)return;
 const graphic=svg("svg",{viewBox:"0 0 900 610",role:"img","aria-label":"Mexico state association choropleth. Use state buttons for accessible navigation."});
 const project=([lon,lat])=>[(lon+118.5)*27+15,(33-lat)*30+18];
 for(const feature of boundaries.features){
 const state=feature.properties.state,count=counts.get(state)??0,polys=feature.geometry.type==="Polygon"?[feature.geometry.coordinates]:feature.geometry.coordinates;
 const d=polys.map(poly=>poly.map(ring=>ring.map((p,i)=>{const [x,y]=project(p);return(i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2);}).join(" ")+"Z").join(" ")).join(" ");
 const path=svg("path",{d,"fill-rule":"evenodd",class:"atlas-state"+(state===selected?" selected":""),"data-state":state});
 path.style.fill=count?"color-mix(in srgb, var(--accent) "+(20+80*Math.sqrt(count/max)).toFixed(0)+"%, var(--paper))":"var(--soft)";
 const title=svg("title");title.textContent=state+": "+count+" matching entities";path.append(title);path.addEventListener("click",()=>choose(state===selected?"":state));graphic.append(path);
 }map.replaceChildren(graphic);
 }
 fetch(new URL("../data/geography/mexico-states.geojson",import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return r.json();}).then(d=>{boundaries=d;render();}).catch(()=>{error=true;render();});
 return {update(results,state){matching=results;selected=state;render();}};
}
