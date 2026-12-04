const fs=require('fs'),vm=require('vm');
const s=fs.readFileSync('/home/claude/treino-rafael/index.html','utf8');
const a=s.indexOf('const EXT=["Composto"'),b=s.indexOf('let exBusy=false;');
const code=s.slice(a,b);
function run(isDev,serverRows,ls0){
  const ls=Object.assign({},ls0||{}),calls=[],pushed=[];
  const sb={console,Date,Math,JSON,Array,Set,Number,String,Object,Promise,
    localStorage:{getItem:k=>k in ls?ls[k]:null,setItem:(k,v)=>{ls[k]=String(v)}},
    K:n=>'u.'+n,str:(v,n)=>String(v==null?'':v).slice(0,n),exLib:[],
    frames:{},ready:new Set(),post:()=>{},
    evRpc:async(n,a)=>{calls.push([n,a]);if(n==='ev_ex_global_is_dev')return isDev;if(n==='ev_ex_global_list')return serverRows;if(n==='ev_ex_global_publish')return{ok:true};throw new Error('x')}};
  vm.createContext(sb);
  vm.runInContext(code.replace(/^let exLib.*$/m,'')+';this.__t={get exGlob(){return exGlob},exPush,exGlobSync,exLib:()=>exLib,setLib:v=>{exLib=v}}',sb);
  return {sb,ls,calls,pushed,t:sb.__t};
}
const mk=(key,n,ts)=>({key,data:{n,c:[1],c2:[],e:'Peito',t:'Composto',l:1,d:'',mp:'',ms:''},deleted:false,ts});
(async()=>{let ok=0,bad=0;const T=(n,c)=>{console.log((c?'ok  ':'FALHA ')+n);c?ok++:bad++};
 // 1) conta comum: recebe exercício do dev, não publica nada
 let r=run(false,[mk('c:1700000001','Crucifixo novo',1000)]);r.t.setLib([{key:'c:1800000009',base:null,data:{n:'Meu',c:[0],c2:[],e:'x',t:'Composto',l:1,d:'',mp:'',ms:''},del:false,ts:5000}]);
 await r.t.exGlobSync();
 T('comum recebe 1 global',r.t.exGlob.length===1);
 T('comum NÃO publica',!r.calls.some(c=>c[0]==='ev_ex_global_publish'));
 let posted;const items=[];vm.runInContext('0',r.sb);
 // exPush: usa post/frames/ficha globais: simular
 r.sb.post=(f,m)=>{posted=m};r.sb.frames.ficha='F';r.sb.frames.biblioteca='B';r.t.exPush('B');
 T('biblioteca recebe pessoal + global (2)',posted.items.length===2&&posted.items.some(x=>x.glob===true&&x.key==='c:1700000001'));
 T('global não entra na lista pessoal',r.t.exLib().length===1);
 // 2) dev: publica só novos (ts>=since); antigos não
 r=run(true,[]);r.t.setLib([{key:'c:1700000001',base:null,data:{n:'Antigo',c:[0],c2:[],e:'x',t:'Composto',l:1,d:'',mp:'',ms:''},del:false,ts:1000}]);
 await r.t.exGlobSync();
 T('dev: antigo não é publicado',!r.calls.some(c=>c[0]==='ev_ex_global_publish'));
 const since=+r.ls['u.exglobsince'];T('dev: marco "desde" gravado',since>0);
 r.t.setLib(r.t.exLib().concat([{key:'c:1900000002',base:null,data:{n:'Novo do dev',c:[0],c2:[],e:'x',t:'Composto',l:1,d:'',mp:'',ms:''},del:false,ts:since+10}]));
 await r.t.exGlobSync();
 const pubs=r.calls.filter(c=>c[0]==='ev_ex_global_publish');
 T('dev: novo é publicado 1x',pubs.length===1&&pubs[0][1].p_key==='c:1900000002'&&pubs[0][1].p_deleted===false);
 await r.t.exGlobSync();
 T('dev: não republica igual',r.calls.filter(c=>c[0]==='ev_ex_global_publish').length===1);
 r.t.setLib(r.t.exLib().map(x=>x.key==='c:1900000002'?{...x,del:true,data:{},ts:since+20}:x));
 await r.t.exGlobSync();
 const p2=r.calls.filter(c=>c[0]==='ev_ex_global_publish');
 T('dev: exclusão é publicada',p2.length===2&&p2[1][1].p_deleted===true);
 // 3) SQL ausente: nada quebra
 r=run(false,null);r.sb.evRpc=async()=>{throw new Error('PGRST202')};await r.t.exGlobSync();T('sem SQL não quebra',true);
 // 4) incremental: since enviado
 r=run(false,[mk('c:1700000001','A',1000),mk('c:1700000002','B',3000)]);await r.t.exGlobSync();
 T('guarda maior ts',+r.ls['u.exglobts']===3000);
 await r.t.exGlobSync();T('2ª chamada usa p_since=3000',r.calls.filter(c=>c[0]==='ev_ex_global_list')[1][1].p_since===3000);
 console.log(ok+' ok, '+bad+' falhas');process.exit(bad?1:0)})();
