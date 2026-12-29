const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const source = require("../assets/data.js");
const {createStore} = require("../assets/model.js");
const results=[];
const tests = [
 ["T01","Normal input — create, confirm, complete","pending → open → closed; 25 bookings",()=>{
   const s=createStore(source), r=s.create("Installation","09:00");
   const observed=[r.status,s.transition(r.booking_id,"confirm").status,s.transition(r.booking_id,"complete").status];
   assert.deepEqual(observed,["pending","open","closed"]);assert.equal(s.all().length,25);
   return observed.join(" → ")+"; "+s.all().length+" bookings";
 }],
 ["T02","Missing slot — reject creation","Error; record count remains 24",()=>{
   const s=createStore(source); let error;
   try{s.create("Repair","");}catch(e){error=e.message;}
   assert.equal(error,"Select both a service and a time slot.");assert.equal(s.all().length,24);
   return error+" Count: "+s.all().length;
 }],
 ["T03","Constraint violation — cancel closed booking","Error; booking remains closed",()=>{
   const s=createStore(source); let error;
   try{s.transition("BOOKING-0003","cancel");}catch(e){error=e.message;}
   assert.equal(error,"Cannot cancel a closed booking.");const r=s.all().find(r=>r.booking_id==="BOOKING-0003");assert.equal(r.status,"closed");
   return error+" State: "+r.status;
 }],
 ["T04","Cancel pending booking","pending → cancelled; cannot confirm",()=>{
   const s=createStore(source), r=s.transition("BOOKING-0001","cancel");assert.equal(r.status,"cancelled");
   assert.throws(()=>s.transition(r.booking_id,"confirm"),/Cannot confirm a cancelled booking/);
   return "pending → "+r.status+"; confirmation rejected";
 }],
 ["T05","Cancel open booking","open → cancelled; cannot complete",()=>{
   const s=createStore(source), r=s.transition("BOOKING-0006","cancel");assert.equal(r.status,"cancelled");
   assert.throws(()=>s.transition(r.booking_id,"complete"),/Cannot complete a cancelled booking/);
   return "open → "+r.status+"; completion rejected";
 }],
 ["T06","Unsupported time slot","Error; 24 records unchanged",()=>{
   const s=createStore(source);assert.throws(()=>s.create("Repair","22:00"),/Use a supplied service and time slot/);assert.deepEqual(s.all(),source);
   return "Unsupported time rejected; "+s.all().length+" unchanged records";
 }],
 ["T07","Reset restores source","24 records exactly match initial source",()=>{
   const s=createStore(source);s.create("Repair","14:00");s.transition("BOOKING-0001","cancel");s.reset();assert.deepEqual(s.all(),source);assert.equal(s.create("Repair","14:00").booking_id,"DEMO-0001");
   return "Reset matches all 24 source records; demo ID sequence reset";
 }]
];
for(const [id,scenario,expected,fn] of tests){
 let observed,status;
 try{observed=fn();status="PASS";}catch(e){observed=e.message;status="FAIL";process.exitCode=1;}
 results.push([id,scenario,expected,observed,status,"validation/test-log.txt ("+id+")"]);
}
let log=results.map(r=>r[0]+" "+r[4]+" | "+r[1]+"\n  Expected: "+r[2]+"\n  Observed: "+r[3]).join("\n")+"\n\n"+results.filter(r=>r[4]==="PASS").length+"/"+results.length+" passed\n";
console.log(log);
fs.writeFileSync(path.join(__dirname,"../validation/test-log.txt"),log);
const csv=[["test_id","test_case","expected","observed","pass_fail","evidence"],...results].map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
fs.writeFileSync(path.join(__dirname,"../validation/validation-results.csv"),csv);
