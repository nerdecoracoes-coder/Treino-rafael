var CHMODO={soma:"Somar tudo",max:"Maior valor",min:"Menor tempo",dias:"Dias válidos",evol_pct:"Evolução (%)",evol_abs:"Evolução (valor)"};
function chForm(){var w=$("chF");if(!w)return;if(CHF.step==="legacy")return chFormLegacy();if(CHF.step==="form")return chFormNew();return chPick()}
var CHPRE={agua:["#4db8ff","M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z"],nutri:["#5fd38a","M12 8c-2-2.500-7-1.500-7 4 0 5 3 9 7 9s7-4 7-9c0-5.500-5-6.500-7-4zM12 8c0-2.500 1-4 3-5"],
 treinos:["#ffc94d","M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"],volume:["#ff8a4d","M5 20V12M12 20V5M19 20v-5M3 20h18"],carga_geral:["#a3e635","M3 17l6-6 4 4 8-8M15 7h6v6"],
 carga_ex:["#8fa6ff","M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 3v4M12 17v4M3 12h4M17 12h4"],cardio:["#ff5d5d","M12 20s-7.500-4.500-7.500-10.200A4.200 4.200 0 0 1 12 7.600a4.200 4.200 0 0 1 7.500 2.200C19.500 15.500 12 20 12 20z"],
 cardio150:["#ff7ab0","M12 14m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 14V10M9.500 3h5M18.500 6.500l1.500-1.500"],extra:["#2dd4bf","M13 3L5 14h6l-1 7 8-11h-6z"],km:["#4dd0e1","M5 21V4M5 4h12l-2.500 4L17 12H5"],pace:["#7dd3fc","M12 14m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M12 14l3.500-3.500M9.500 3h5"]};
function chPick(){var w=$("chF");if(S.chx&&S.chx.off){CHF.step="legacy";CHF.kind=CHF.kind||"treino";return chFormLegacy()}
 var ic=function(d){return'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'},
 b=function(id,k,n,d){var c=CHPRE[id],ik=c?'<span class="chk">'+ic(c[1])+'</span>':'<span class="chk k-'+k+'">'+CHI[k]+'</span>';return'<button type="button" class="chkc" data-pre="'+id+'"'+(c?' style="--pc:'+c[0]+'"':'')+'>'+ik+'<span class="tx"><b>'+esc(n)+'</b><small>'+esc(d)+'</small></span></button>'};
 w.innerHTML='<button type="button" class="chzero" data-pre="zero"><span class="zi">'+ic("M12 5v14M5 12h14")+'</span><span class="tx"><i>Personalizado</i><b>Criar o seu próprio desafio</b><small>Descreva o que você quer medir (treino, carga, cardio, corrida, água…) e como contar quem vence. Você monta cada regra.</small></span></button>'+
 '<span class="lbl2">Ou escolha uma sugestão pronta</span><div class="chkg chpre">'+ChEngine.PRESETS.map(function(p){return b(p.id,"cfg",p.n,p.d)}).join("")+b("checkin","treino","Check-in de treino","1 ponto por dia treinado.")+'</div><button class="btn ghost" id="chX">Cancelar</button>'}
function chRead(){if(!CHF||!CHF.cfg)return;var g=function(i){var e=$(i);return e?e.value:null},v;if((v=g("chName"))!==null)CHF.name=v;if((v=g("chDesc"))!==null)CHF.desc=v;if(CHF.days==="x"&&(v=g("chDays"))!==null)CHF.cd=v;
 if((v=g("chEx"))!==null)CHF.cfg.ex=v;if((v=g("chKm"))!==null)CHF.cfg.km=v;if((v=g("chLim"))!==null)CHF.cfg.limiar=v;if((v=g("chAlvo"))!==null&&CHF.cfg.vence&&CHF.cfg.vence.t==="primeiro")CHF.cfg.vence.alvo=v}
function chPrevHTML(){var lc=ChEngine.limpar(CHF.cfg),er=ChEngine.validar(lc),days=CHF.days==="x"?(CHF.cd||""):CHF.days,st=pd(chStart()),en=new Date(st);en.setDate(en.getDate()+(+days||1)-1);
 return er.length?'<span style="color:var(--kt-ff8a6aff,#ff8a6a)">Falta: '+esc(er[0])+'.</span>':esc(ChEngine.descrever(lc,+days>0?{start:chStart(),end:ymd(en)}:null))}
