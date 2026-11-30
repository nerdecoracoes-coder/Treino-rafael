/* ---- Desafios livres: o app confere os dados da própria pessoa; ela confirma o registro ---- */
const CHX={off:false,propsOff:false,data:{},props:{}};
const chxOutK=()=>"evolute.u."+uid+".chx_out";
const chxOutR=()=>{try{const a=JSON.parse(localStorage.getItem(chxOutK())||"[]");return Array.isArray(a)?a:[]}catch(e){return[]}};
const chxOutW=a=>{try{localStorage.setItem(chxOutK(),JSON.stringify(a.slice(-300)))}catch(e){}};
function chxD(){
  const runs=[].concat(chUJ("runs",[]),chUJ("imp",[])).filter(r=>r&&r.km>0&&r.sec>0);
  return{hist:evHistRead(),extra:chUJ("saude_extra",[]),runs,saude:chUJ("saude",[]),goals:Object.assign({water:2000,walk:30},chUJ("saude_goals",{})),plano:chUJ("plano",{})}}
function chxDays(ch,today){const a=[],p=ch.start.split("-").map(Number),d=new Date(p[0],p[1]-1,p[2],12),last=ch.end<today?ch.end:today;let n=0;
  while(ymdL(d)<=last&&n<400){a.push(ymdL(d));d.setDate(d.getDate()+1);n++}return a.slice(-120)}
function chxView(c){
  const o={off:!!CHX.off,cfgs:{},scores:[],mine:{},props:[],canPropose:!CHX.propsOff,loaded:false},D=CHX.data[c.id];if(!D)return o;o.loaded=true;o.props=(CHX.props[c.id]||[]).slice(0,60);
  o.cfgs=D.cfgs||{};o.scores=D.scores||[];if(!Object.keys(o.cfgs).length)return o;
  const today=ymdL(),dd=chxD(),out=chxOutR(),me=PID();
  for(const ch of c.challenges){const cfg=o.cfgs[ch.id];if(!cfg||ch.start>today)continue;
    const reg={};o.scores.forEach(r=>{if(r.ch===ch.id&&r.u===me)reg[r.day]=r.v});
    const days=[];
    for(const day of chxDays(ch,today)){let e;try{e=ChEngine.elegivel(cfg,day,dd,{start:ch.start})}catch(x){e={ok:false,v:null,why:""}}
      if(day===today||e.ok||reg[day]!=null)days.push({day,ok:!!e.ok,v:e.v,why:e.why||"",reg:reg[day]!=null,rv:reg[day]!=null?reg[day]:null})}
    o.mine[ch.id]={out:out.includes(c.id+"|"+ch.id),days}}
  return o}
async function chxLoad(){
  try{const c=communities.find(x=>x.id===cmOpen);if(!c||!isMem(c)||!CM_CLOUD())return;
    const r=await cmRpc("ev_cm_ch_data",{p_id:c.id});
    if(r&&typeof r==="object"){CHX.off=false;CHX.data[c.id]={cfgs:r.cfgs||{},scores:Array.isArray(r.scores)?r.scores:[]};
      try{const pr=await cmRpc("ev_cm_ch_props",{p_id:c.id});CHX.propsOff=false;CHX.props[c.id]=Array.isArray(pr)?pr:[]}catch(e2){if(/PGRST202|Could not find the function|schema cache/i.test(String(e2&&(e2.code||e2.message)||"")))CHX.propsOff=true}
      pushCm()}
  }catch(e){const m=String(e&&(e.code||e.message)||"");if(/PGRST202|Could not find the function|schema cache/i.test(m)){CHX.off=true;pushCm()}}}
