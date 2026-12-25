// Test du budget : saisie, calculs, projection, simulateur, sécurité (faux modèle)
const {chromium}=require('playwright');const path=require('path'),url=require('url');
const FAKE=`
export const prebuiltAppConfig={model_list:['0.8B','2B','4B','9B'].flatMap(k=>['q4f16_1','q4f32_1'].map(q=>({model_id:'Qwen3.5-'+k+'-'+q+'-MLC'})))};
export async function CreateMLCEngine(id,cfg){cfg.initProgressCallback({progress:1,text:'ok'});
 return {unload:async()=>{},interruptGenerate(){},chat:{completions:{create:async(req)=>{
  const txt='Réponse.';
  if(!req.stream)return {choices:[{message:{content:txt}}]};
  return (async function*(){yield {choices:[{delta:{content:txt}}]}})();}}}};}`;
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:420,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/jsdelivr/,r=>r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE}));
 await p.route(/huggingface\.co/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}));
 await p.goto(url.pathToFileURL(path.join(__dirname,'..','index.html')).href);await p.waitForSelector('#load');await p.click('#load');await p.waitForSelector('.sugg',{timeout:20000});
 const N=s=>s.replace(/[\u202f\u00a0]/g,' ');
 const big=async i=>N(await p.locator('#bdsum .bd-big').nth(i).innerText());
 const rows=()=>p.evaluate(()=>[...document.querySelectorAll('#bdsum .bd-rows')].map(r=>[...r.children].map(d=>[...d.children].map(c=>c.textContent).join(' ')).join(' | ')).join(' || '));
 const add=async(n,m)=>{await p.click('[data-bdadd]');const i=(await p.locator('[data-bdn]').count())-1;await p.fill(`[data-bdn="${i}"]`,n);await p.fill(`[data-bdm="${i}"]`,m)};
 // 1. Ouverture et saisie
 await p.click('#bud');
 console.log('title:',await p.locator('.bd h2').innerText());
 await p.fill('#bdsal','1 369,50');await p.fill('#bdaid','143');
 await add('Retrait 1','140');await add('Retrait 2','120');await add('Assurance','155,50');
 console.log('reste:',await big(0));
 console.log('grid:',(await p.locator('#bdsum .bd-grid b').allInnerTexts()).map(N).join(' | '));
 console.log('rows:',N(await rows()));
 // 2. Projection sur 12 mois
 console.log('dispo12:',await big(1));
 console.log('proj:',N(await p.locator('#bdsum .bd-box').nth(1).locator('.bd-rows').innerText()).replace(/\s+/g,' '));
 // 3. Simulateur : curseur, durée, conseil
 console.log('advice:',N(await p.locator('#bdadv').innerText()));
 await p.evaluate(()=>{const s=document.getElementById('bdslide');s.value=950;s.dispatchEvent(new Event('input',{bubbles:true}))});
 console.log('sim950:',N(await p.locator('#bdev').innerText()),'|',N(await p.locator('#bdcum').innerText()),'|',N(await p.locator('#bdrest').innerText()));
 await p.click('[data-bdur="6"]');
 console.log('sim6mois:',N(await p.locator('#bdcum').innerText()),'| chip:',await p.locator('[data-bdur="6"]').getAttribute('aria-pressed'));
 await p.click('[data-bdur="12"]');
 // 4. Dépenses supérieures aux revenus
 await p.fill('#bdsal','100');
 console.log('neg reste:',await big(0),'| class:',await p.locator('#bdsum .bd-big').first().getAttribute('class'),'| attention:',(await p.locator('#bdadv').innerText()).includes('Attention'));
 await p.fill('#bdsal','1 369,50');
 // 5. Sécurité : texte saisi affiché échappé
 await add('<img src=x onerror=alert(1)>','1');
 console.log('xss img count:',await p.locator('#bdsum img').count(),'| shown as text:',(await p.locator('#bdsum .bd-rows').first().innerText()).includes('<img src=x'));
 // 6. Suppression
 await p.locator('[data-bddel]').last().click();
 console.log('after delete charges:',await p.locator('[data-bdn]').count());
 // 7. Sauvegarde
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('nova-budget')));
 console.log('saved salaire:',saved.salaire,'| charges:',saved.charges.length,'| epargne:',saved.epargne);
 await p.click('[data-kbclose]');
 await p.click('#bud');
 console.log('reopened salaire:',await p.inputValue('#bdsal'),'| reste:',await big(0));
 console.log('pageerrors',errs);await b.close();
})();
