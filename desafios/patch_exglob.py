import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
if 'exGlobSync' in t: sys.exit('já aplicado')
def rep(s,a,b,n=1):
    if s.count(a)!=n: sys.exit('trecho não achado (%d): %s'%(s.count(a),a[:70]))
    return s.replace(a,b)
# ---------- shell ----------
t=rep(t,'function exPush(frame){\n  if(!frame)return;const items=exLib.filter(x=>!x.del);',
 'function exPush(frame){\n  if(!frame)return;const have=new Set(exLib.map(x=>x.key)),items=exLib.filter(x=>!x.del).concat(exGlob.filter(x=>!x.del&&!have.has(x.key)).map(x=>Object.assign({},x,{glob:true})));')
state='''/* ---- Exercícios do desenvolvedor: o que a conta de desenvolvedor cria vale para todas as contas (lista própria, nunca entra na biblioteca pessoal de ninguém) ---- */
let exGlob=[];try{const a=JSON.parse(localStorage.getItem(K("exglob"))||"[]");if(Array.isArray(a))exGlob=a.filter(x=>x&&exKeyOk(x.key))}catch(e){}
let exGlobTs=0;try{exGlobTs=+localStorage.getItem(K("exglobts"))||0}catch(e){}
let exIsDev=null;
function exGlobSave(){try{localStorage.setItem(K("exglob"),JSON.stringify(exGlob));localStorage.setItem(K("exglobts"),String(exGlobTs))}catch(e){}}
async function exGlobSync(){
  let ch=false;
  try{const rows=await evRpc("ev_ex_global_list",{p_since:exGlobTs});
    if(Array.isArray(rows))rows.forEach(r=>{
      exGlobTs=Math.max(exGlobTs,Math.round(+r.ts)||0);
      const it=exCleanItem({key:r.key,del:r.deleted,data:r.data,ts:r.ts});if(!it||it.key[0]!=="c")return;
      const i=exGlob.findIndex(x=>x.key===it.key);if(i>-1){if(exGlob[i].ts>it.ts)return;exGlob[i]=it}else exGlob.push(it);ch=true});
    exGlobSave();
  }catch(e){}
  if(ch)exPushAll();
  /* só a conta de desenvolvedor publica; exercícios criados antes de ativar isto não são publicados */
  try{
    if(exIsDev===null)exIsDev=!!(await evRpc("ev_ex_global_is_dev"));
    if(!exIsDev)return;
    let since=0;try{since=+localStorage.getItem(K("exglobsince"))||0}catch(e){}
    if(!since){since=Date.now();try{localStorage.setItem(K("exglobsince"),String(since))}catch(e){}}
    let pub={};try{pub=JSON.parse(localStorage.getItem(K("exglobpub"))||"{}")||{}}catch(e){}
    let dirty=false;
    for(const it of exLib.slice()){
      if(it.key[0]!=="c"||it.ts<since||(pub[it.key]||0)>=it.ts)continue;
      try{await evRpc("ev_ex_global_publish",{p_key:it.key,p_data:it.del?{}:it.data,p_cts:it.ts,p_deleted:!!it.del});pub[it.key]=it.ts;dirty=true}catch(e){break}}
    if(dirty)try{localStorage.setItem(K("exglobpub"),JSON.stringify(pub))}catch(e){}
  }catch(e){exIsDev=false}}
'''
t=rep(t,'let exBusy=false;\nasync function exSyncCloud(){',state+'let exBusy=false;\nasync function exSyncCloud(){')
t=rep(t,'    if(ch){exSave();exPushAll()}\n    return true}','    if(ch){exSave();exPushAll()}\n    await exGlobSync();\n    return true}')
# trava: quem não é dev não sobrescreve exercício do desenvolvedor
a='if(!exLib.some(x=>x.key===it.key)&&exLib.filter(x=>!x.del).length>=300)'
t=rep(t,a,'if(exIsDev!==true&&exGlob.some(x=>x.key===it.key)){post(frames[from],{type:"exlib-error",msg:"Este exercício é do Evolute e não pode ser alterado."});return}\n    '+a)
# ---------- biblioteca ----------
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['biblioteca'];h=base64.b64decode(old).decode('utf-8')
h=rep(h,'photo:d.photo||"",_c:1,_key:it.key})','photo:d.photo||"",_c:1,_g:it.glob?1:0,_key:it.key})')
h=rep(h,'if(!(e._o||e._c))return false','if(!(e._o||(e._c&&!e._g)))return false')
h=rep(h,"(e._c?'<i class=\"pt\">Personalizado</i>'","(e._g?'<i class=\"pt\">Evolute</i>':e._c?'<i class=\"pt\">Personalizado</i>'")
h=rep(h,"""+'<button class="btn soft" id="dedit" style="margin-top:12px">Editar exercício</button>'""","""+(e._g?'<p class="note" style="margin:12px 0 0;font-size:12px;opacity:.75">Exercício do Evolute: não pode ser editado nem excluído.</p>':'<button class="btn soft" id="dedit" style="margin-top:12px">Editar exercício</button>')""")
h=rep(h,"+(e._c?'<button class=\"btn dgr\" id=\"ddel\">Excluir exercício</button>':'')","+(e._c&&!e._g?'<button class=\"btn dgr\" id=\"ddel\">Excluir exercício</button>':'')")
h=rep(h,'$("dedit").onclick=function(){openEdit(e)};','var de=$("dedit");if(de)de.onclick=function(){openEdit(e)};')
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('biblioteca não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/biblioteca_new.html','w').write(h)