function chxLocal(c,fn){const D=CHX.data[c.id]=CHX.data[c.id]||{cfgs:{},scores:[]};fn(D);saveCom()}
function chxDo(c,d){
  const ch=c.challenges.find(x=>x.id===String(d.ch)),D=CHX.data[c.id],cfg=D&&D.cfgs[String(d.ch)],day=String(d.day||""),today=ymdL(),no=m=>({ok:false,msg:m});
  if(!ch||!cfg)return no("Este desafio ainda não está pronto. Atualize a página.");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<ch.start||day>ch.end||day>today)return no("Esse dia está fora do desafio.");
  if(chxOutR().includes(c.id+"|"+ch.id))return no("Você saiu deste desafio. Volte a participar para registrar.");
  const e=ChEngine.elegivel(cfg,day,chxD(),{start:ch.start});
  if(!e.ok)return no(e.why||"O app não encontrou esse resultado nos seus dados.");
  const me=PID();
  chxLocal(c,D=>{D.scores=D.scores.filter(r=>!(r.ch===ch.id&&r.u===me&&r.day===day));D.scores.push({ch:ch.id,u:me,day,v:e.v,ts:Date.now()})});
  qAdd({t:"chscore",id:c.id,ch:ch.id,day,v:e.v});
  return{ok:true,name:ch.name}}
function chxRegister(c,d){const r=chxDo(c,d);try{post(frames.cpage,r.ok?{type:"cm-toast",msg:"Resultado registrado na comunidade."}:{type:"cm-error",msg:r.msg})}catch(e){}}
function chxPropose(c,ch,cfg){
  const data={name:ch.name,desc:ch.desc,days:ch.days,start:ch.start};
  (CHX.props[c.id]=CHX.props[c.id]||[]).unshift({ch:ch.id,by:PID(),data,cfg,status:"pendente",ts:Date.now()});
  qAdd({t:"chprop",id:c.id,ch:ch.id,data,cfg});chxLocal(c,()=>{});
  try{post(frames.cpage,{type:"cm-toast",msg:"Proposta enviada. O administrador vai avaliar."})}catch(e){}}
function chxProp(c,d,adm){
  const L=CHX.props[c.id]||[],p=L.find(x=>x.ch===String(d.ch)),err=m=>{try{post(frames.cpage,{type:"cm-error",msg:m})}catch(e){}};
  if(!p)return err("Proposta não encontrada. Atualize a página.");
  if(d.act==="cancel"){if(p.by!==PID()||p.status!=="pendente")return;CHX.props[c.id]=L.filter(x=>x!==p);qAdd({t:"chpropdel",id:c.id,ch:p.ch});chxLocal(c,()=>{});return}
  if(!adm)return err("Apenas o administrador decide as propostas.");
  if(p.status!=="pendente")return;
  if(d.act==="reject"){p.status="recusado";qAdd({t:"chdecide",id:c.id,ch:p.ch,ok:false});chxLocal(c,()=>{});return}
  const today=ymdL(),st=p.data.start&&p.data.start>today?p.data.start:today,q=st.split("-").map(Number),en=new Date(q[0],q[1]-1,q[2],12);en.setDate(en.getDate()+Math.max(1,Math.round(+p.data.days||7))-1);
  const cfg=ChEngine.limpar(p.cfg);if(ChEngine.validar(cfg).length)return err("Esta proposta tem uma regra inválida. Recuse e peça para propor de novo.");
  const ch={id:p.ch,name:String(p.data.name||"").slice(0,50),desc:String(p.data.desc||"").slice(0,160),metric:"checkins",days:Math.round(+p.data.days),target:Math.round(+p.data.days),start:st,end:ymdL(en),createdAt:Date.now()};
  if(!c.challenges.some(x=>x.id===ch.id))c.challenges.push(ch);
  p.status="aceito";c._dirty=true;chxLocal(c,D=>{D.cfgs[ch.id]=cfg});
  qAdd({t:"challenge",id:c.id,ch});qAdd({t:"chcfg",id:c.id,ch:ch.id,cfg});qAdd({t:"chdecide",id:c.id,ch:ch.id,ok:true});
  try{post(frames.cpage,{type:"cm-toast",msg:"Desafio publicado para todos."})}catch(e){}}
