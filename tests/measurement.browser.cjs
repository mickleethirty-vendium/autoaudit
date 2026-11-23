
// Isolated local server only; every API and external request is intercepted.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE);
const assert = require('node:assert/strict');
const base = process.env.TEST_BASE_URL;
if (!base || !['127.0.0.1','localhost'].includes(new URL(base).hostname)) throw Error('Local fixture server required');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [375,390,768,1440]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
   const events=[];let code='not_found',calls=0;
   await context.exposeBinding('__capture',(_,payload)=>events.push(payload));
   await context.addInitScript(()=>{window.va=(kind,data)=>{if(kind==='event')window.__capture(data)}});
   await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(base).origin)return route.abort();
    if(url.pathname.startsWith('/_vercel/'))return route.fulfill({body:'',contentType:'application/javascript'});
    if(url.pathname==='/api/lookup-reg'){
     calls++;
     if(code==='network_error')return route.abort('failed');
     if(code==='success')return route.fulfill({json:{registration:'AB12CDE',make:'Ford',model:'Fiesta',year:2017}});
     return route.fulfill({status:code==='not_found'?404:502,json:{error:'Fixture lookup failed. Please retry.',code}});
    }
    if(url.pathname.startsWith('/api/'))return route.fulfill({json:{count:0}});
    if(!['GET','HEAD'].includes(route.request().method()))return route.abort();
    return route.continue();
   });
   const page=await context.newPage();
   for(const reason of ['not_found','upstream_rejected','upstream_unavailable','timeout','network_error']){
    code=reason;
    await page.goto(base+'/check?registration=AB12CDE');
    await page.locator('.border-red-200').waitFor();
    await page.waitForTimeout(100);
    const failures=events.filter(e=>e.name==='lookup_failed');
    assert.equal(failures.at(-1).data.reason,reason);
    assert.equal(failures.at(-1).data.layer,'browser');
   }
   assert.equal(events.filter(e=>e.name==='lookup_failed').length,5);
   assert.equal(calls,5);
   code='success';
   await page.getByRole('button',{name:'Get my FREE snapshot →',exact:true}).first().click();
   await page.locator('#vehicleModel').waitFor();
   assert.equal(calls,6);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.doesNotMatch(JSON.stringify(events),/AB12CDE|fixture-id/);
   // A throwing analytics sink must not prevent another successful lookup.
   await context.addInitScript(()=>{window.va=()=>{throw Error('blocked analytics')}});
   await page.goto(base+'/check?registration=AB12CDE');await page.locator('#vehicleModel').waitFor();
   assert.equal(calls,7);
   const icon=await context.request.get(base+'/favicon.ico');assert.equal(icon.status(),200);
   assert.equal((await icon.body()).readUInt16LE(2),1);
   await context.close();console.log('PASS measurement browser '+width);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