document.addEventListener("input",function(e){if(CHF&&CHF.step==="form"&&e.target&&/^ch(Alvo|Km|Lim|Ex|Days)$/.test(e.target.id)){chRead();var p=$("chPv");if(p)p.innerHTML=chPrevHTML()}});
function chFormNew(){var w=$("chF");if(!w)return;chRead();var cfg=CHF.cfg,m=ChEngine.METRICAS[cfg.m]||{},days=CHF.days==="x"?(CHF.cd||""):CHF.days,st=pd(chStart()),en=new Date(st);en.setDate(en.getDate()+(+days||1)-1);
 var chip=function(at,v,on,lab){return'<button type="button" class="chip'+(on?" on":"")+'" data-'+at+'="'+v+'" aria-pressed="'+(on?"true":"false")+'">'+lab+'</button>'},groups={};
 Object.keys(ChEngine.METRICAS).forEach(function(id){var g=ChEngine.METRICAS[id].g;(groups[g]=groups[g]||[]).push(id)});
 var h='<button type="button" class="btn ghost small" id="chBk">‹ Sugestões</button><span class="lbl2">O que medir</span><select class="in" id="chM" aria-label="O que medir">'+Object.keys(groups).map(function(g){return'<optgroup label="'+esc(g)+'">'+groups[g].map(function(id){return'<option value="'+id+'"'+(id===cfg.m?" selected":"")+'>'+esc(ChEngine.METRICAS[id].l)+'</option>'}).join("")+'</optgroup>'}).join("")+'</select>';
 if(m.ex)h+='<span class="lbl2">Exercício'+(m.ex===2?"":" (opcional)")+'</span><input class="in" id="chEx" maxlength="40" placeholder="'+(m.ex===2?"Ex.: supino":"Vazio = todos os exercícios")+'" value="'+esc(cfg.ex||"")+'">';
 if(m.tipo)h+='<span class="lbl2">Tipo de cardio</span><div class="chips">'+Object.keys(ChEngine.TIPOS_CARDIO).map(function(t){return chip("cht",t,(cfg.tipo||"qualquer")===t,esc(ChEngine.TIPOS_CARDIO[t]))}).join("")+'</div>';
 if(m.km)h+='<span class="lbl2">Distância mínima (km)</span><input class="in" id="chKm" type="number" inputmode="decimal" min="0" step="0.5" value="'+esc(cfg.km!=null?cfg.km:"")+'">';
 h+='<span class="lbl2">Como contar</span><div class="chips">'+m.modos.map(function(x){return chip("chmo",x,cfg.modo===x,esc(m.indice?"Maior evolução média":CHMODO[x]||x))}).join("")+'</div>';
 if(!m.meta&&!m.menor)h+='<span class="lbl2">Mínimo por dia para valer (opcional)</span><input class="in" id="chLim" type="number" inputmode="decimal" min="0" placeholder="Ex.: 20" value="'+esc(cfg.limiar!=null?cfg.limiar:"")+'"><p class="hint">Em '+esc(m.u)+'. O botão de registrar só libera se o dia chegar a esse valor.</p>';
 var pr=cfg.vence&&cfg.vence.t==="primeiro";
 h+='<span class="lbl2">Quem vence</span><div class="chips">'+chip("chv","maior",!pr,"Maior resultado no fim")+chip("chv","primeiro",pr,"Primeiro a atingir")+'</div>';
 if(pr)h+='<input class="in" id="chAlvo" type="number" inputmode="decimal" min="0" placeholder="Valor a atingir ('+esc(ChEngine.unidade(cfg)||m.u)+')" value="'+esc(cfg.vence.alvo||"")+'">';
 h+='<span class="lbl2">Nome</span><input class="in" id="chName" maxlength="50" value="'+esc(CHF.name||"")+'"><span class="lbl2">Descrição (opcional)</span><textarea class="in" id="chDesc" rows="2" maxlength="160">'+esc(CHF.desc||"")+'</textarea>'+
 '<span class="lbl2">Duração</span><div class="chips">'+chip("chd","7",CHF.days==="7","1 semana")+chip("chd","14",CHF.days==="14","2 semanas")+chip("chd","30",CHF.days==="30","1 mês")+chip("chd","x",CHF.days==="x","Outra")+'</div>'+
 (CHF.days==="x"?'<input class="in" id="chDays" type="number" inputmode="numeric" min="1" max="365" placeholder="Número de dias" value="'+esc(CHF.cd||"")+'">':'<input type="hidden" id="chDays" value="'+days+'">')+
 '<span class="lbl2">Começa</span><div class="chips">'+chip("chs","0",CHF.start==="0","Hoje")+chip("chs","1",CHF.start==="1","Amanhã")+chip("chs","seg",CHF.start==="seg","Segunda-feira")+'</div>'+
 '<p class="hint">'+(+days>0?st.toLocaleDateString("pt-BR")+" a "+en.toLocaleDateString("pt-BR"):"Informe a duração.")+'</p>';
 h+='<div class="chprev"><small>Como o app vai entender</small><p id="chPv">'+chPrevHTML()+'</p></div>'+
 (S.isAdmin?'':'<p class="hint"><b>Este desafio só é publicado se o administrador aceitar.</b></p>')+'<p class="hint">Todos os membros podem participar. Ninguém é marcado sozinho: cada pessoa registra o próprio resultado, e o botão só libera quando o app confere os dados dela.</p><p class="hint" id="chErr" style="color:var(--kt-ff8a6aff,#ff8a6a);min-height:18px"></p><button class="btn primary" id="chGo2">'+(S.isAdmin?"Criar desafio":"Enviar proposta ao administrador")+'</button><button class="btn ghost" id="chX">Cancelar</button>';
 w.innerHTML=h}
