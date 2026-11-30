import json
from playwright.sync_api import sync_playwright
eng=open('/home/claude/gx/ch_engine.js').read();sh=open('/home/claude/gx/ch/ch_shell.js').read()
today="2026-11-30"
JS="""
(async()=>{
const ChEngine=(function(){var m={exports:{}};(function(module,exports){"""+eng+"""})(m,m.exports);return m.exports})();
const R=[],ok=(n,c)=>R.push((c?'OK   ':'FALHA ')+n);
const LS=window.localStorage;LS.clear();
const T='"""+today+"""';let Q=[],RPC=0;
const communities=[{id:'c1',name:'Time Alfa',members:[{uid:'U1'}],challenges:[{id:'h1-cfg',start:'2026-11-28',end:'2026-12-05'}]}];
const env={uid:'U1',ChEngine,ymdL:d=>d?(d instanceof Date?new Date(d.getTime()-3*3600e3).toISOString().slice(0,10):d):T,PID:()=>'U1',
 chUJ:(n,d)=>{const v=LS.getItem('evolute.u.U1.'+n);return v==null?d:JSON.parse(v)},evHistRead:()=>[],communities,cmOpen:null,isMem:()=>true,CM_CLOUD:()=>({}),
 cmRpc:async()=>{RPC++;return{cfgs:{'h1-cfg':{v:1,m:'agua.meta',modo:'dias',vence:{t:'maior'}}},scores:[]}},qAdd:o=>Q.push(o),post(){},frames:{},saveCom(){},pushCm(){},str:s=>s};
const src=%s;
const f=new Function(...Object.keys(env),src+';return{celCheck,celFound,celRead,CHX,celClose}');
const S=f(...Object.values(env));
const set=(k,v)=>LS.setItem('evolute.u.U1.'+k,JSON.stringify(v));
// 1ª vez: meta já batida antes -> memoriza sem parabéns
set('saude',[{id:'w-'+T,ml:2500}]);set('saude_goals',{water:2000,walk:30});
S.celCheck();await new Promise(r=>setTimeout(r,300));
ok('1ª vez não mostra cartão',!document.getElementById('evcel'));
ok('1ª vez memoriza',S.celRead()&&S.celRead().seen['agua|'+T]===1);
// nova meta: caminhada
set('saude',[{id:'w-'+T,ml:2500},{id:'wk-'+T,min:35}]);
S.celCheck();await new Promise(r=>setTimeout(r,400));
let el=document.getElementById('evcel');
ok('mostra parabéns da caminhada',el&&/caminhada/i.test(el.textContent));
ok('sem desafio combinando: sem botão de registrar',el&&!el.querySelector('[data-i]'));
ok('tem botão fechar com 44px',el&&el.querySelector('.x').getBoundingClientRect().width>=44);
S.celCheck();await new Promise(r=>setTimeout(r,200));
ok('não repete o mesmo evento',document.querySelectorAll('#evcel').length===1&&!/água/.test(document.getElementById('evcel').textContent));
el.querySelector('.x').click();await new Promise(r=>setTimeout(r,500));
ok('fecha',!document.getElementById('evcel'));
// treino hoje esvaziado; agora água de OUTRO dia não conta. Evento de água novo amanhã não testável aqui.
// cenário com desafio: apaga memória da água e marca como novo
const st=S.celRead();delete st.seen['agua|'+T];LS.setItem('evolute.u.U1.chx_cel',JSON.stringify(st));
S.celCheck();await new Promise(r=>setTimeout(r,600));
el=document.getElementById('evcel');
ok('água com desafio: mostra botão registrar',el&&!!el.querySelector('[data-i]')&&/Time Alfa/.test(el.textContent));
el.querySelector('[data-i]').click();await new Promise(r=>setTimeout(r,100));
ok('toque enfileira registro',Q.some(o=>o.t==='chscore'&&o.ch==='h1-cfg'&&o.day===T&&o.v===1));
ok('botão confirma',/Registrado em Time Alfa/.test(document.getElementById('evcel').textContent));
document.getElementById('evcel')&&S.celClose();
return R;
})()
""" % json.dumps(sh)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('http://t.local/**',lambda r:r.fulfill(body='<html><body></body></html>',content_type='text/html'));pg.goto('http://t.local/');pg.evaluate("document.body.innerHTML='<div></div>'")
    pg.goto('file:///tmp/blank.html') if False else None
    r=pg.evaluate(JS)
    print("\n".join(r));print('erros:',errs)
    pg.screenshot(path='/tmp/cel.png')
    b.close()
import sys;sys.exit(1 if any(x.startswith('FALHA') for x in r) or errs else 0)
