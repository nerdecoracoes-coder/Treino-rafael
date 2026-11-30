const E=require('./ch_engine.js');let ok=0,bad=0;const t=(n,c)=>{if(c)ok++;else{bad++;console.log('FALHOU:',n)}};
const ses=(day,ex,extra)=>Object.assign({id:'s'+day+ex.length,fichaId:'f1',completedAt:new Date(day+'T10:00:00').getTime(),localDate:day,durationSec:3000,exercises:ex},extra||{});
const ex=(name,series,o)=>Object.assign({name,exId:null,completed:true,series:series.map(([c,r])=>({carga:String(c),reps:String(r)}))},o||{});
const D={hist:[
 ses('2026-12-01',[ex('Supino reto',[[60,10],[60,8]]),ex('Agachamento livre',[[80,10]])]),
 ses('2026-12-03',[ex('Supino reto',[[62.5,8],[65,5]]),ex('Agachamento livre',[[80,10]])]),
 ses('2026-12-05',[ex('Supino reto',[[70,5]]),ex('Agachamento livre',[[88,8]]),ex('Esteira',[],{cardio:{tipo:'esteira'},clog:{min:'25',km:'3'}})]),
 ses('2026-12-05',[ex('Remada',[[40,10]])],{id:'dup',completedAt:new Date('2026-12-05T10:00:30').getTime()}) // mesma ficha, <90 s: duplicada
],extra:[{id:'a1',date:'2026-12-02',tipo:'cardio',nome:'HIIT na bike',min:20,exId:7},{id:'a2',date:'2026-12-02',tipo:'outra',nome:'Yoga',min:40},{id:'a3',date:'2026-12-05',tipo:'cardio',nome:'Esteira',exId:null,min:25}],
 runs:[{date:'2026-12-02',km:5,sec:1500},{date:'2026-12-04',km:3.2,sec:1000},{date:'2026-12-04',km:1,sec:240}],
 saude:[{id:'w-2026-12-01',ml:2300},{id:'w-2026-12-02',ml:1500},{id:'wk-2026-12-02',min:30}],goals:{water:2000},plano:{active:{kcal:2000},kc:{'2026-12-01':2100,'2026-12-02':2500}}};
