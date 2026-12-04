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
 // 2) dev: publica os que já existiam e os novos, uma vez só
 r=run(true,[]);const dat=n=>({n,c:[0],c2:[],e:'x',t:'Composto',l:1,d:'',mp:'',ms:''});
 r.t.setLib([{key:'c:1700000001',base:null,data:dat('Antigo 1'),del:false,ts:1000},{key:'c:1700000002',base:null,data:dat('Antigo 2'),del:false,ts:2000},{key:'c:1700000003',base:null,data:{},del:true,ts:3000},{key:'g:5',base:5,data:dat('Edição de catálogo'),del:false,ts:4000}]);
 await r.t.exGlobSync();
 let pubs=r.calls.filter(c=>c[0]==='ev_ex_global_publish');
 T('dev: os 2 antigos são publicados',pubs.length===2&&pubs.map(c=>c[1].p_key).join()==='c:1700000001,c:1700000002');
 T('dev: edição de catálogo (g:) e excluído nunca publicado não vão',!pubs.some(c=>c[1].p_key==='g:5'||c[1].p_key==='c:1700000003'));
 await r.t.exGlobSync();
 T('dev: não republica igual',r.calls.filter(c=>c[0]==='ev_ex_global_publish').length===2);
 r.t.setLib(r.t.exLib().concat([{key:'c:1900000002',base:null,data:dat('Novo do dev'),del:false,ts:9000}]));
 await r.t.exGlobSync();
 T('dev: novo é publicado',r.calls.filter(c=>c[0]==='ev_ex_global_publish').length===3);
 r.t.setLib(r.t.exLib().map(x=>x.key==='c:1900000002'?{...x,del:true,data:{},ts:9500}:x));
 await r.t.exGlobSync();
 const p2=r.calls.filter(c=>c[0]==='ev_ex_global_publish');
 T('dev: exclusão é publicada',p2.length===4&&p2[3][1].p_deleted===true);
 // 3) SQL ausente: nada quebra
 r=run(false,null);r.sb.evRpc=async()=>{throw new Error('PGRST202')};await r.t.exGlobSync();T('sem SQL não quebra',true);
 // 4) incremental: since enviado
 r=run(false,[mk('c:1700000001','A',1000),mk('c:1700000002','B',3000)]);await r.t.exGlobSync();
 T('guarda maior ts',+r.ls['u.exglobts']===3000);
 await r.t.exGlobSync();T('2ª chamada usa p_since=3000',r.calls.filter(c=>c[0]==='ev_ex_global_list')[1][1].p_since===3000);
 console.log(ok+' ok, '+bad+' falhas');process.exit(bad?1:0)})();
