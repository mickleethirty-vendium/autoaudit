const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...args) {
  return resolve.call(this, request.startsWith('@/') ? path.join(root, request.slice(2)) : request, ...args);
};
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, file);


const {entryVariant,snapshotVariant,revealEntries}=require('../lib/revealExperiment.ts');
const {revealSummary}=require('../lib/revealSummary.ts');
const {funnelParams,buildCheckUrl}=require('../lib/vehicleCheck.ts');
const {safeEventData}=require('../lib/analyticsPolicy.ts');
const {checkoutRequestUrl}=require('../lib/checkout.ts');
const {publishedModels,editorialPages}=require('../lib/seo/estate.ts');
const mot={motTests:[{completedDate:'2026-01-01',testResult:'PASSED',defects:[]}]};
test('all 12 approved entry routes assign Reveal; default and rollback preserve control',()=>{
 assert.equal(revealEntries.length,12);
 for(const route of revealEntries){assert.equal(entryVariant(route),'reveal');assert.equal(entryVariant(route,false),'existing')}
 for(const route of ['/','/pricing','/cars/skoda/fabia','/cars/mazda/mazda2/common-problems'])assert.equal(entryVariant(route),'existing');
 assert.equal(snapshotVariant('reveal',false),'existing');assert.equal(snapshotVariant(undefined),'existing');assert.equal(snapshotVariant('anything'),'existing');
});
test('approved routes exist in the publication architecture',()=>{
 for(const route of revealEntries){
  if(route.startsWith('/cars/') && route.endsWith('/common-problems'))assert(require('../lib/seo/data.ts').allMakesModels.some(r=>`/cars/${r.make_slug}/${r.model_slug}/common-problems`===route));
  else if(route!=='/cars'&&!route.startsWith('/mot-advisories/'))assert(editorialPages.some(r=>r.path===route));
 }
});
test('assignment survives registration, recovery and checkout context without arbitrary tracking',()=>{
 const input=new URLSearchParams('f_experiment=reveal&f_source=common_problems&secret=no');
 const check=new URL(buildCheckUrl('AB12CDE',input),'https://autoaudit.uk');assert.equal(check.searchParams.get('f_experiment'),'reveal');assert(!check.searchParams.has('secret'));
 assert.equal(funnelParams(check.searchParams).get('f_experiment'),'reveal');
 const checkout=checkoutRequestUrl('/api/checkout?tier=report',{experiment_variant:'reveal'});assert(checkout.includes('f_experiment=reveal'));
 assert.equal(funnelParams(new URLSearchParams('f_experiment=private')).get('f_experiment'),'existing');
});
test('low risk never substitutes for missing MOT evidence',()=>{
 for(const missing of [null,{}, {motTests:[]},{_error:true,motTests:mot.motTests}])assert.equal(revealSummary({summary:{risk_level:'low'}},{},missing).risk,'limited');
 assert.equal(revealSummary({summary:{risk_level:'low'}},{},mot).risk,'low');
 for(const risk of ['medium','moderate'])assert.equal(revealSummary({summary:{risk_level:risk}},{},mot).risk,'moderate');
 assert.equal(revealSummary({summary:{risk_level:'high'}},{},mot).risk,'high');
});
test('paid projection returns genuine counts without amounts, descriptions or recommendations',()=>{
 const full={items:[{category:'mot_history',cost_low:12345,cost_high:67890,label:'PRIVATE_FAULT'},{category:'engine',cost_low:99,cost_high:199}],negotiation:{script:'PRIVATE_RECOMMENDATION'},known_model_issues:{items:[{label:'PRIVATE_MODEL'}]}};
 const result=revealSummary({summary:{risk_level:'high'}},full,mot);
 assert.equal(result.sections[0].count,1);assert.equal(result.sections[1].count,1);assert.equal(result.sections[2].count,1);
 assert.doesNotMatch(JSON.stringify(result),/12345|67890|PRIVATE_|cost_low|exposure_low/);
 assert.equal(revealSummary({},null,mot).sections.length,0);
});
test('latest recorded safety warnings remain free; test ordering is explicit',()=>{
 const result=revealSummary({},null,{motTests:[...mot.motTests,{completedDate:'2026-11-01',testResult:'FAILED',defects:[{type:'DANGEROUS',text:'Unsafe tyre'}]}]});
 assert.equal(result.latestResult,'FAILED');assert.equal(result.warnings[0].text,'Unsafe tyre');
});
test('experiment analytics accepts only bounded variant and no identifiers',()=>{
 assert.deepEqual(safeEventData({experiment_variant:'reveal',report_id:'secret',registration:'AB12CDE'}),{experiment_variant:'reveal'});
 assert.deepEqual(safeEventData({experiment_variant:'AB12CDE'}),{});
});
