const {chromium}=require('playwright');const fs=require('fs');
const LIB=fs.readFileSync(require('path').join(__dirname,'.webllm','package','lib','index.js'));
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:420,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 p.on('console',m=>{if(/Moteur|Hugging|Cache|Stockage|chargé/.test(m.text()))console.log('  console:',m.text())});
 const mode=process.argv[2];
 await p.route(/cdn\.jsdelivr\.net/,r=>mode==='blockjs'?r.abort():r.fulfill({body:LIB,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}}));
 await p.route(/unpkg\.com/,r=>r.fulfill({body:LIB,contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}}));
 await p.goto(''+require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href+'');await p.waitForSelector('#load');
 console.log('gpu box:',await p.locator('.gpu').innerText());
 await p.click('.model[data-i="0"]');await p.click('#load');
 await p.waitForSelector('#rep',{timeout:60000});
 console.log('error msg:',await p.locator('.gpu.bad').first().innerText());
 console.log(await p.locator('#rep').innerText());console.log('pageerrors',errs);
 await p.screenshot({path:'diag.png'});await b.close();
})();
