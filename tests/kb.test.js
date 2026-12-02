// Test de la base de connaissances (faux modèle)
const {chromium}=require('playwright');const path=require('path'),url=require('url');
const FAKE=`
export const prebuiltAppConfig={model_list:['0.8B','2B','4B','9B'].flatMap(k=>['q4f16_1','q4f32_1'].map(q=>({model_id:'Qwen3.5-'+k+'-'+q+'-MLC'})))};
window.__calls=[];
export async function CreateMLCEngine(id,cfg){cfg.initProgressCallback({progress:1,text:'ok'});
 return {unload:async()=>{},interruptGenerate(){},chat:{completions:{create:async(req)=>{window.__calls.push(req);
  const txt=req.messages.at(-1).content.includes('Réponds juste')?'OK':'Réponse.';
  if(!req.stream)return {choices:[{message:{content:req.messages[0].content.includes('planificatrice')?'{"pensee":"Je cherche dans les connaissances","action":"connaissances","entree":"chat Fabien"}':txt}}]};
  return (async function*(){yield {choices:[{delta:{content:txt}}]}})();}}}};}`;
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:420,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/jsdelivr/,r=>r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE}));
 await p.route(/huggingface\.co/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}));
 await p.route(/wikipedia\.org/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{"query":{"search":[]}}'}));
 await p.goto(url.pathToFileURL(path.join(__dirname,'..','index.html')).href);await p.waitForSelector('#load');await p.click('#load');await p.waitForSelector('.sugg',{timeout:20000});
 const lastSys=()=>p.evaluate(()=>window.__calls.filter(c=>c.stream).at(-1).messages[0].content);
 const send=async t=>{const n=await p.locator('.msg.a').count();await p.fill('#q',t);await p.keyboard.press('Enter');await p.waitForFunction(n=>document.querySelectorAll('.msg.a').length>n&&!document.querySelector('.orb').classList.contains('busy'),n,{timeout:20000});await p.waitForTimeout(150)};
 // 1. Formulaire
 await p.click('#kb');await p.fill('#kbt','Mon chat');await p.fill('#kbx',"Le chat de Fabien s'appelle Pixel. Il est roux et adore dormir sur le clavier.");await p.click('#kbform button[type=submit]');
 console.log('form:',await p.locator('.card .gpu').first().innerText(),'| header:',await p.locator('#kb').innerText());
 // 2. Fichier
 await p.setInputFiles('#kbf',{name:'equipe.txt',mimeType:'text/plain',buffer:Buffer.from("L'équipe de foot de Fabien s'appelle les Faucons.\nLes entraînements ont lieu le mercredi à 14 heures au stade municipal.")});
 await p.waitForTimeout(300);console.log('file:',await p.locator('.card .gpu').first().innerText());
 await p.click('[data-kbclose]');
 // 3. Utilisation
 await send("Comment s'appelle le chat de Fabien ?");console.log('q1 Pixel in prompt:',(await lastSys()).includes('Pixel'),'| tag:',(await p.locator('.msg.a').last().innerText()).match(/Connaissances : [^\n]*/)?.[0]);
 await send("Quel jour a lieu l'entraînement de foot ?");console.log('q2 mercredi in prompt:',(await lastSys()).includes('mercredi'));
 await send("Apprends que la couleur préférée de Fabien est le vert");console.log('q3 tag Appris:',(await p.locator('.msg.a').last().innerText()).includes('Appris'));
 await send("Quelle est la couleur préférée de Fabien ?");console.log('q4 vert in prompt:',(await lastSys()).includes('le vert'));
 await send("Combien de pattes a une araignée ?");const s5=await lastSys();console.log('q5 unrelated, no kb:',!s5.includes('Pixel')&&!s5.includes('Faucons'));
 await send("Qui t'a créée ?");console.log('q6 builtin guide:',(await lastSys()).includes('guide intégré'));
 // 4. Agent : outil Bibliothécaire
 await p.click('#agent');await send("Il est de quelle couleur, le chat de Fabien ?");
 {const h=await p.locator('.msg.a').last().textContent();console.log('agent bibliothecaire:',h.includes('Bibliothécaire')&&h.includes('Pixel'))}
 // 5. Oublier + persistance
 await p.click('#agent');await p.reload();await p.waitForSelector('.msg.a',{timeout:20000});
 console.log('persist count:',await p.locator('#kb').innerText());
 await p.click('#kb');await p.locator('[data-kbdel]').first().click();console.log('after delete:',await p.locator('#kb').innerText());
 console.log('pageerrors',errs);await b.close();
})();
