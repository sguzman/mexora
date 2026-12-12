export function normalize(value){return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();}

export function label(value){return String(value??"unknown").replace(/_/g," ");}

export function locations(entity){return (entity.locations??[]).map(l=>[l.city,l.state,l.venue].filter(Boolean).join(", ")||label(l.precision));}

export function searchText(entity){return normalize([entity.name,entity.id,entity.description,entity.kind,entity.scope,...(entity.aliases??[]),...(entity.topics??[]),...locations(entity)].join(" "));}

export function filterEntities(entities,filters={}){const words=normalize(filters.q).trim().split(/\s+/).filter(Boolean);return entities.filter(e=>{if(words.length&&!words.every(word=>searchText(e).includes(word)))return false;for(const key of ["kind","scope","status","verification"])if(filters[key]&&e[key]!==filters[key])return false;if(filters.state==="__unknown"&&(e.locations??[]).some(l=>l.state))return false;if(filters.state&&filters.state!=="__unknown"&&!(e.locations??[]).some(l=>l.state===filters.state))return false;return true;}).sort((a,b)=>a.name.localeCompare(b.name,"es",{sensitivity:"base"})||a.id.localeCompare(b.id));}

export function related(entityId,relationships){return relationships.filter(r=>r.from_id===entityId||r.to_id===entityId);}