function openChallenge(){CHF={step:"pick",days:"7",start:"0"};openSheet(S.isAdmin?"Novo desafio":"Propor desafio",'<div id="chF"></div>');chForm()}
document.addEventListener("click",function(e){var t=e.target;if(!t||!t.closest)return;var pr=t.closest("[data-chpr]");if(pr){if(!pr.disabled){pr.disabled=true;send({type:"cm-ch-prop",ch:pr.dataset.ch,act:pr.dataset.chpr})}return}var a=t.closest("[data-chreg]");if(a){if(!a.disabled){a.disabled=true;send({type:"cm-ch-register",ch:a.dataset.chreg,day:a.dataset.day})}return}
 a=t.closest("[data-chleave]");if(a){send({type:"cm-ch-leave",ch:a.dataset.chleave,join:false});return}
 a=t.closest("[data-chjoin]");if(a){send({type:"cm-ch-leave",ch:a.dataset.chjoin,join:true});return}
 if(!CHF||!$("chF"))return;
 a=t.closest("[data-pre]");if(a){var id=a.dataset.pre;if(id==="checkin"){CHF.step="legacy";CHF.kind="treino";chForm();return}
  if(id==="zero"){CHF.cfg={m:"treino.sessoes",modo:"soma",vence:{t:"maior"}};CHF.name="";CHF.desc=""}
  else{var p=ChEngine.PRESETS.filter(function(x){return x.id===id})[0];if(!p)return;CHF.cfg=JSON.parse(JSON.stringify(p.cfg));if(!CHF.cfg.vence)CHF.cfg.vence={t:"maior"};CHF.name=p.n;CHF.desc=p.d}
  CHF.step="form";chForm();var ex=$("chEx");if(ex&&!CHF.cfg.ex)ex.focus();return}
 if(t.closest("#chBk")){chRead();CHF.step="pick";chForm();return}
 a=t.closest("[data-cht]");if(a){chRead();CHF.cfg.tipo=a.dataset.cht;chForm();return}
 a=t.closest("[data-chmo]");if(a){chRead();CHF.cfg.modo=a.dataset.chmo;chForm();return}
 a=t.closest("[data-chv]");if(a){chRead();CHF.cfg.vence=a.dataset.chv==="primeiro"?{t:"primeiro",alvo:(CHF.cfg.vence&&CHF.cfg.vence.alvo)||""}:{t:"maior"};chForm();return}
 if(t.closest("#chGo2")){chRead();var cfg=ChEngine.limpar(CHF.cfg),er=ChEngine.validar(cfg),n=(CHF.name||"").trim(),d=Math.round(+(CHF.days==="x"?CHF.cd:CHF.days)),msg="";
  if(n.length<2)msg="Dê um nome ao desafio.";else if(!(d>=1&&d<=365))msg="Duração entre 1 e 365 dias.";else if(er.length)msg="Falta: "+er[0]+".";
  if(msg){$("chErr").textContent=msg;return}
  send({type:"cm-challenge",cfg:cfg,start:chStart(),name:n,desc:(CHF.desc||"").trim(),days:d});closeSheet()}});
document.addEventListener("change",function(e){if(CHF&&CHF.step==="form"&&e.target&&e.target.id==="chM"){chRead();var id=e.target.value,m=ChEngine.METRICAS[id];if(!m)return;CHF.cfg={m:id,modo:m.padrao,vence:{t:"maior"}};chForm()}});
