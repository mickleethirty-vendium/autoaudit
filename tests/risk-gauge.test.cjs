const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const ts = require('typescript');
const {renderToStaticMarkup} = require('react-dom/server');
const React = require('react');
const file = path.resolve(__dirname,'../app/components/RiskGauge.tsx');
const compiled = new Module(file, module);
compiled.filename = file;
compiled.paths = module.paths;
compiled._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,file);
const Gauge=compiled.exports.default;
const render=(riskLevel,exposureHigh)=>renderToStaticMarkup(React.createElement(Gauge,{riskLevel,exposureHigh}));
for(const [label,expected] of [['low','Lower risk'],['medium','Moderate risk'],['moderate','Moderate risk'],['high','Higher risk'],['MODERATE','Moderate risk'],[null,'Lower risk'],['unknown','Lower risk']]){
 test(`gauge label ${label} preserves intended presentation`,()=>assert.ok(render(label,1100).includes(expected)));
}
test('medium and moderate produce identical geometry, score and colour without changing inputs',()=>{
 for(const exposure of [undefined,0,200,400,700,1000,1500,2000,5000]){
  const input={riskLevel:'moderate',exposureHigh:exposure};
  assert.equal(render(input.riskLevel,input.exposureHigh),render('medium',exposure));
  assert.equal(input.riskLevel,'moderate');
 }
});
