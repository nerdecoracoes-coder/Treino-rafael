import re,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
old='function cmCacheSave(){try{localStorage.setItem(cmKey("cache3"),JSON.stringify({list:communities}))}catch(e){}}'
new='''let cmSlim=false;
/* Cópia local da lista de comunidades. Se o armazenamento do aparelho encher (fotos e posts pesam), guarda uma versão enxuta: a lista aparece na hora ao abrir o app e o servidor completa o resto. A versão enxuta não leva o número de versão, para o servidor mandar tudo de novo. */
function cmSlimList(){return communities.map(c=>{const o=Object.assign({},c);o.version=null;o.posts=(c.posts||[]).slice(-15).map(p=>Object.assign({},p,{photo:/^data:/.test(String(p.photo||""))?"":p.photo,msgs:(p.msgs||[]).slice(-5)}));o.checkins=(c.checkins||[]).slice(-200);if(String(o.photo||"").length>40000)o.photo="";o.members=(c.members||[]).map(m=>String(m.photo||"").length>20000?Object.assign({},m,{photo:""}):m);return o})}
function cmCacheSave(){
  if(!cmSlim){try{localStorage.setItem(cmKey("cache3"),JSON.stringify({list:communities}));return}catch(e){cmSlim=true}}
  try{localStorage.setItem(cmKey("cache3"),JSON.stringify({list:cmSlimList()}))}catch(e){try{localStorage.removeItem(cmKey("cache3"))}catch(x){}}}
window.evCmSlimTest=()=>({cmSlimList});'''
if t.count(old)!=1: sys.exit('âncora')
t=t.replace(old,new)
b=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+b+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',b)
