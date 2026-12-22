/* Licences signées (ECDSA P-256). La clé publique est dans config.js ; la clé secrète reste chez le vendeur.
   Format : NE1.<contenu>.<signature> */
window.Licence=(()=>{
  const ALG={name:'ECDSA',namedCurve:'P-256'},SIG={name:'ECDSA',hash:'SHA-256'};
  const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  return {
    async creerCles(){
      const k=await crypto.subtle.generateKey(ALG,true,['sign','verify']);
      return {publique:b64(await crypto.subtle.exportKey('raw',k.publicKey)),secrete:await crypto.subtle.exportKey('jwk',k.privateKey)};
    },
    publiqueDe(jwk){const x=un(jwk.x),y=un(jwk.y);return b64(Uint8Array.from([4,...x,...y]))},
    async signer(jwk,email,date){
      const k=await crypto.subtle.importKey('jwk',jwk,ALG,false,['sign']);
      const p=new TextEncoder().encode(JSON.stringify({e:email,d:date}));
      return 'NE1.'+b64(p)+'.'+b64(await crypto.subtle.sign(SIG,k,p));
    },
    /* Renvoie {e:email,d:date} si la licence est vraie, sinon null */
    async verifier(texte,publique){
      try{
        const [v,p,s]=String(texte).replace(/\s+/g,'').split('.');if(v!=='NE1'||!publique)return null;
        const k=await crypto.subtle.importKey('raw',un(publique),ALG,false,['verify']);
        return await crypto.subtle.verify(SIG,k,un(s),un(p))?JSON.parse(new TextDecoder().decode(un(p))):null;
      }catch(e){return null}
    }
  };
})();
