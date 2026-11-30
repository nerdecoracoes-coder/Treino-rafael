import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['ficha'];h=base64.b64decode(old).decode('utf-8')
if 'function finFill' in h: sys.exit('já aplicado')
a='exercises:F.exercises.map(function(x){return{id:x.id,exId:x.exId!=null?x.exId:null,name:x.name,group:x.group,completed:!!x.completed,meta:x.meta||{},series:x.series||[],'
if h.count(a)!=1: sys.exit('rec não achado')
b='exercises:F.exercises.map(function(x){var fl=finFill(x);return{id:x.id,exId:x.exId!=null?x.exId:null,name:x.name,group:x.group,completed:true,skipped:fl.sk||undefined,meta:x.meta||{},series:fl.s,'
h=h.replace(a,b)
fn='''/* evolute: ao finalizar, todos contam como concluídos; quem ficou sem carga/reps guarda os valores da última vez */
function finFill(x){var s=x.series||[];try{
 var filled=s.some(function(z){return z&&(String(z.carga==null?"":z.carga).trim()!==""||String(z.reps==null?"":z.reps).trim()!=="")});
 if(filled||(window.CARDIO&&CARDIO.is(x))||x.completed)return{s:s,sk:false};
 var last=window.gxLastRec&&window.gxLastRec(x);if(!last||!last.length)return{s:s,sk:true};
 var n=Math.max(s.length,1),o=[];for(var k=0;k<n;k++){var q=last[Math.min(k,last.length-1)]||{};o.push({carga:String(q.carga==null?"":q.carga),reps:String(q.reps==null?"":q.reps),carried:true})}
 return{s:o,sk:true}}catch(e){return{s:s,sk:false}}}
'''
h=h.replace('function gxPrev(x,k,f,fb){','window.gxLastRec=gxLastRec;\nfunction gxPrev(x,k,f,fb){',1)
k=h.index('function finBuildRecord(){')
h=h[:k]+fn+h[k:]
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('ficha não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/ficha_new.html','w').write(h)
