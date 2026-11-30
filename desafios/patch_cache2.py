import re,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index('let cmSlim=false;');j=t.index('window.evCmSlimTest=()=>({cmSlimList});')+len('window.evCmSlimTest=()=>({cmSlimList});')
new='''let cmSlim=0;
/* Cópia local da lista de comunidades, em 3 níveis. Se o armazenamento do aparelho encher, desce um nível:
   1 = tudo; 2 = posts enxutos (últimos 15, sem fotos), mantendo foto de capa e de perfil; 3 = sem nenhuma foto pesada. Nos níveis 2 e 3 a cópia não leva o número de versão, para o servidor mandar tudo de novo. */
function cmSlimList(lv){return communities.map(c=>{const o=Object.assign({},c);o.version=null;o.posts=(c.posts||[]).slice(-15).map(p=>Object.assign({},p,{photo:/^data:/.test(String(p.photo||""))?"":p.photo,msgs:(p.msgs||[]).slice(-5)}));o.checkins=(c.checkins||[]).slice(-200);
  if(lv>=3){if(String(o.photo||"").length>40000)o.photo="";o.members=(c.members||[]).map(m=>String(m.photo||"").length>20000?Object.assign({},m,{photo:""}):m)}return o})}
function cmCacheSave(){
  const k=cmKey("cache3");
  for(let lv=Math.max(1,cmSlim);lv<=3;lv++){
    try{localStorage.setItem(k,JSON.stringify({list:lv===1?communities:cmSlimList(lv)}));cmSlim=lv;return}catch(e){}}
  cmSlim=3;try{localStorage.removeItem(k)}catch(e){}}
window.evCmSlimTest=()=>({cmSlimList});'''
t=t[:i]+new+t[j:]
b=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+b+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',b)