function chxLeave(c,d){
  const key=c.id+"|"+String(d.ch),a=chxOutR().filter(x=>x!==key),me=PID();
  if(d.join){chxOutW(a);saveCom();return}
  a.push(key);chxOutW(a);
  chxLocal(c,D=>{D.scores=D.scores.filter(r=>!(r.ch===String(d.ch)&&r.u===me))});
  qAdd({t:"chdel",id:c.id,ch:String(d.ch)})}

/* ---- Parabéns por meta batida (uma vez por evento) + botão para registrar na comunidade, se houver desafio combinando ---- */
const CEL_K=()=>"evolute.u."+uid+".chx_cel";
const CEL_DEF={
  agua:{m:"agua.meta",t:"Meta de água batida",ms:["agua.meta","agua.ml"],ic:"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"},
  caminhada:{m:"caminhada.min",t:"Meta de caminhada batida",ms:["caminhada.min","extra.min"],ic:"M5 13l4 4L19 7"},
  treino:{m:"treino.sessoes",t:"Treino concluído",ms:["treino.sessoes","treino.volume","treino.series","treino.reps","treino.duracao","carga.max","carga.geral"],ic:"M5 13l4 4L19 7"},
  cardio:{m:"cardio.min",t:"Cardio registrado",ms:["cardio.min","extra.min"],ic:"M5 13l4 4L19 7"},
  corrida:{m:"corrida.km",t:"Corrida registrada",ms:["corrida.km","corrida.min","corrida.n","corrida.pace"],ic:"M5 13l4 4L19 7"},
  nutri:{m:"nutri.meta",t:"Meta de nutrição cumprida",ms:["nutri.meta"],ic:"M5 13l4 4L19 7"}};
function celRead(){try{const o=JSON.parse(localStorage.getItem(CEL_K())||"null");return o&&typeof o==="object"&&o.seen?o:null}catch(e){return null}}
function celWrite(o){try{const k=Object.keys(o.seen);if(k.length>200)k.sort().slice(0,k.length-200).forEach(x=>delete o.seen[x]);localStorage.setItem(CEL_K(),JSON.stringify(o))}catch(e){}}
function celFound(){
  const today=ymdL(),y=new Date();y.setDate(y.getDate()-1);const yest=ymdL(y),dd=chxD(),out=[];
  const chk=(kind,day,extra)=>{const def=CEL_DEF[kind];let g=null;
    try{if(kind==="caminhada"){const goal=+(dd.goals||{}).walk||30,w=(dd.saude||[]).find(x=>x&&x.id==="wk-"+day),mn=w?+w.min||0:0;g=mn>=goal?{v:mn}:null}
      else{const e=ChEngine.elegivel({v:1,m:def.m,modo:"soma",vence:{t:"maior"}},day,dd,{start:day});g=e.ok?e:null}}catch(x){}
    if(g)out.push({id:kind+"|"+day,kind,day,def,v:g.v})};
  ["agua","caminhada","treino","cardio","corrida"].forEach(k=>chk(k,today));chk("nutri",yest);
  return out}
function celMsg(e){const v=e.v;
  if(e.kind==="agua")return"Você chegou à meta de água de hoje.";
  if(e.kind==="caminhada")return"Você cumpriu a meta de caminhada: "+Math.round(v)+" min.";
  if(e.kind==="treino")return"Mais um treino feito. Constância é o que dá resultado.";
  if(e.kind==="cardio")return"Cardio de hoje registrado: "+Math.round(v)+" min.";
  if(e.kind==="corrida")return"Corrida de hoje registrada: "+String(Math.round(v*10)/10).replace(".",",")+" km.";
  return"Você fechou o dia de ontem dentro da meta."}
