const fs=require('fs'),assert=require('assert');
const ChEngine=require('../ch_engine.js');
const src=fs.readFileSync(__dirname+'/ch_shell.js','utf8');
const today='2026-11-30';let LS={},Q=[],POST=[],RPC=[];
const mk=(over)=>{
  LS={};Q=[];POST=[];RPC=[];
  const env=Object.assign({uid:'U1',ChEngine,ymdL:d=>d?(d instanceof Date?d.toISOString().slice(0,10):d):today,PID:()=>'U1',
    chUJ:(n,d)=>{const v=LS['evolute.u.U1.'+n];return v==null?d:JSON.parse(v)},evHistRead:()=>[],
    communities:[{id:'c1',members:[{uid:'U1'}],challenges:[{id:'h1-cfg',start:'2026-11-28',end:'2026-12-05'}]}],cmOpen:'c1',isMem:()=>true,CM_CLOUD:()=>({}),
    cmRpc:async(n,a)=>{RPC.push([n,a]);if(over&&over.rpcErr)throw over.rpcErr;return over&&over.data||{cfgs:{},scores:[]}},
    window:{addEventListener(){}},document:{addEventListener(){},hidden:true},qAdd:o=>Q.push(o),post:(f,m)=>POST.push(m),frames:{cpage:{}},saveCom(){},pushCm(){}},{});
  const localStorage={getItem:k=>LS[k]==null?null:LS[k],setItem:(k,v)=>{LS[k]=String(v)}};
  const f=new Function(...Object.keys(env),'localStorage',src+';return{CHX,chxView,chxLoad,chxRegister,chxLeave,chxOutR}');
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
 console.log('shell: tudo OK');
})().catch(e=>{console.error('FALHA',e.message);process.exit(1)});
