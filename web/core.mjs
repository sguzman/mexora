export function normalize(value){return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}

export function label(value){return String(value??"unknown").replace(/_/g," ");}

export function locations(entity){return (entity.locations??[]).map(l=>[l.city,l.state,l.venue].filter(Boolean).join(", ")||label(l.precision));}

export function searchText(entity){return normalize([entity.name,entity.id,entity.description,entity.kind,entity.scope,...(entity.aliases??[]),...(entity.topics??[]),...locations(entity)].join(" "));}

export function filterEntities(entities,filters={}){const words=normalize(filters.q).trim().split(/\s+/).filter(Boolean);return entities.filter(e=>{if(words.length&&!words.every(word=>searchText(e).includes(word)))return false;for(const key of ["kind","scope","status","verification"])if(filters[key]&&e[key]!==filters[key])return false;if(filters.state==="__unknown"&&(e.locations??[]).some(l=>l.state))return false;if(filters.state&&filters.state!=="__unknown"&&!(e.locations??[]).some(l=>l.state===filters.state))return false;return true;}).sort((a,b)=>a.name.localeCompare(b.name,"es",{sensitivity:"base"})||a.id.localeCompare(b.id));}

export function related(entityId,relationships){return relationships.filter(r=>r.from_id===entityId||r.to_id===entityId);}

export function summarize(entities,coverage){const states=new Map(coverage.map(c=>[c.state,0])),topics=new Map(),kinds=new Map();let unknown=0;for(const e of entities){const ss=new Set((e.locations??[]).map(l=>l.state).filter(Boolean));if(!ss.size)unknown++;for(const s of ss)states.set(s,(states.get(s)??0)+1);for(const t of new Set(e.topics??[]))topics.set(t,(topics.get(t)??0)+1);kinds.set(e.kind,(kinds.get(e.kind)??0)+1);}const ranked=m=>[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"));return {states:ranked(states),topics:ranked(topics),kinds:ranked(kinds),unknown};}

export function csvCell(value){let s=String(value??"");if(/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}

export function csvExport(entities){const keys=["id","name","kind","scope","status","verification","description","topics","locations","website","event_status","start_date","end_date","last_reviewed","evidence"];return [keys.join(","),...entities.map(e=>keys.map(k=>csvCell(typeof e[k]==="object"&&e[k]!==null?JSON.stringify(e[k]):e[k])).join(","))].join("\r\n")+"\r\n";}

export function geoExport(entities){return {type:"FeatureCollection",features:entities.flatMap(e=>(e.locations??[]).flatMap((l,i)=>Number.isFinite(l.longitude)&&Number.isFinite(l.latitude)&&Math.abs(l.longitude)<=180&&Math.abs(l.latitude)<=90&&["venue","city","region"].includes(l.precision)?[{type:"Feature",id:e.id+"-"+i,geometry:{type:"Point",coordinates:[l.longitude,l.latitude]},properties:{entity_id:e.id,name:e.name,kind:e.kind,state:l.state,city:l.city,precision:l.precision,note:l.note??null,evidence:e.evidence}}]:[]))};}

export function bundleExport(entities,sources,relationships){const ids=new Set(entities.map(e=>e.id)),edges=relationships.filter(r=>ids.has(r.from_id)&&ids.has(r.to_id));const sourceIds=new Set([...entities,...edges].flatMap(e=>e.evidence.map(v=>v.source_id)));return {entities,relationships:edges,sources:sources.filter(s=>sourceIds.has(s.id))};}

export function neighborhood(id,entities,edges,{kind="",direction="all",allowed=null}={}){const byId=new Map(entities.map(e=>[e.id,e]));const groups=new Map();for(const edge of edges){const outgoing=edge.from_id===id,incoming=edge.to_id===id;if(!outgoing&&!incoming||kind&&edge.kind!==kind||direction==="outgoing"&&!outgoing||direction==="incoming"&&!incoming)continue;const other=outgoing?edge.to_id:edge.from_id;if(!byId.has(other)||allowed&&!allowed.has(other))continue;if(!groups.has(other))groups.set(other,{entity:byId.get(other),edges:[]});groups.get(other).edges.push(edge);}return [...groups.values()].sort((a,b)=>a.entity.name.localeCompare(b.entity.name,"es",{sensitivity:"base"})||a.entity.id.localeCompare(b.entity.id));}

export function opportunityStatus(row,today){return row.deadline&&row.deadline<today?"deadline_elapsed":row.availability;}
export function selectOpportunities(rows,entities,{kind="",status="",query="",today}={}){const ids=new Map(entities.map(e=>[e.id,e]));const norm=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();const tokens=norm(query).trim().split(/\s+/).filter(Boolean);return rows.filter(r=>ids.has(r.entity_id)&&(!kind||r.kind===kind)&&(!status||opportunityStatus(r,today)===status)&&tokens.every(t=>norm([r.title,ids.get(r.entity_id).name,r.eligibility,r.cost,...r.evidence.map(e=>e.note)].join(" ")).includes(t))).sort((a,b)=>Number(opportunityStatus(a,today)==="deadline_elapsed")-Number(opportunityStatus(b,today)==="deadline_elapsed")||((a.deadline??"9999")<(b.deadline??"9999")?-1:(a.deadline??"9999")>(b.deadline??"9999")?1:0)||a.title.localeCompare(b.title,"es"));}