const celCache={t:0,ids:{}};
async function celChallenges(e){
  const res=[],now=Date.now();
  for(const c of communities){if(!c||!isMem(c)||c._pending||!(c.challenges||[]).length)continue;
    const cand=c.challenges.filter(ch=>ch.start<=e.day&&e.day<=ch.end);if(!cand.length)continue;
    if(!CHX.data[c.id]||now-(celCache.ids[c.id]||0)>5*60*1000){try{const r=await cmRpc("ev_cm_ch_data",{p_id:c.id});if(r&&typeof r==="object"){CHX.off=false;CHX.data[c.id]={cfgs:r.cfgs||{},scores:Array.isArray(r.scores)?r.scores:[]};celCache.ids[c.id]=now}}catch(x){const m=String(x&&(x.code||x.message)||"");if(/PGRST202|Could not find the function|schema cache/i.test(m))CHX.off=true;continue}}
    const D=CHX.data[c.id];if(!D)continue;const out=chxOutR(),me=PID();
    for(const ch of cand){const cfg=D.cfgs[ch.id];if(!cfg||!e.def.ms.includes(cfg.m)||out.includes(c.id+"|"+ch.id))continue;
      let el;try{el=ChEngine.elegivel(cfg,e.day,chxD(),{start:ch.start})}catch(x){continue}
      if(!el.ok)continue;const r=D.scores.find(s=>s.ch===ch.id&&s.u===me&&s.day===e.day);if(r&&r.v===el.v)continue;
      res.push({c,ch})}}
  return res.slice(0,2)}
let celQ=[],celBusy=false,celT=0;
function celStyle(){if(document.getElementById("evcel-css"))return;const s=document.createElement("style");s.id="evcel-css";
  s.textContent="#evcel{position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0px));z-index:60;max-width:460px;margin:0 auto;padding:14px 14px 12px;border-radius:20px;background:rgba(18,22,27,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);color:#f5f6f7;box-shadow:0 14px 40px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.08);transform:translateY(24px);opacity:0;transition:transform .32s cubic-bezier(.2,.9,.25,1),opacity .2s ease-out;font:inherit}#evcel.on{transform:none;opacity:1}#evcel .h{display:flex;align-items:center;gap:12px}#evcel .ic{flex:none;width:38px;height:38px;border-radius:50%;background:rgba(255,104,28,.18);display:grid;place-items:center}#evcel .ic svg{width:20px;height:20px;fill:none;stroke:#ff8a4d;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#evcel b{display:block;font-size:15px}#evcel p{margin:2px 0 0;font-size:13px;line-height:1.35;color:#c3ccd5}#evcel .x{margin-left:auto;flex:none;width:44px;height:44px;margin:-8px -8px -8px auto;border:0;background:none;color:#98a4b0;font-size:22px;line-height:1}#evcel .a{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#evcel .a button{min-height:44px;border:0;border-radius:22px;padding:0 16px;font:inherit;font-size:14px;font-weight:700;background:rgba(255,104,28,.16);color:#ff9a5c;transition:transform .1s ease-out}#evcel .a button:active,#evcel .x:active{transform:scale(.96)}#evcel .a button[disabled]{opacity:.6}@media(prefers-reduced-motion:reduce){#evcel{transition:opacity .15s;transform:none}}@media(prefers-reduced-transparency:reduce){#evcel{background:#12161b;backdrop-filter:none;-webkit-backdrop-filter:none}}";
  document.head.appendChild(s)}
