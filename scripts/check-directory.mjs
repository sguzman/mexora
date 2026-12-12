import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {normalize,filterEntities,related,locations} from "../web/core.mjs";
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
