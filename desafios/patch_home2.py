import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['inicio'];h=base64.b64decode(old).decode('utf-8')
MARK='/* evolute: card de avaliação sempre visível */'
if MARK in h: sys.exit('já aplicado')
a=h.index('function renderAvDue(){');b=h.index('const avDueB=document.getElementById')
fn=r'''function renderAvDue(){
  const b=document.getElementById('avDue');if(!b)return;
  let u='';try{u=localStorage.getItem('evolute.uid')||''}catch(_){}
  const g=n=>{try{return JSON.parse(localStorage.getItem('evolute.u.'+u+'.'+n)||'null')}catch(_){return null}};
  const a=(g('avals')||[]).filter(x=>x&&typeof x.date==='string').sort((x,y)=>x.date<y.date?-1:x.date>y.date?1:0),rm=g('avrem');
  const T=document.getElementById('avDueT'),D=b.querySelector('.cmd'),B=b.querySelector('.av-btn');
  if(!u){b.hidden=true;return}
  b.hidden=false;
  if(!a.length){b.classList.add('calm');T.textContent='Avaliação física';D.textContent='Registre peso, bioimpedância e medidas para acompanhar sua evolução.';B.textContent='Registrar primeira avaliação';return}
  if(!rm||!rm.freq){b.classList.add('calm');T.textContent='Avaliação física';D.textContent='Escolha um lembrete e acompanhe suas medidas e fotos ao longo do tempo.';B.textContent='Abrir avaliação';return}
  const p=a[a.length-1].date.split('-'),d=new Date(+p[0],+p[1]-1,+p[2],12);d.setDate(d.getDate()+rm.freq-3);while(d.getDay()!==rm.dow)d.setDate(d.getDate()+1);
  const t=new Date();t.setHours(12,0,0,0);
  if(t>=d){b.classList.remove('calm');T.textContent=t.getTime()===d.getTime()?'Hoje é o dia da sua avaliação':'Sua avaliação está pendente';D.textContent='Atualize suas medidas e tire as fotos para acompanhar sua evolução.';B.textContent='Começar avaliação';return}
  const W=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
  b.classList.add('calm');T.textContent='Avaliação física';D.textContent='Próxima avaliação: '+W[d.getDay()]+', '+String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'.';B.textContent='Abrir avaliação'}
'''
h=h[:a]+fn+h[b:]
css=MARK+'''
html body .cmcard.av2.calm{background:radial-gradient(120% 120% at 100% 0%,rgba(255,104,28,.16),rgba(255,104,28,0) 60%),linear-gradient(160deg,#171d21,#0d1114);border:1px solid rgba(255,255,255,.08);box-shadow:0 10px 30px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.06);color:#f1f3f5}
html body .cmcard.av2.calm .av-art{stroke:rgba(255,138,77,.22)}
html body .cmcard.av2.calm .av-ic{background:rgba(255,104,28,.16);color:#ff8a4d;border:1px solid rgba(255,138,77,.35)}
html body .cmcard.av2.calm .cmt b{color:#f5f6f7}
html body .cmcard.av2.calm .cmt .cmd{color:#a9b6c1;font-weight:500}
html body .cmcard.av2.calm .av-btn{background:transparent;color:#ff8a4d;border:1px solid rgba(255,138,77,.55)}
'''
k=h.rindex('</style>');h=h[:k]+css+h[k:]
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('inicio não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/inicio_new.html','w').write(h)