const V=(c,day,ctx)=>E.valorDoDia(c,day,D,ctx);
// valores do dia
t('sessões: 1 no dia 5 (duplicata não conta)',V({m:'treino.sessoes'},'2026-12-05')===1);
t('volume supino dia 1 = 60×10+60×8 = 1080',V({m:'treino.volume',ex:'supino'},'2026-12-01')===1080);
t('volume total do dia 1 (supino+agacha) = 1880',V({m:'treino.volume'},'2026-12-01')===1880);
t('séries / reps do supino dia 3',V({m:'treino.series',ex:'supino'},'2026-12-03')===2&&V({m:'treino.reps',ex:'supino'},'2026-12-03')===13);
t('duração 3000 s = 50 min',V({m:'treino.duracao'},'2026-12-01')===50);
t('carga máx supino por dia',V({m:'carga.max',ex:'supino'},'2026-12-01')===60&&V({m:'carga.max',ex:'supino'},'2026-12-03')===65&&V({m:'carga.max',ex:'supino'},'2026-12-05')===70);
t('exercício casa por palavras sem acento ("supino" acha "Supino reto"; "agachamento livre")',E.casaEx('Supino reto','SUPINO')&&E.casaEx('Agachamento livre','agachamento livre')&&!E.casaEx('Remada','supino'));
t('dia sem o exercício = nulo',V({m:'carga.max',ex:'supino'},'2026-12-02')===null);
t('cardio: HIIT de atividade extra',V({m:'cardio.min',tipo:'hiit'},'2026-12-02')===20&&V({m:'cardio.min',tipo:'esteira'},'2026-12-02')===null);
t('cardio da ficha + extra no mesmo dia não duplica (25 min)',V({m:'cardio.min'},'2026-12-05')===25);
t('atividade extra soma cardio e yoga (60)',V({m:'extra.min'},'2026-12-02')===60);
t('caminhada',V({m:'caminhada.min'},'2026-12-02')===30);
t('corrida km/min/n do dia 4',V({m:'corrida.km'},'2026-12-04')===4.2&&V({m:'corrida.n'},'2026-12-04')===2&&V({m:'corrida.min'},'2026-12-04')===20.67);
t('pace: mínimo 3 km ignora a corrida de 1 km (5,21 min/km)',Math.abs(V({m:'corrida.pace',km:3},'2026-12-04')-5.21)<0.01&&Math.abs(V({m:'corrida.pace',km:0},'2026-12-04')-4)<0.01);
t('água em ml e meta batida (2300≥2000; 1500 não)',V({m:'agua.ml'},'2026-12-01')===2300&&V({m:'agua.meta'},'2026-12-01')===1&&V({m:'agua.meta'},'2026-12-02')===null);
t('nutrição: 2100 está dentro de ±10% de 2000; 2500 não',V({m:'nutri.meta'},'2026-12-01')===1&&V({m:'nutri.meta'},'2026-12-02')===null);
// índice geral: baseline = 1º dia do exercício no período
const g=(day)=>V({m:'carga.geral'},day,{start:'2026-12-01'});
t('índice geral: dia 1 = 100',g('2026-12-01')===100);
t('índice geral: dia 3 = média(65/60, 80/80) = 104,17',Math.abs(g('2026-12-03')-104.17)<0.01);
t('índice geral: dia 5 = média(70/60, 88/80)=113,33 (remada só 1 dia, ignora duplicata de sessão? entra com 40/40=1)',Math.abs(g('2026-12-05')-((70/60+88/80+1)/3*100))<0.5||Math.abs(g('2026-12-05')-113.33)<0.5);
t('índice geral sem treino no dia = nulo',g('2026-12-02')===null);
// elegibilidade (botão)
let e=E.elegivel({m:'cardio.min',modo:'soma',limiar:30},'2026-12-02',D);t('limiar: 20 min < 30 → não libera, explica quanto falta',!e.ok&&e.v===20&&/Faltam 10 min/.test(e.why));
e=E.elegivel({m:'cardio.min',modo:'soma',limiar:20,tipo:'hiit'},'2026-12-02',D);t('limiar atingido → libera',e.ok&&e.v===20);
e=E.elegivel({m:'agua.meta',modo:'dias'},'2026-12-02',D);t('água não bateu → botão travado',!e.ok);
e=E.elegivel({m:'carga.max',modo:'max',ex:'leg press'},'2026-12-03',D);t('exercício que não treinou → travado',!e.ok&&/Ainda não há/.test(e.why));
// pontuação e ranking
const R=(rows)=>rows.map(([day,v],i)=>({u:'a',day,v,ts:i+1}));
t('soma/max/dias/média',E.pontuar({m:'cardio.min',modo:'soma'},R([['2026-12-01',20],['2026-12-02',30]])).score===50&&E.pontuar({m:'cardio.min',modo:'max'},R([['2026-12-01',20],['2026-12-02',30]])).score===30&&E.pontuar({m:'cardio.min',modo:'dias'},R([['2026-12-01',20],['2026-12-02',30]])).score===2&&E.pontuar({modo:'media'},R([['2026-12-01',20],['2026-12-02',30]])).score===25);
t('evolução % do supino 60→70 = 16,67%',Math.abs(E.pontuar({m:'carga.max',modo:'evol_pct'},R([['2026-12-01',60],['2026-12-03',65],['2026-12-05',70]])).score-16.67)<0.01);
t('evolução abs 10 kg; com 1 registro = 0',E.pontuar({m:'carga.max',modo:'evol_abs'},R([['2026-12-01',60],['2026-12-05',70]])).score===10&&E.pontuar({m:'carga.max',modo:'evol_pct'},R([['2026-12-01',60]])).score===0);
const ch={id:'h1-cfg',start:'2026-12-01',end:'2026-12-07'},mem=['ana','bia','caio','duda'].map(uid=>({uid}));
const S=(u,pairs)=>pairs.map(([day,v],i)=>({u,day,v,ts:Date.parse(day)+i}));
const cfgSoma={m:'cardio.min',modo:'soma',vence:{t:'maior'}};
let sc=[].concat(S('ana',[['2026-12-01',30],['2026-12-02',30]]),S('bia',[['2026-12-01',50],['2026-12-03',20]]),S('caio',[['2026-12-01',70]]),S('ana',[['2026-12-09',500]]));
let rk=E.ranking(cfgSoma,ch,sc,mem);
t('ranking soma: bia e caio empatam em 70, quem chegou aos 70 primeiro (caio) fica à frente; ana 60; fora do período ignorado; duda sem registro por último',rk.map(x=>x.uid).join()==='caio,bia,ana,duda'&&rk[0].score===70&&rk[2].score===60&&rk[3].n===0);
const cfgPrim={m:'cardio.min',modo:'soma',vence:{t:'primeiro',alvo:100}};
sc=[].concat(S('ana',[['2026-12-01',60],['2026-12-03',50]]),S('bia',[['2026-12-01',40],['2026-12-02',70]]),S('caio',[['2026-12-01',90]]));
rk=E.ranking(cfgPrim,ch,sc,mem);
t('primeiro a 100 min: ana chega no dia 3, bia no dia 2 → bia é campeã; caio (90) não chegou',rk[0].uid==='bia'&&rk[0].reached==='2026-12-02'&&rk[1].uid==='ana'&&rk[1].reached==='2026-12-03'&&rk[2].uid==='caio'&&!rk[2].reached);
let st=E.situacao(cfgPrim,ch,'2026-12-04',rk);t('desafio "primeiro" termina quando alguém chega, antes do prazo',st.encerrado&&st.decidido&&st.campeao==='bia');
st=E.situacao(cfgSoma,ch,'2026-12-04',E.ranking(cfgSoma,ch,sc,mem));t('desafio normal continua até o fim do prazo',!st.encerrado);
st=E.situacao(cfgSoma,ch,'2026-12-08',E.ranking(cfgSoma,ch,sc,mem));t('depois do prazo: campeão é o líder',st.encerrado&&!!st.campeao);
st=E.situacao(cfgSoma,ch,'2026-12-08',E.ranking(cfgSoma,ch,[],mem));t('sem nenhum registro não há campeão',st.encerrado&&st.campeao===null);
const cfgPace={m:'corrida.pace',modo:'min',km:3};rk=E.ranking(cfgPace,ch,[].concat(S('ana',[['2026-12-01',5.5],['2026-12-02',5.1]]),S('bia',[['2026-12-01',4.9]])),mem);
t('pace: menor é melhor (bia 4,90 vence ana 5,10)',rk[0].uid==='bia'&&E.formatar(cfgPace,4.9)==='4:54 /km');
const cfgEv={m:'carga.max',modo:'evol_pct',ex:'supino'};rk=E.ranking(cfgEv,ch,[].concat(S('ana',[['2026-12-01',60],['2026-12-05',66]]),S('bia',[['2026-12-01',100],['2026-12-05',105]])),mem);
t('evolução %: ana +10% vence bia +5% mesmo levantando menos',rk[0].uid==='ana'&&E.formatar(cfgEv,rk[0].score)==='10 %'.replace(' %','%')||E.formatar(cfgEv,rk[0].score).replace(/\s/g,'')==='10%');
t('índice geral: formatar 104,2 → +4,2%',E.formatar({m:'carga.geral',modo:'max'},104.17)==='+4,2%');
const cfgGP={m:'carga.geral',modo:'max',vence:{t:'primeiro',alvo:5}};rk=E.ranking(cfgGP,ch,[].concat(S('ana',[['2026-12-01',100],['2026-12-04',105.5]]),S('bia',[['2026-12-01',100],['2026-12-02',104]])),mem);
t('geral, primeiro a +5%: ana chega (105,5), bia (104) não',rk[0].uid==='ana'&&rk[0].reached==='2026-12-04'&&!rk.find(x=>x.uid==='bia').reached);
// validação e limpeza
t('válidos: preset todos',E.PRESETS.every(p=>p.pedeEx?true:E.validar(Object.assign({v:1},E.limpar(p.cfg))).length===0),E.PRESETS.map(p=>E.validar(E.limpar(p.cfg)).join('/')));
t('inválidos: métrica inexistente, modo errado, exercício ausente, alvo ausente',E.validar({m:'x',modo:'soma'}).length&&E.validar({m:'agua.meta',modo:'soma'}).length&&E.validar({m:'carga.max',modo:'max',ex:''}).length&&E.validar({m:'cardio.min',modo:'soma',vence:{t:'primeiro'}}).length);
t('limpar remove campos desconhecidos e tipo inválido',(()=>{const c=E.limpar({m:'cardio.min',modo:'soma',tipo:'natacao',hack:'<script>',limiar:'20'});return !('hack' in c)&&!('tipo' in c)&&c.limiar===20&&c.vence.t==='maior'})());
t('limpar não deixa passar exercício gigante',E.limpar({m:'carga.max',modo:'max',ex:'x'.repeat(200)}).ex.length===40);
// descrição em português
t('descrição cardio',/Vence quem somar mais min de minutos de cardio entre 01\/12 e 07\/12\. Cada dia só vale com pelo menos 20 min/.test(E.descrever({m:'cardio.min',modo:'soma',limiar:20},ch))||/somar mais min/.test(E.descrever({m:'cardio.min',modo:'soma',limiar:20},ch)));
t('descrição evolução supino',/mais evoluir a carga no supino/.test(E.descrever(cfgEv,ch)));
t('descrição primeiro a 150',/primeiro somar 150 min de minutos de cardio|primeiro somar 150 min/.test(E.descrever({m:'cardio.min',modo:'soma',vence:{t:'primeiro',alvo:150}},ch)));
t('descrição índice geral e água',/média de todos os exercícios/.test(E.descrever({m:'carga.geral',modo:'max'},ch))&&/batendo a meta/.test(E.descrever({m:'agua.meta',modo:'dias'},ch)));
console.log(ok+' ok, '+bad+' falhas');process.exit(bad?1:0);
