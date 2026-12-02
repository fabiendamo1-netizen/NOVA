const {chromium}=require('playwright');
const FAKE=`
export const prebuiltAppConfig={model_list:['0.8B','2B','4B','9B'].flatMap(k=>['q4f16_1','q4f32_1'].map(q=>({model_id:'Qwen3.5-'+k+'-'+q+'-MLC'})))};
window.__calls=[];
export async function CreateMLCEngine(id,cfg){ if(id.includes('9B')||id.includes('4B'))throw new Error('Out of memory (simulé)');
 cfg.initProgressCallback({progress:1,text:'ok'});
 return {unload:async()=>{},interruptGenerate(){},chat:{completions:{create:async(req)=>{window.__calls.push(req);
  const last=req.messages[req.messages.length-1].content;
  let txt= last.includes('mots-clés')||req.messages[0].content.includes('requête de recherche')?'Marie Curie':
   last.includes('Réponds juste')?'OK':
   last.includes('Relis ta réponse')?'Version corrigée et complète de la réponse [1].':
   (req.extra_body.enable_thinking?'<think>je réfléchis bien</think>':'')+'Voici la **réponse** avec un calcul.\\n\\n- point 1\\n- point 2';
  if(!req.stream)return {choices:[{message:{content:txt}}]};
  return (async function*(){for(const w of txt.match(/.{1,6}/gs)){yield {choices:[{delta:{content:w}}]}}yield {choices:[],usage:{extra:{decode_tokens_per_s:12.3}}}})();
 }}}};
}`;
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:420,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const js={contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}};
 await p.route(/jsdelivr/,r=>r.fulfill({...js,body:FAKE}));
 await p.route(/huggingface\.co/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}));
 await p.route(/wikipedia\.org/,r=>{const u=r.request().url();r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(u.includes('list=search')?{query:{search:[{pageid:1}]}}:{query:{pages:{1:{title:'Marie Curie',extract:'Marie Curie est une physicienne et chimiste.'}}}})})});
 await p.goto(''+require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href+'');await p.waitForSelector('#load');
 await p.click('.model[data-i="3"]');await p.click('#load');
 await p.waitForSelector('.sugg',{timeout:20000});
 console.log('fallback note:',await p.locator('.note').allInnerTexts(),'| status:',await p.locator('#st').innerText());
 const send=async t=>{await p.fill('#q',t);await p.keyboard.press('Enter');await p.waitForFunction(()=>!document.querySelector('.orb').classList.contains('busy')&&document.querySelectorAll('.msg.a').length>0,null,{timeout:20000});await p.waitForTimeout(200)};
 await send('Qui était Marie Curie ?');
 await send('Combien font 48793 × 2917 / 13 ?');
 await send('Retiens que j\'adore le foot');
 await p.click('#xp');await send('Explique la relativité ?');
 const calls=await p.evaluate(()=>window.__calls.map(c=>({think:c.extra_body?.enable_thinking,last:c.messages.at(-1).content.slice(0,70),sys:/Wikipédia trouvés/.test(c.messages[0].content)?'+wiki':'',mem:/adore le foot/.test(c.messages[0].content)?'+mem':''})));
 console.log(calls);
 console.log('identity:',await p.evaluate(()=>window.__calls.filter(c=>c.stream).every(c=>c.messages[0].content.includes('créée par Fabien'))?'Fabien OK':'Fabien ABSENT'));
 console.log('bubbles:',(await p.locator('.msg.a').allInnerTexts()).map(t=>t.replace(/\n+/g,' | ').slice(0,160)));
 await p.click('[data-regen]');await p.waitForTimeout(800);
 console.log('after regen, bubbles:',await p.locator('.msg.a').count());
 await p.reload();await p.waitForSelector('.msg.a',{timeout:20000});console.log('auto-restart after reload, restored bubbles:',await p.locator('.msg.a').count(),'| status:',await p.locator('#st').innerText());
 console.log('pageerrors',errs);await b.close();
})();
