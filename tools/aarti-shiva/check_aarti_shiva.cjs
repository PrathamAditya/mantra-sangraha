const vm=require('vm'),fs=require('fs'),path=require('path');
const root=process.argv[2];const ctx=vm.createContext({window:{}});
for(const f of ['data.js','texts.js','gods.js','stotra-more.js','manas.js'])if(fs.existsSync(root+'/src/'+f))vm.runInContext(fs.readFileSync(root+'/src/'+f,'utf8'),ctx);
const W=ctx.window;const before=new Set(W.TEXTS.map(t=>t.id));
// ids of everything in src to check clashes
const all=new Set(before);
for(const f of fs.readdirSync(root+'/src').filter(f=>f.endsWith('.js')))try{const c2=vm.createContext({window:{TEXTS:[]}});vm.runInContext(fs.readFileSync(root+'/src/'+f,'utf8'),c2);}catch(e){}
vm.runInContext(fs.readFileSync(root+'/src/aarti-shiva.js','utf8'),ctx);
const mine=W.TEXTS.filter(t=>!before.has(t.id));const gods=Object.keys(W.GODS);const FE=(()=>{const c=vm.createContext({window:{}});for(const f of ['data.js','texts.js','gods.js','library.js','festivals-more.js'])if(fs.existsSync(root+'/src/'+f))try{vm.runInContext(fs.readFileSync(root+'/src/'+f,'utf8'),c)}catch(e){};return new Set((c.window.FESTIVALS||[]).map(f=>f.id))})();
let bad=0;const err=(id,m)=>{bad++;console.log('ERR',id,m)};
const dev=/^[ऀ-ॿ\s‌‍0-9.,;:!?()‘’“”'"\-–—/]*$/;
const seen=new Set();
for(const t of mine){const id=t.id;if(seen.has(id)||before.has(id))err(id,'dup id');seen.add(id);
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))err(id,'id not kebab');
 for(const k of ['kind','god','t','about','v','lang','src','credit'])if(!t[k])err(id,'missing '+k);
 if(!gods.includes(t.god))err(id,'god '+t.god);
 if(t.kind==='aarti'&&(!t.refrain||t.v[0].k!=='refrain'))err(id,'refrain');
 for(const l of ['en','hi']){if(!t.t[l]||!t.about[l])err(id,'t/about '+l)}
 if(!dev.test(t.t.hi.replace(/[A-Za-z]/g,m=>'#')) )err(id,'t.hi');if(/[A-Za-z]/.test(t.t.hi+t.about.hi))err(id,'latin in hi title/about');
 (t.tags||[]).forEach(g=>{const[a,b]=g.split(':');if(a==='festival'&&!FE.has(b))err(id,'festival '+b);if(!['weekday','festival','occasion'].includes(a))err(id,'tag '+g)});
 t.v.forEach((v,i)=>{if(!v.x||!v.x.trim())err(id,'empty verse '+i);if(/\|\|/.test(v.x))err(id,'|| left');if(/  /.test(v.x))err(id,'double space v'+i);if(/ \n|\n /.test(v.x))err(id,'space at line edge v'+i);
   if(/[A-Za-z]/.test(v.x))err(id,'latin in verse '+i);if(!/[।॥]$/.test(v.x))err(id,'no danda end v'+i)});
 const c=t.credit;if(!c.text||!c.text.length)err(id,'credit.text');c.text.forEach(x=>{if(!/^https:\/\//.test(x.url))err(id,'url');if(!x.en||!x.hi||!x.lic)err(id,'credit text fields');if(/[A-Za-z]/.test(x.hi.replace(/https?:\S+/g,'')))err(id,'latin in credit.text.hi: '+x.hi.match(/[A-Za-z]+/)[0])});
 (c.checked||[]).forEach(x=>{if(/[A-Za-z]/.test(x.hi))err(id,'latin in checked.hi')});
 if(!c.how||!c.how.en||!c.how.hi)err(id,'how');else if(/[A-Za-z]/.test(c.how.hi))err(id,'latin in how.hi: '+c.how.hi.match(/[A-Za-z]+/)[0]);
 if(c.author&&/[A-Za-z]/.test(c.author.hi))err(id,'latin in author.hi');if(c.edition&&/[A-Za-z]/.test(c.edition.hi))err(id,'latin edition.hi');
 if(t.form&&/[A-Za-z]/.test(t.form.hi))err(id,'form.hi');
 for(const s of [t.about.en,t.about.hi,c.how.en,c.how.hi]){if(/—/.test(s))err(id,'em dash');if(/!/.test(s))err(id,'exclam')}
 console.log('ok  ',id,t.kind,t.god,t.v.length,'verses',t.lang,t.src)}
console.log(mine.length,'records,',bad,'errors');
