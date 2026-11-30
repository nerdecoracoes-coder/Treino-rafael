function chxInfo(ch){var x=S.chx;if(!x||!x.cfgs)return null;var cfg=x.cfgs[ch.id];if(!cfg||ChEngine.validar(cfg).length)return null;var sc=(x.scores||[]).filter(function(r){return r.ch===ch.id}),rk=ChEngine.ranking(cfg,ch,sc,S.members);return{cfg:cfg,rank:rk,sit:ChEngine.situacao(cfg,ch,S.today,rk)}}
function chxRank(ch){var q=chxInfo(ch);if(!q)return S.members.map(function(m){return{uid:m.uid,n:0,last:0}});return q.rank.map(function(x){return{uid:x.uid,n:x.n,last:x.last,reached:x.reached,txt:x.n?ChEngine.formatar(q.cfg,x.score):""}})}
function chVal(cfg,v){var m=ChEngine.METRICAS[cfg.m]||{};if(m.pace||m.indice)return ChEngine.formatar(cfg,v);return v.toLocaleString("pt-BR",{maximumFractionDigits:m.dec||0})+" "+(m.u||"")}
var CHOPEN=null;
function chxRefresh(){if(!CHOPEN)return;var bg=$("sheetBg");if(!bg||!bg.classList.contains("on")){CHOPEN=null;return}var c=S.challenges.filter(function(x){return x.id===CHOPEN})[0];if(!c)return;var b=$("shB"),y=b?b.scrollTop:0;openChCfg(c);if(b)b.scrollTop=y}
function chRegHTML(c){var m=S.chx&&S.chx.mine&&S.chx.mine[c.id];if(!m)return"";var cfg=S.chx.cfgs&&S.chx.cfgs[c.id];if(!cfg)return"";
 if(m.out)return'<div class="regbox"><h3>Seu registro</h3><p class="hint">Você saiu deste desafio e seus resultados foram retirados do ranking.</p><button type="button" class="btn soft small" data-chjoin="'+esc(c.id)+'">Voltar a participar</button></div>';
 if(c.start>S.today)return'<div class="regbox"><h3>Seu registro</h3><p class="hint">O desafio ainda não começou.</p></div>';
 if(chFinal(c))return"";
 var fmt=function(v){return cfg&&v!=null?" · "+esc(chVal(cfg,v)):""},td=m.days.filter(function(x){return x.day===S.today})[0],h='<div class="regbox"><h3>Seu registro</h3>';
 if(td){var feito=td.reg&&(td.rv==null||td.rv===td.v);
  if(td.ok&&!feito)h+='<button type="button" class="btn primary" data-chreg="'+esc(c.id)+'" data-day="'+td.day+'">'+(td.reg?"Atualizar registro de hoje":"Registrar hoje")+fmt(td.v)+'</button><p class="hint">O app conferiu os seus dados de hoje. Ao registrar, o resultado fica visível para os membros desta comunidade.</p>';
  else if(td.ok&&feito)h+='<button type="button" class="btn" disabled>Registrado hoje ✓'+fmt(td.v)+'</button>';
  else h+='<button type="button" class="btn" disabled>Registrar hoje</button><p class="hint">'+esc(td.why||"Ainda não há dados de hoje para este desafio.")+'</p>'}
 var ant=m.days.filter(function(x){return x.day!==S.today&&x.ok&&(!x.reg||(x.rv!=null&&x.rv!==x.v))}).slice(-6);
 if(ant.length)h+='<span class="lbl2">Dias anteriores</span><div class="chips">'+ant.map(function(x){var p=x.day.split("-");return'<button type="button" class="chip" data-chreg="'+esc(c.id)+'" data-day="'+x.day+'">'+p[2]+"/"+p[1]+fmt(x.v)+'</button>'}).join("")+'</div>';
 if(cfg)h+='<button type="button" class="lnk" data-chleave="'+esc(c.id)+'">Não quero participar deste desafio</button>';
 return h+'</div>'}
