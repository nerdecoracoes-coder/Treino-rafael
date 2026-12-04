import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
if 'pub:' in t and 'exPubOf' in t: sys.exit('já aplicado')
def rep(s,a,b):
    if s.count(a)!=1: sys.exit('trecho não achado (%d): %s'%(s.count(a),a[:80]))
    return s.replace(a,b)
# shell: itens pessoais que o desenvolvedor publica (ou já estão na lista compartilhada) vão marcados com pub:true
t=rep(t,'items=exLib.filter(x=>!x.del).concat(','items=exLib.filter(x=>!x.del).map(x=>exPubOf(x)?Object.assign({},x,{pub:true}):x).concat(')
t=rep(t,'function exPush(frame){','function exPubOf(x){return x.key[0]==="c"&&(exIsDev===true||exGlob.some(g=>g.key===x.key&&!g.del))}\nfunction exPush(frame){')
# depois de descobrir que é desenvolvedor, reenvia a lista para a biblioteca mostrar o selo certo
t=rep(t,'    if(exIsDev===null)exIsDev=!!(await evRpc("ev_ex_global_is_dev"));','    if(exIsDev===null){exIsDev=!!(await evRpc("ev_ex_global_is_dev"));if(exIsDev)exPushAll()}')
# biblioteca
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['biblioteca'];h=base64.b64decode(old).decode('utf-8')
h=rep(h,'_g:it.glob?1:0,_key:it.key})','_g:it.glob?1:0,_p:it.pub?1:0,_key:it.key})')
h=rep(h,"(e._g?'<i class=\"pt\">Evolute</i>'","(e._g||e._p?'<i class=\"pt\">Evolute</i>'")
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/biblioteca_new.html','w').write(h)
