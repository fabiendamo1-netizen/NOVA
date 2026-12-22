/* Nova Entrepreneur : prix, documents, licence, sauvegarde, sécurité, site de vente. */
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),os=require('os');
const U=f=>require('url').pathToFileURL(path.join(__dirname,'..','entrepreneur',f)).href;
const FAKE=`export const prebuiltAppConfig={model_list:[]};
export async function CreateMLCEngine(id,c){if(!id.includes('0.8B'))throw new Error('Out of memory (simulé)');c.initProgressCallback({progress:1});
return {chat:{completions:{create:async r=>{window.__req=r;return (async function*(){for(const w of ['<think>x</think>','Réponse ','**simulée**'])yield {choices:[{delta:{content:w}}]}})()}}}}}`;
(async()=>{
 const b=await chromium.launch({args:['--enable-unsafe-webgpu','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader']});
 const ctx=await b.newContext({viewport:{width:1280,height:900},acceptDownloads:true}),errs=[];
 let config=fs.readFileSync(path.join(__dirname,'..','entrepreneur','config.js'),'utf8');
 const neuf=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.addInitScript(()=>{window.print=()=>{window.__print=document.title}});
  await p.route(/entrepreneur\/config\.js/,r=>r.fulfill({contentType:'application/javascript',body:config}));
  await p.route(/jsdelivr/,r=>r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:FAKE}));return p};
 const p=await neuf(),T=s=>p.locator(s).innerText().then(t=>t.replace(/[\u00a0\u202f]/g,' ')),aller=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(80)},data=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ne-data')));
 await p.goto(U('app.html'));
 // Prix
 await aller('#prix');console.log('prix service:',await T('#prixht'));
 await p.selectOption('#c-prix-mode','produit');await p.selectOption('#c-profil-activite','vente');console.log('prix produit:',await T('#prixht'),'|',/26 ventes par mois/.test(await T('.res')));
 await p.fill('#c-prix-marge','90');console.log('marge impossible:',/marge est impossible/.test(await T('.res')));
 // Réglages puis facture avec TVA
 await aller('#reglages');for(const [k,v] of [['nom','Zoé <img src=x onerror=alert(1)>'],['siret','123 456 789 00012'],['adresse','1 rue A\n69000 Lyon']])await p.fill('#c-profil-'+k,v);
 await p.uncheck('#c-profil-franchise');await p.fill('#c-profil-tvaIntra','FR00123456789');
 const remplir=async(nom)=>{const i=(await data()).docs.length-1,s='#c-docs-'+i;await p.fill(s+'-client-nom',nom);await p.fill(s+'-client-adresse','2 rue B');await p.fill(s+'-client-siren','987654321');return s};
 await aller('#docs');await p.click('[data-a=nouveau][data-t=devis]');await p.click('[data-a=valider]');console.log('devis incomplet bloqué:',!(await data()).docs[0].num);
 let s=await remplir('Client <b>X</b>');await p.fill(s+'-lignes-0-d','Travail');await p.fill(s+'-lignes-0-q','1,5');await p.fill(s+'-lignes-0-pu','1 000,33');
 await p.click('[data-a=plus]');await p.fill(s+'-lignes-1-d','Livre');await p.fill(s+'-lignes-1-pu','10');await p.selectOption(s+'-lignes-1-tva','5.5');
 console.log('totaux:',(await T('.tot')).replace(/\s*\n\s*/g,' '));
 await p.click('[data-a=valider]');const an=new Date().getFullYear();console.log('devis:',(await data()).docs[0].num===`D-${an}-001`);
 console.log('html neutralisé:',await p.locator('.paper b b, .paper img').count()===0&&/<img src=x/.test(await T('.paper')));
 await p.click('[data-a=versFacture]');console.log('facture liée:',/Suite au devis D-/.test(await T('.paper')));await p.click('[data-a=valider]');console.log('facture:',(await data()).docs[1].num===`F-${an}-001`);
 await p.click('[data-a=pdf]');console.log('nom du pdf:',await p.evaluate(()=>window.__print)===`F-${an}-001`);
 console.log('facture verrouillée:',await p.locator('main input, main textarea, [data-a=suppr]').count()===0);
 await aller('#reglages');await p.fill('#c-profil-adresse','Nouvelle adresse');await aller('#docs');console.log('ancienne adresse gardée:',/69000 Lyon/.test(await T('.paper')));
 await p.click('[data-a=avoir]');await p.click('[data-a=valider]');console.log('avoir:',(await T('.tot .f')).replace(/\s+/g,' '));
 await p.click('[data-a=fermer]');console.log('annulée:',/Annulée par un avoir/.test(await T('main')));
 // Ordre des dates et limite gratuite
 await p.click('[data-a=nouveau][data-t=facture]');s=await remplir('Y');await p.fill(s+'-lignes-0-d','Z');await p.fill(s+'-lignes-0-pu','5');await p.fill(s+'-date','2020-01-01');console.log('dates dans l\'ordre:',/doivent se suivre/.test(await T('#al')));
 await p.fill(s+'-date',(await data()).docs[1].date);await p.click('[data-a=valider]');console.log('3e gratuit:',(await data()).docs[3].num===`F-${an}-002`);
 await p.click('[data-a=dupliquer]');await p.click('[data-a=valider]');await p.waitForTimeout(100);console.log('4e refusé:',!(await data()).docs[4].num&&/#reglages/.test(p.url()));
 // Licence : création de la clé, vente, activation
 const v=await neuf();await v.goto(U('licences.html'));const [dl]=await Promise.all([v.waitForEvent('download'),v.click('#creer')]);const cle=path.join(os.tmpdir(),'ne-cle-test.json');await dl.saveAs(cle);const pub=await v.inputValue('#pub');
 config=config.replace("clePublique:''",`clePublique:'${pub}'`);await v.reload();await v.setInputFiles('#cle',cle);await v.waitForFunction(()=>document.getElementById('pub').value);await v.fill('#mail','client@exemple.fr');await v.click('#faire');await v.waitForFunction(()=>document.getElementById('lic').value);const lic=await v.inputValue('#lic');fs.unlinkSync(cle);
 console.log('clé retrouvée:',await v.inputValue('#pub')===pub);
 await p.reload();await aller('#reglages');const faux=lic.split('.');faux[1]=Buffer.from('{"e":"pirate@x.fr"}').toString('base64url');
 await p.fill('#lic',faux.join('.'));await p.click('[data-a=activer]');await p.waitForTimeout(150);console.log('fausse licence refusée:',await p.locator('#lic').count()===1);
 await p.fill('#lic',lic);await p.click('[data-a=activer]');await p.waitForSelector('#logo');console.log('licence activée:',/client@exemple\.fr/.test(await T('main')));
 await p.setInputFiles('#logo',{name:'l.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64')});await p.waitForSelector('[data-a=sansLogo]');
 const id=(await data()).docs[4].id;await aller('#docs');await p.click(`[data-id="${id}"]`);await p.click('[data-a=valider]');console.log('4e avec Pro:',(await data()).docs[4].num===`F-${an}-003`,'| logo:',await p.locator('.paper img').count()===1);
 // Sauvegarde
 await aller('#reglages');const [ex]=await Promise.all([p.waitForEvent('download'),p.click('[data-a=export]')]);const sv=path.join(os.tmpdir(),'ne-sauvegarde-test.json');await ex.saveAs(sv);await p.click('[data-a=effacer]');await p.waitForTimeout(150);const vide=(await data()).docs.length;
 await p.setInputFiles('#imp',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await p.waitForTimeout(150);console.log('mauvais fichier refusé:',/pas une sauvegarde/.test(await T('#toast')));
 await p.setInputFiles('#imp',sv);await p.waitForSelector('#logo');fs.unlinkSync(sv);console.log('sauvegarde:',vide,'>',(await data()).docs.length);
 // Textes, plan, IA
 await aller('#textes');await p.fill('#c-textes-offre','des gâteaux');await p.click('[data-a=modele]');console.log('texte:',/Je propose : des gâteaux\./.test(await p.inputValue('#c-textes-texte')));
 await aller('#plan');console.log('prévisions:',await p.locator('.fin tbody tr').count(),'mois');await p.click('[data-a=pdfPlan]');
 await aller('#assistant');await p.waitForSelector('[data-a=demarrer]');await p.selectOption('#mod','1');await p.click('[data-a=demarrer]');await p.waitForSelector('#qs',{timeout:20000});await p.fill('#qs','Bonjour');await p.click('[data-a=poser]');await p.waitForFunction(()=>document.querySelectorAll('#chat div').length===2);await p.waitForTimeout(100);console.log('assistant:',await p.locator('#chat div').last().innerText());
 await aller('#textes');await p.click('[data-a=iaTexte]');await p.waitForSelector('[data-a=annuler]');await p.waitForTimeout(100);console.log('réécriture:',await p.inputValue('#c-textes-texte'));await p.click('[data-a=annuler]');console.log('retour:',/des gâteaux/.test(await p.inputValue('#c-textes-texte')));
 // Site de vente
 const w=await neuf();await w.goto(U('index.html'));console.log('vente fermée:',await w.locator('#ferme').isVisible()&&!await w.locator('#acheter').isVisible(),'| tarif:',(await w.locator('#tarif-jour').innerText()).replace(/\s/g,' '));
 config=config.replace(/(lienPaiement|nom|adresse|siret|email|mediateur|hebergeur):''/g,(m,k)=>`${k}:'${k==='lienPaiement'?'https://exemple.fr/payer':'Test '+k}'`);await w.reload();
 console.log('vente ouverte:',await w.locator('#acheter').getAttribute('href')==='https://exemple.fr/payer'&&await w.locator('#acheter').isVisible()&&/SIRET : Test siret/.test(await w.locator('#ml').innerText()));
 // Pas de défilement horizontal sur téléphone
 const large=[];for(const [pg,hs] of [[w,['']],[p,['#accueil','#prix','#docs','#textes','#plan','#assistant','#reglages']]]){await pg.setViewportSize({width:360,height:760});for(const h of hs){if(h){await pg.evaluate(h=>{location.hash=h},h);await pg.waitForTimeout(80)}const x=await pg.evaluate(()=>document.documentElement.scrollWidth);if(x>360)large.push(h+':'+x)}}
 console.log('téléphone:',large.length?large:'OK');
 console.log('pageerrors',errs);await b.close();
})().catch(e=>{console.log('ERREUR',e.message);process.exit(1)});
