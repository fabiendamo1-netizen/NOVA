const {chromium}=require('playwright');
const FAKE=`
export const prebuiltAppConfig={model_list:['0.8B','2B','4B','9B'].flatMap(k=>['q4f16_1','q4f32_1'].map(q=>({model_id:'Qwen3.5-'+k+'-'+q+'-MLC'})))};
window.__calls=[];let planN=0;
export async function CreateMLCEngine(id,cfg){cfg.initProgressCallback({progress:1,text:'ok'});
 return {unload:async()=>{},interruptGenerate(){},chat:{completions:{create:async(req)=>{window.__calls.push(req);
  const sys=req.messages[0].content,last=req.messages.at(-1).content;
  if(sys.includes('vérificatrice'))return {choices:[{message:{content:'{"ok":false,"probleme":"Elle est morte à 66 ans selon le calcul, pas 66 ans de vie : vérifier 1934-1867 = 67."}'}}]};
  if(sys.includes('planificatrice')){ if(window.__noJsonMode&&req.response_format)throw new Error('grammar unsupported');
    planN++; const seq=window.__plan; const txt=seq[Math.min(planN-1,seq.length-1)]; return {choices:[{message:{content:txt}}]};}
  let txt=last.includes('Réponds juste')?'OK':last.includes('vérificatrice a trouvé')?'Marie Curie est morte à 67 ans [1].':last.includes('Relis ta réponse')?'Version relue.':'Marie Curie est née en 1867 et a vécu 66 ans [1].';
  if(!req.stream)return {choices:[{message:{content:txt}}]};
  return (async function*(){for(const w of txt.match(/.{1,5}/gs))yield {choices:[{delta:{content:w}}]};})();
 }}}};}`;
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const p=await b.newPage({viewport:{width:420,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__plan=['{"pensee":"Je dois trouver sa date de naissance","action":"chercher","entree":"Marie Curie"}','{"pensee":"Lire la date de mort","action":"lire","entree":"Marie Curie | mort"}','Voilà : {"pensee":"Calculer son âge","action":"calculer","entree":"1934-1867"}','{"pensee":"Même chose","action":"calculer","entree":"1934-1867"}','{"pensee":"Vérifier par le code","action":"executer","entree":"let a=1867,b=1934;console.log(\'diff\');return b-a"}','{"pensee":"Test boucle","action":"executer","entree":"while(true){}"}','{"pensee":"Test réseau","action":"executer","entree":"return typeof fetch"}','{"pensee":"J\'ai tout","action":"repondre","entree":""}'];window.__noJsonMode=true});
 const js={contentType:'application/javascript',headers:{'access-control-allow-origin':'*'}};
 await p.route(/jsdelivr/,r=>r.fulfill({...js,body:FAKE}));
 await p.route(/huggingface\.co/,r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:'{}'}));
 await p.route(/wikipedia\.org/,r=>{const u=r.request().url();if(u.includes('titles='))return r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({query:{pages:{9:{title:'Marie Curie',extract:'Marie Curie est une physicienne.\nElle reçoit deux prix Nobel, en physique puis en chimie, une première.\nMarie Curie meurt le 4 juillet 1934 à Passy, des suites de son exposition aux radiations.'}}}})});r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(u.includes('list=search')?{query:{search:[{pageid:1}]}}:{query:{pages:{1:{title:'Marie Curie',extract:'Marie Curie, née le 7 novembre 1867 à Varsovie, morte en 1934.'}}}})})});
 await p.goto(''+require('url').pathToFileURL(require('path').join(__dirname,'..','index.html')).href+'');await p.waitForSelector('#load');await p.click('#load');await p.waitForSelector('.sugg',{timeout:20000});
 await p.click('#agent');await p.click('#xp');
 await p.fill('#q','À quel âge est morte Marie Curie ?');await p.keyboard.press('Enter');
 await p.waitForSelector('details.ag',{timeout:40000});
 console.log('BUBBLE:',(await p.locator('.msg.a').last().innerText()).replace(/\n+/g,' | '));
 await p.click('details.ag summary');
 console.log('STEPS:',(await p.locator('details.ag .steps li').allInnerTexts()).map(t=>t.replace(/\n/g,' · ')));
 const calls=await p.evaluate(()=>window.__calls.map(c=>(c.messages[0].content.includes('planificatrice')?'PLAN':'GEN')+(c.response_format?'+json':'')+(c.messages[0].content.includes("Notes de ton équipe")?'+notes':'')));
 console.log('CALLS:',calls.join(' '));
 await p.screenshot({path:'agent.png',fullPage:false});
 console.log('pageerrors',errs);await b.close();
})();
