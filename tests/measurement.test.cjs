const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function(request, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, ...args);
};
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, file);

const diagnostics = require('../lib/lookupDiagnostics.ts');
const telemetry = require('../lib/operationalTelemetry.ts');
const lookup = require('../app/api/lookup-reg/route.ts').POST;
const originalFetch=global.fetch, originalInfo=console.info;
process.env.DVLA_API_KEY='fixture-only';
const request=body=>new Request('http://localhost/api/lookup-reg',{method:'POST',body:JSON.stringify(body)});
for(const [status,code] of [[400,'upstream_rejected'],[404,'not_found'],[401,'upstream_rejected'],[403,'upstream_rejected'],[429,'upstream_unavailable'],[503,'upstream_unavailable']]) {
 test('lookup maps upstream '+status+' without exposing its body',async()=>{
  const records=[]; console.info=v=>records.push(JSON.parse(v));
  global.fetch=async()=>new Response(JSON.stringify({message:'SECRET PROVIDER BODY'}),{status});
  try {
   const response=await lookup(request({registration:'AB12CDE'})); const data=await response.json();
   assert.equal(data.code,code);assert.equal(records.length,1);
   assert.equal(records[0].reason,code); assert.equal(records[0].layer,'server');
   assert.doesNotMatch(JSON.stringify([records,data]),/AB12CDE|SECRET|fixture-only/);
  } finally {global.fetch=originalFetch;console.info=originalInfo;}
 });
}
test('invalid input never calls provider; retry can succeed despite failed telemetry',async()=>{
 let calls=0; global.fetch=async()=>{calls++;return new Response(JSON.stringify({make:'Ford'}))};
 console.info=()=>{throw Error('telemetry unavailable')};
 try {
  assert.equal((await lookup(request({registration:'!'}))).status,400);assert.equal(calls,0);
  assert.equal((await lookup(request({registration:'AB12CDE'}))).status,200);assert.equal(calls,1);
 }finally{global.fetch=originalFetch;console.info=originalInfo;}
});
for(const [error,reason] of [[new DOMException('private','TimeoutError'),'timeout'],[new TypeError('private'),'network_error'],[new Error('private'),'unexpected_error']]) {
 test('lookup exception '+reason,async()=>{
  global.fetch=async()=>{throw error};console.info=()=>{};
  try{const response=await lookup(request({registration:'AB12CDE'}));assert.equal((await response.json()).code,reason);}
  finally{global.fetch=originalFetch;console.info=originalInfo;}
 });
}
test('bounded diagnostics and one emission per confirmed creation callback',()=>{
 const records=[];console.info=v=>records.push(JSON.parse(v));
 try{
  const record=telemetry.snapshotCreationCounter();record(true);record(true);
  assert.deepEqual(records,[{event:'snapshot_created_server',layer:'server',route:'create_report',experiment_variant:'existing',source:'registration_backed'}]);
  telemetry.snapshotCreationCounter()(false);assert.equal(records.length,2);
  assert.equal(records[1].source,'manual');
  console.info=()=>{throw Error('blocked')};assert.doesNotThrow(()=>telemetry.snapshotCreationCounter()(true));
 }finally{console.info=originalInfo;}
 assert.equal(diagnostics.lookupReason('private data'),null);
 assert.equal(diagnostics.exceptionReason(new TypeError('frontend bug')),'unexpected_error');
 assert.equal(diagnostics.statusClass(undefined),'none');
 assert.deepEqual([0,1000,5000,15000,30000].map(diagnostics.durationBand),['under_1s','1_to_5s','5_to_15s','15_to_30s','30s_plus']);
});
let insertError=false, inserts=0;
const oldLoad=Module._load;
Module._load=function(name,...args){
 if(name==='@/lib/supabase') return {supabaseAdmin:{from:()=>({
  insert(){inserts++;return this},select(){return this},eq(){return this},not(){return this},gte(){return this},order(){return this},limit(){return this},
  maybeSingle:async()=>({data:null,error:null}),single:async()=>({data:insertError?null:{id:'private-id'},error:insertError?{message:'fixture failure'}:null})
 })}};
 if(name==='@/lib/dvsaMot')return {fetchDvsaMotHistory:async()=>null};
 if(name==='@/lib/commonFailures')return {matchKnownModelIssues:async()=>({knownModelIssues:[],vehicleIdentity:{}})};
 if(name==='@/lib/engine')return {generateReport:()=>({preview:{},full:{}})};
 return oldLoad.call(this,name,...args);
};
const create=require('../app/api/create-report/route.ts').POST;Module._load=oldLoad;
test('creation route counts successful database rows only, including a genuine retry row',async()=>{
 const records=[];console.info=v=>records.push(JSON.parse(v));
 const body={year:2020,mileage:30000,fuel:'petrol',transmission:'manual',make:'Ford',model:'Fiesta'};
 try{
  assert.equal((await create(request({...body,year:1}))).status,400);assert.equal(records.length,0);
  insertError=true;assert.equal((await create(request(body))).status,500);assert.equal(records.length,0);
  insertError=false;assert.equal((await create(request(body))).status,200);assert.equal(records.length,1);
  assert.equal((await create(request(body))).status,200);assert.equal(records.length,2);
  assert.equal((await create(request({...body,registration:'AB12CDE'}))).status,200);
  assert.equal(records.length,3);assert.equal(records[2].source,'registration_backed');
  assert.doesNotMatch(JSON.stringify(records),/private-id|Ford|Fiesta/);
  console.info=()=>{throw Error('blocked')};assert.equal((await create(request(body))).status,200);
 }finally{console.info=originalInfo;}
});