function openChCfg(c){var q=chxInfo(c),v=chView(c),dd=function(s){return pd(s).toLocaleDateString("pt-BR")},
 head='<div class="chd-h"><span class="chk k-cfg">'+CHI.cfg+'</span><div><small>Desafio livre</small><b>'+esc(c.name)+'</b></div></div>'+(c.desc?'<p class="chd-d">'+esc(c.desc)+'</p>':'')+'<div class="chd-m"><span>'+dd(c.start)+" a "+dd(c.end)+'</span></div>';
 if(!q){openSheet("Desafio",head+'<p class="chd-r">Carregando as regras deste desafio. Se demorar, abra a comunidade de novo com internet.</p>');CHOPEN=c.id;return}
 head+='<p class="chd-r">'+esc(ChEngine.descrever(q.cfg,c))+'</p>';
 var l=chxRank(c),top=l.filter(function(x){return x.n>0}),fin=q.sit.encerrado,pos=l.findIndex(function(x){return x.uid===S.me.uid})+1,mine=l[pos-1]||{n:0},prim=q.cfg.vence&&q.cfg.vence.t==="primeiro";
 var champ=fin&&q.sit.campeao?'<div class="chd-w">'+TROPHY+'<div><small>'+(q.sit.decidido?"Campeão (chegou primeiro)":"Campeão")+'</small><b>'+esc(nm(q.sit.campeao))+'</b></div><span>'+esc(top[0]?top[0].txt:"")+'</span></div>':"";
 var rows=top.length?'<div class="rows">'+l.map(function(x,i){return'<div class="rw'+(x.uid===S.me.uid?" me":"")+'"><span class="n">'+(x.n?(i<3?chMedal(i):i+1):"–")+'</span>'+av(x.uid)+'<span class="nm">'+esc(nm(x.uid))+'</span><span class="ct">'+(x.n?esc(x.txt)+(prim&&x.reached?" ✓":""):"–")+'</span></div>'}).join("")+'</div>':'<div class="noms">'+(v.st==="nao"?"O desafio ainda não começou.":"Ninguém registrou ainda.")+'</div>';
 var me='<div class="mepos">'+av(S.me.uid)+'<div><small>Sua posição</small><b>'+(mine.n?pos+"º":"–")+'</b></div><span class="r">'+(mine.n?esc(mine.txt):"sem registro")+'</span></div>';
 openSheet("Desafio",head+champ+chRegHTML(c)+'<h3 style="margin:18px 0 8px">Classificação</h3>'+rows+me);CHOPEN=c.id}

function chPropsHTML(){var x=S.chx;if(!x||!x.props||!x.props.length)return"";var dd=function(s){return pd(s).toLocaleDateString("pt-BR")};
 var rg=function(p){var st=p.data.start&&p.data.start>S.today?p.data.start:S.today,e=pd(st);e.setDate(e.getDate()+Math.max(1,+p.data.days||7)-1);var cfg=ChEngine.limpar(p.cfg||{});return ChEngine.validar(cfg).length?"Regra inválida.":ChEngine.descrever(cfg,{start:st,end:ymd(e)})};
 if(S.isAdmin){var L=x.props.filter(function(p){return p.status==="pendente"});if(!L.length)return"";
  return'<h3 style="margin-top:4px">Propostas para aprovar ('+L.length+')</h3>'+L.map(function(p){return'<div class="prop"><b>'+esc(p.data.name||"Desafio")+'</b><small>Proposto por '+esc(nm(p.by))+" · "+(+p.data.days||0)+' dias</small>'+(p.data.desc?'<p>'+esc(p.data.desc)+'</p>':"")+'<p class="rg">'+esc(rg(p))+'</p><div class="pa"><button type="button" class="btn primary small" data-chpr="accept" data-ch="'+esc(p.ch)+'">Aceitar e publicar</button><button type="button" class="btn ghost small" data-chpr="reject" data-ch="'+esc(p.ch)+'">Recusar</button></div></div>'}).join("")}
 var M=x.props.filter(function(p){return p.by===S.me.uid});if(!M.length)return"";
 return'<h3 style="margin-top:4px">Suas propostas</h3>'+M.map(function(p){var s=p.status==="pendente"?"Aguardando o administrador":p.status==="aceito"?"Aceita e publicada":"Não aceita desta vez";return'<div class="prop"><b>'+esc(p.data.name||"Desafio")+'</b><small>'+s+'</small>'+(p.status==="pendente"?'<div class="pa"><button type="button" class="btn ghost small" data-chpr="cancel" data-ch="'+esc(p.ch)+'">Retirar proposta</button></div>':"")+'</div>'}).join("")}
