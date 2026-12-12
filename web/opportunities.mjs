import {opportunityStatus,selectOpportunities,label} from "./core.mjs";
const $=id=>document.getElementById(id);
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function localDate(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
const statusLabels={route_listed:"Published participation route",listed_open:"Listed open at review",listed_closed:"Listed closed",deadline_elapsed:"Recorded deadline elapsed — recheck organizer",unknown:"Availability unknown"};
export function opportunityExplorer({rows,entities,profile,safeLink,evidence}){
 const byId=new Map(entities.map(e=>[e.id,e]));let matching=[];
 function card(r,embedded=false){const a=node("article",undefined,"entity opportunity");a.dataset.opportunity=r.id;a.append(node("div",label(r.kind),"kind"),node("h3",r.title),node("p",byId.get(r.entity_id)?.name??r.entity_id),node("p",statusLabels[opportunityStatus(r,localDate())],"op-status"));const dl=node("dl");for(const [key,value] of [["Deadline",r.deadline??"Not documented"],["Cost",r.cost??"Not documented"],["Eligibility",r.eligibility??"Not documented"],["Reviewed",r.last_reviewed]])dl.append(node("dt",key),node("dd",value));a.append(dl);const d=node("details");d.append(node("summary","Source evidence"),evidence(r.evidence));a.append(d);const actions=node("div",undefined,"network-actions");actions.append(safeLink(r.url,"Official participation route"));if(!embedded){const b=node("button","View institution");b.type="button";b.addEventListener("click",()=>profile(r.entity_id));actions.append(b);}a.append(actions);return a;}
 function render(){const results=selectOpportunities(rows,matching,{kind:$("op-kind").value,status:$("op-status").value,query:$("op-query").value,today:localDate()});$("op-count").textContent=results.length+" of "+rows.length+" documented routes";$("op-results").replaceChildren(...(results.length?results.map(r=>card(r)):[node("p","No matching documented opportunities. Try changing directory or participation filters.")]));}
 for(const id of ["op-kind","op-status","op-query"])$(id).addEventListener("input",render);
 return {update(results){matching=results;render();},profileCards(id){return rows.filter(r=>r.entity_id===id).map(r=>card(r,true));}};
}
