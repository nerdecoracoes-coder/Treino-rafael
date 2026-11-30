const fs=require('fs'),assert=require('assert');
const ChEngine=require('../ch_engine.js');
const src=fs.readFileSync(__dirname+'/ch_shell.js','utf8');
const today='2026-11-30';let LS={},Q=[],POST=[],RPC=[],LN=[];
const mk=(over)=>{
  LS={};Q=[];POST=[];RPC=[];LN=[];
  const env=Object.assign({uid:'U1',ChEngine,ymdL:d=>d?(d instanceof Date?d.toISOString().slice(0,10):d):today,PID:()=>'U1',
    chUJ:(n,d)=>{const v=LS['evolute.u.U1.'+n];return v==null?d:JSON.parse(v)},evHistRead:()=>[],
    communities:(over&&over.comm)||[{id:'c1',members:[{uid:'U1'}],challenges:[{id:'h1-cfg',start:'2026-11-28',end:'2026-12-05'}]}],cmOpen:'c1',isMem:()=>true,CM_CLOUD:()=>({}),
    cmRpc:async(n,a)=>{RPC.push([n,a]);if(over&&over.rpcErr)throw over.rpcErr;if(n==='ev_cm_ch_props')return over&&over.props||[];return over&&over.data||{cfgs:{},scores:[]}},
    window:{addEventListener(){}},document:{addEventListener(){},hidden:true},cmNotifOn:()=>true,cmNotifs:[],cmSeenRead:()=>[],evSysNotify(){},cmLocalNotif:n=>LN.push(n),qAdd:o=>Q.push(o),post:(f,m)=>POST.push(m),frames:{cpage:{}},saveCom(){},pushCm(){}},{});
  const localStorage={getItem:k=>LS[k]==null?null:LS[k],setItem:(k,v)=>{LS[k]=String(v)}};
  const f=new Function(...Object.keys(env),'localStorage',src+';return{CHX,chxView,chxLoad,chxRegister,chxLeave,chxOutR,chxPropose,chxProp,chxPropPoll}');
  return f(...Object.values(env),localStorage)};
