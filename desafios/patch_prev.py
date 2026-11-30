import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['ficha'];h=base64.b64decode(old).decode('utf-8')
if 'function gxLastRec' in h: sys.exit('já aplicado')
a=h.index('function gxPrev(x,k,f,fb){');b=h.index('function gxTy(')
new_fn='''/* evolute: histórico por exercício (vale em qualquer ficha e também para substitutos) */
function gxLastRec(x){try{
 var st=workoutHistoryStore().slice().sort(function(p,q){return(Number(q.completedAt)||0)-(Number(p.completedAt)||0)});
 for(var a=0;a<st.length;a++){var ex=Array.isArray(st[a].exercises)?st[a].exercises:[];
  for(var b=0;b<ex.length;b++){var r=ex[b];if(!t2SameEx(x,r))continue;
   var ss=Array.isArray(r.series)?r.series:[];
   var has=ss.some(function(s){return s&&(String(s.carga==null?"":s.carga).trim()!==""||String(s.reps==null?"":s.reps).trim()!=="")});
   if(has&&(r.completed===true||ss.some(function(s){return s&&(s.done||s.tc||s.tr)})))return ss}}
 }catch(e){}return null}
function gxPrev(x,k,f,fb){try{var ss=gxLastRec(x);
 if(ss){var key=f==="carga"?"carga":"reps",g=function(s){return s?String(s[key]==null?"":s[key]).trim():""},v=g(ss[k]);
  if(v==="")for(var j=Math.min(k,ss.length-1);j>=0&&v==="";j--)v=g(ss[j]);
  if(v!=="")return v}
 var r=t2ExHistory(x),bb=null;r.forEach(function(q){if(q&&q.ser&&q.ser.length&&(!bb||(q.ts||0)>=(bb.ts||0)))bb=q});if(bb){var s=bb.ser[Math.min(k,bb.ser.length-1)],v2=String(f==="carga"?s.cs:s.rs).trim();if(v2!=="")return v2}}catch(e){}var z=(x.series||[])[k]||{},o=String(z[f]==null?"":z[f]).trim();return o||String(fb||"")}
'''
h=h[:a]+new_fn+h[b:]
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('ficha não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(sys.argv[1] if len(sys.argv)>1 else R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/ficha_new.html','w').write(h)
