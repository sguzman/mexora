import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {normalize,filterEntities,related,locations,summarize,csvCell,csvExport,geoExport,bundleExport,neighborhood,opportunityStatus,selectOpportunities} from "../web/core.mjs";
const load=async name=>JSON.parse(await readFile(new URL("../data/"+name+".json",import.meta.url),"utf8"));
const [entities,relationships]=await Promise.all(["entities","relationships"].map(load));
assert.equal(normalize("México"),"mexico");
assert.equal(filterEntities(entities).length,entities.length);
assert.ok(filterEntities(entities,{q:"jalisco"}).length>0);
assert.equal(filterEntities(entities,{q:"__no_matching_entity__"}).length,0);
for(const e of filterEntities(entities,{state:"Jalisco",kind:"community"})){assert.equal(e.kind,"community");assert.ok(e.locations.some(l=>l.state==="Jalisco"));}
const unknown=filterEntities(entities,{state:"__unknown"});assert.ok(unknown.length>0);assert.ok(unknown.every(e=>!e.locations.some(l=>l.state)));
assert.ok(related("event-posadev-2026",relationships).length>0);
assert.deepEqual(locations({locations:[]}),[]);
const sample=[{id:"a",name:"México",locations:[],kind:"community",scope:"online",status:"unknown",verification:"source_supported",topics:["robótica"]},{id:"b",name:"Mexico",locations:[{state:"Jalisco",precision:"region"}],kind:"network",scope:"regional",status:"active",verification:"primary_verified",topics:["software"]}];
assert.deepEqual(filterEntities(sample,{q:"mexico robotica",scope:"online"}).map(x=>x.id),["a"]);
assert.deepEqual(filterEntities(sample,{q:"mexico",status:"active",verification:"primary_verified"}).map(x=>x.id),["b"]);
console.log("Directory model tests passed.");

const coverage=await load("coverage");
const stats=summarize(entities,coverage);assert.equal(stats.states.length,32);assert.equal(stats.kinds.reduce((n,x)=>n+x[1],0),entities.length);
const fixture=[{id:"x",name:"=SUM(1,2)",kind:"community",topics:["AI","AI"],locations:[{state:"Jalisco",precision:"city",latitude:20,longitude:-103},{state:"Jalisco",precision:"city",latitude:null,longitude:null}],evidence:[{source_id:"s"}]},{id:"y",kind:"network",topics:["AI"],locations:[],evidence:[]}];
const a=summarize(fixture,coverage);assert.equal(a.states.find(x=>x[0]==="Jalisco")[1],1);assert.equal(a.topics[0][1],2);assert.equal(a.unknown,1);assert.equal(csvCell('a"b'),'"a""b"');assert.ok(csvCell("=1").startsWith("\"'"));assert.ok(csvExport(fixture).includes("'=SUM(1,2)"));assert.deepEqual(geoExport(fixture).features[0].geometry.coordinates,[-103,20]);assert.equal(geoExport(fixture).features.length,1);assert.equal(geoExport([{id:"z",locations:[{precision:"unknown",latitude:0,longitude:0}]}]).features.length,0);const b=bundleExport(fixture,[{id:"s"},{id:"unused"}],[{from_id:"x",to_id:"y",evidence:[]},{from_id:"x",to_id:"z",evidence:[]}]);assert.equal(b.relationships.length,1);assert.deepEqual(b.sources.map(s=>s.id),["s"]);console.log("Analytics and export tests passed.");

const neighbors=neighborhood("event-posadev-2026",entities,relationships);assert.ok(neighbors.length>0);assert.equal(neighbors.reduce((n,g)=>n+g.edges.length,0),related("event-posadev-2026",relationships).length);const directed=neighborhood("event-posadev-2026",entities,relationships,{direction:"incoming"});assert.ok(directed.every(g=>g.edges.every(e=>e.to_id==="event-posadev-2026")));assert.equal(neighborhood("event-posadev-2026",entities,relationships,{allowed:new Set()}).length,0);assert.equal(neighborhood("event-posadev-2026",entities,relationships,{kind:"nonexistent"}).length,0);console.log("Network model tests passed.");

const opportunities=await load("opportunities");const dated={deadline:"2027-03-03",availability:"listed_open"};assert.equal(opportunityStatus(dated,"2027-03-03"),"listed_open");assert.equal(opportunityStatus(dated,"2027-03-04"),"deadline_elapsed");assert.equal(selectOpportunities(opportunities,[],{today:"2026-12-12"}).length,0);assert.ok(selectOpportunities(opportunities,entities,{kind:"funding",today:"2026-12-12"}).every(r=>r.kind==="funding"));assert.ok(selectOpportunities(opportunities,entities,{query:"linuxeros",today:"2026-12-12"}).length>0);console.log("Opportunity model tests passed.");
