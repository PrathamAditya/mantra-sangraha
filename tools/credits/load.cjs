const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=function(root){
const SRC=path.join(root,'src');const W={};const ctx=vm.createContext({window:W,console,Intl});
const first=["data.js","texts.js","gita.js","veda.js","gods.js","library.js","veda-more.js","videos.js","gita-hi.js","god-images.js"];
const run=f=>{if(fs.existsSync(path.join(SRC,f)))vm.runInContext(fs.readFileSync(path.join(SRC,f),'utf8'),ctx,{filename:f});};
first.forEach(run);
fs.readdirSync(SRC).filter(f=>f.endsWith('.js')&&!first.includes(f)).sort().forEach(run);
return W;};