(async()=>{
 let s=mk({data:{cfgs:{'h1-cfg':{v:1,m:'cardio.min',modo:'soma',vence:{t:'maior'}}},scores:[{ch:'h1-cfg',u:'U2',day:'2026-11-29',v:40,ts:1}]}});
 const c=()=>s.CHX&&null;
 await s.chxLoad();
 assert(s.CHX.data.c1&&s.CHX.data.c1.cfgs['h1-cfg'],'carrega cfg');
 const comm={id:'c1',members:[{uid:'U1'}],challenges:[{id:'h1-cfg',start:'2026-11-28',end:'2026-12-05'}]};
 let v=s.chxView(comm);
 assert(v.mine['h1-cfg'].days.find(d=>d.day===today&&!d.ok),'sem dados: hoje não vale');
 // sem dados -> registrar recusa
 s.chxRegister(comm,{ch:'h1-cfg',day:today});
 assert(Q.length===0&&POST.some(m=>m.type==='cm-error'),'recusa sem dados');
 // com dados: cardio 35 min hoje
 LS['evolute.u.U1.saude_extra']=JSON.stringify([{id:'a',date:today,tipo:'cardio',nome:'Esteira',exId:1,min:35,cardio:{}}]);
 v=s.chxView(comm);const t=v.mine['h1-cfg'].days.find(d=>d.day===today);
 assert(t.ok&&t.v===35,'hoje vale 35');
 s.chxRegister(comm,{ch:'h1-cfg',day:today});
 assert(Q.length===1&&Q[0].t==='chscore'&&Q[0].v===35&&Q[0].day===today,'enfileira registro');
 v=s.chxView(comm);assert(v.mine['h1-cfg'].days.find(d=>d.day===today).reg,'marcado registrado');
 // não aceita valor forjado: só o app calcula
 s.chxRegister(comm,{ch:'h1-cfg',day:today,v:9999});assert(Q[Q.length-1].v===35,'ignora valor vindo da tela');
 // dia futuro e fora do período
 const n=Q.length;s.chxRegister(comm,{ch:'h1-cfg',day:'2026-12-02'});s.chxRegister(comm,{ch:'h1-cfg',day:'2026-11-20'});assert(Q.length===n,'fora do período recusado');
 // sair
 s.chxLeave(comm,{ch:'h1-cfg',join:false});
 assert(Q[Q.length-1].t==='chdel'&&s.chxOutR().includes('c1|h1-cfg'),'sair apaga e marca');
 assert(!s.CHX.data.c1.scores.some(r=>r.u==='U1'),'linhas locais removidas');
 const n2=Q.length;s.chxRegister(comm,{ch:'h1-cfg',day:today});assert(Q.length===n2,'fora do desafio não registra');
 s.chxLeave(comm,{ch:'h1-cfg',join:true});assert(!s.chxOutR().length,'voltar a participar');
 // servidor sem a função
 s=mk({rpcErr:{code:'PGRST202',message:'Could not find the function'}});await s.chxLoad();assert(s.CHX.off===true,'detecta servidor sem SQL 45');
 assert(s.chxView(comm).off===true);
 // erro de rede não marca off
 s=mk({rpcErr:{message:'Failed to fetch'}});await s.chxLoad();assert(s.CHX.off===false,'erro de rede não desliga');
 // propostas
 s=mk({data:{cfgs:{},scores:[]}});await s.chxLoad();
 const cm={id:'c1',name:'T',members:[{uid:'U1'}],challenges:[]};
 const chp={id:'p1-cfg',name:'Corrida',desc:'',days:7,start:'2026-11-30'},cf={v:1,m:'corrida.km',modo:'soma',vence:{t:'maior'}};
 s.chxPropose(cm,chp,cf);
 assert(Q.length===1&&Q[0].t==='chprop'&&Q[0].ch==='p1-cfg','proposta enfileirada');
 assert(s.chxView(cm).props.length===1&&s.chxView(cm).props[0].status==='pendente','proposta aparece pendente');
 // membro comum não aceita
 s.chxProp(cm,{ch:'p1-cfg',act:'accept'},false);assert(Q.length===1&&!cm.challenges.length,'membro não aceita');
 // admin aceita: publica desafio + cfg + decisão, na ordem
 s.chxProp(cm,{ch:'p1-cfg',act:'accept'},true);
 assert(cm.challenges.length===1&&cm.challenges[0].id==='p1-cfg'&&cm.challenges[0].end==='2026-12-06','desafio publicado com 7 dias');
 assert(Q.slice(1).map(o=>o.t).join()==='challenge,chcfg,chdecide'&&Q[3].ok===true,'ordem challenge,chcfg,chdecide');
 assert(s.CHX.data.c1.cfgs['p1-cfg'],'cfg local');
 s.chxProp(cm,{ch:'p1-cfg',act:'accept'},true);assert(Q.length===4,'não aceita duas vezes');
 // recusar e retirar
 s.chxPropose(cm,{...chp,id:'p2-cfg'},cf);s.chxProp(cm,{ch:'p2-cfg',act:'reject'},true);assert(Q[Q.length-1].t==='chdecide'&&Q[Q.length-1].ok===false,'recusa');
 s.chxPropose(cm,{...chp,id:'p3-cfg'},cf);s.chxProp(cm,{ch:'p3-cfg',act:'cancel'},false);assert(Q[Q.length-1].t==='chpropdel','retirar');
 // início no passado vira hoje
 s.chxPropose(cm,{...chp,id:'p4-cfg',start:'2026-11-01'},cf);s.chxProp(cm,{ch:'p4-cfg',act:'accept'},true);
 assert(cm.challenges.find(x=>x.id==='p4-cfg').start==='2026-11-30','início antigo vira hoje');
 // regra inválida não publica
 s.chxPropose(cm,{...chp,id:'p5-cfg'},{v:1,m:'carga.max',modo:'max'});const nn=cm.challenges.length;s.chxProp(cm,{ch:'p5-cfg',act:'accept'},true);assert(cm.challenges.length===nn,'regra inválida não publica');
 // aviso ao administrador
 const PR=[{ch:'p1-cfg',by:'U2',data:{name:'Corrida da turma'},cfg:{},status:'pendente',ts:5},{ch:'p0-cfg',by:'U1',data:{name:'minha'},status:'pendente'},{ch:'p9-cfg',by:'U2',data:{name:'velha'},status:'aceito'}];
 s=mk({props:PR});await s.chxPropPoll(true);assert(LN.length===0,'membro comum não recebe aviso');
 s=mk({props:PR,comm:[{id:'c1',name:'Time',members:[{uid:'U1',role:'admin'},{uid:'U2',name:'Bia'}],challenges:[]}]});await s.chxPropPoll(true);
 assert(LN.length===1&&LN[0].id==='chprop|c1|p1-cfg'&&LN[0].kind==='proposta'&&LN[0].actor==='Bia'&&LN[0].text==='Corrida da turma','admin recebe só a proposta pendente dos outros');
 s=mk({rpcErr:{code:'PGRST202',message:'Could not find the function'},comm:[{id:'c1',name:'T',members:[{uid:'U1',role:'admin'}],challenges:[]}]});await s.chxPropPoll(true);assert(s.CHX.propsOff===true&&LN.length===0,'sem SQL 46: sem aviso e sem erro');
 console.log('shell: tudo OK');process.exit(0);
})().catch(e=>{console.error('FALHA',e.message);process.exit(1)});