function celClose(){clearTimeout(celT);const el=document.getElementById("evcel");if(!el){celBusy=false;return}el.classList.remove("on");setTimeout(()=>{el.remove();celBusy=false;celNext()},260)}
function celShow(e,opts){
  celStyle();celBusy=true;const old=document.getElementById("evcel");if(old)old.remove();
  const el=document.createElement("div");el.id="evcel";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  const nm=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  el.innerHTML='<div class="h"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+e.def.ic+'"/></svg></span><div><b>Parabéns! '+nm(e.def.t)+'</b><p>'+nm(celMsg(e))+'</p></div><button type="button" class="x" aria-label="Fechar">×</button></div>'+
    (opts.length?'<div class="a">'+opts.map((o,i)=>'<button type="button" data-i="'+i+'">Registrar em '+nm(o.c.name)+'</button>').join("")+'</div>':"");
  el.addEventListener("click",ev=>{if(ev.target.closest(".x")){celClose();return}
    const b=ev.target.closest("[data-i]");if(!b||b.disabled)return;const o=opts[+b.dataset.i];b.disabled=true;
    const r=chxDo(o.c,{ch:o.ch.id,day:e.day});b.textContent=r.ok?"Registrado em "+o.c.name+" ✓":r.msg;clearTimeout(celT);celT=setTimeout(celClose,r.ok?2600:5000)});
  document.body.appendChild(el);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add("on")));
  clearTimeout(celT);celT=setTimeout(celClose,opts.length?20000:9000)}
async function celNext(){
  if(celBusy||!celQ.length||document.hidden)return;const e=celQ.shift();celBusy=true;
  let opts=[];try{opts=await celChallenges(e)}catch(x){}celShow(e,opts)}
function celCheck(){
  try{if(!uid||document.hidden)return;const st=celRead(),f=celFound();
    if(!st){const o={seen:{}};f.forEach(e=>{o.seen[e.id]=1});celWrite(o);return}      /* primeira vez: só memoriza o que já estava batido */
    const fresh=f.filter(e=>!st.seen[e.id]);if(!fresh.length)return;
    fresh.forEach(e=>{st.seen[e.id]=1});celWrite(st);celQ.push(...fresh);celNext()
  }catch(e){console.warn("Parabéns: verificação falhou",e)}}
function celSoon(){clearTimeout(celSoon.t);celSoon.t=setTimeout(celCheck,1500)}
window.addEventListener("storage",e=>{if(e.key&&/\.(saude|saude_goals|saude_extra|plano|workoutHistory|runs|imp)$/.test(e.key))celSoon()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)celSoon()});
setTimeout(celCheck,6000);setInterval(celCheck,30000);window.evCel=celSoon;

/* ---- Aviso ao administrador: proposta de desafio nova entra no sino de notificações (sem mexer no servidor) ---- */
let chxPollT=0;
async function chxPropPoll(force){
  try{if(!uid||CHX.propsOff||!CM_CLOUD()||!cmNotifOn())return;const now=Date.now();if(!force&&now-chxPollT<120000)return;chxPollT=now;
    for(const c of communities){if(!c||!isMem(c)||c._pending)continue;const mm=(c.members||[]).find(m=>m.uid===PID());if(!mm||mm.role!=="admin")continue;
      let L;try{L=await cmRpc("ev_cm_ch_props",{p_id:c.id})}catch(e){if(/PGRST202|Could not find the function|schema cache/i.test(String(e&&(e.code||e.message)||"")))CHX.propsOff=true;continue}
      if(!Array.isArray(L))continue;CHX.propsOff=false;CHX.props[c.id]=L;
      L.filter(p=>p&&p.status==="pendente"&&p.by!==PID()).forEach(p=>{
        const who=(c.members||[]).find(m=>m.uid===p.by),id="chprop|"+c.id+"|"+p.ch,had=cmNotifs.some(x=>x.id===id||(x.kind==="proposta"&&x.community===c.id&&x.post===p.ch))||cmSeenRead().includes(id);
        if(had)return;
        cmLocalNotif({id,kind:"proposta",community:c.id,communityName:c.name,actor:(who&&who.name)||"Alguém",actorPk:p.by,post:p.ch,text:String((p.data&&p.data.name)||"").slice(0,60),ts:p.ts||Date.now()});
        {try{if(document.hidden)evSysNotify("Proposta de desafio",((who&&who.name)||"Alguém")+" · "+c.name,id)}catch(e){}}})}
  }catch(e){console.warn("Propostas: verificação falhou",e)}}
