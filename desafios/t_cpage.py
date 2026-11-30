import sys,json,datetime
from playwright.sync_api import sync_playwright
F=sys.argv[1] if len(sys.argv)>1 else '/tmp/cp_new.html'
today=datetime.date.today().isoformat()
d0=lambda n:(datetime.date.today()+datetime.timedelta(days=n)).isoformat()
def S(admin=True,off=False,okToday=True,out=False,props=None):
    cfg={"v":1,"m":"cardio.min","modo":"soma","tipo":"qualquer","vence":{"t":"maior"}}
    return {"id":"c1","name":"Time","desc":"","photo":"","type":"Amigos","typeCustom":"","typeLabel":"Amigos","entry":"permissao","searchable":False,"code":"ABC","isAdmin":admin,"isCreator":admin,"createdBy":"me","requests":[],
     "me":{"uid":"me","name":"Eu","photo":""},"members":[{"uid":"me","name":"Eu","photo":"","role":"admin" if admin else "member"},{"uid":"u2","name":"Ana","photo":"","role":"member"}],
     "checkins":[],"posts":[],"challenges":[{"id":"h1-cfg","name":"Cardio da semana","desc":"","metric":"checkins","days":8,"target":8,"start":d0(-2),"end":d0(5),"createdAt":1}],
     "chx":{"off":off,"loaded":True,"canPropose":True,"props":props or [],"cfgs":{"h1-cfg":cfg},"scores":[{"ch":"h1-cfg","u":"u2","day":d0(-1),"v":40,"ts":5}],
            "mine":{"h1-cfg":{"out":out,"days":[{"day":d0(-1),"ok":True,"v":25,"why":"","reg":False,"rv":None},{"day":today,"ok":okToday,"v":35 if okToday else None,"why":"" if okToday else "Ainda não há minutos de cardio registrado nesse dia.","reg":False,"rv":None}]}}},
     "today":today,"trainDays":[],"myFichas":[],"myInfo":{}}
res=[];fail=0
def ck(n,c):
    global fail
    res.append(("OK  " if c else "FALHA ")+n)
    if not c: fail+=1
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+F);
    pg.evaluate("window.__m=[];window.addEventListener('message',e=>{if(e.data&&e.data.type&&/^cm-(ch|challenge)/.test(e.data.type))window.__m.push(e.data)})")
    def load(s):
        pg.evaluate("d=>{window.postMessage({type:'open',arg:{id:'c1'}},'*')}",0);pg.wait_for_timeout(80)
        pg.evaluate("s=>window.postMessage({type:'cm',id:'c1',data:s},'*')",s);pg.wait_for_timeout(150)
    load(S())
    pg.click('.tb[data-t="des"]');pg.wait_for_timeout(150)
    html=pg.inner_html('#scroll')
    ck('lista mostra desafio livre',"Cardio da semana" in html)
    ck('lista mostra minha situação',"Você ainda não registrou" in html)
    pg.click('[data-chx="h1-cfg"]');pg.wait_for_timeout(150)
    sh=pg.inner_text('#shB')
    ck('detalhe descreve regra',"cardio" in sh.lower())
    ck('detalhe mostra ranking com Ana',"Ana" in sh and "40" in sh)
    btn=pg.query_selector('[data-chreg][data-day="%s"]'%today)
    ck('botão registrar hoje ativo',btn is not None and not btn.is_disabled())
    ck('texto do botão com valor',btn is not None and "35" in btn.inner_text())
    btn.click();pg.wait_for_timeout(100)
    m=pg.evaluate("window.__m")
    ck('envia cm-ch-register',any(x['type']=='cm-ch-register' and x['ch']=='h1-cfg' and x['day']==today for x in m))
    # dia anterior
    load(S());pg.click('.tb[data-t="des"]');pg.click('[data-chx="h1-cfg"]');pg.wait_for_timeout(100)
    ck('chip de dia anterior',pg.query_selector('.chip[data-chreg][data-day="%s"]'%d0(-1)) is not None)
    # sem dados hoje
    load(S(okToday=False));pg.click('.tb[data-t="des"]');pg.click('[data-chx="h1-cfg"]');pg.wait_for_timeout(100)
    b2=pg.query_selector('[data-chreg][data-day="%s"]'%today)
    ck('sem dados: sem botão ativo',b2 is None)
    ck('sem dados: mostra motivo',"Ainda não há" in pg.inner_text('#shB'))
    ck('sem dados: botão desabilitado visível',pg.query_selector('.regbox button[disabled]') is not None)
    # saiu
    load(S(out=True));pg.click('.tb[data-t="des"]');pg.click('[data-chx="h1-cfg"]');pg.wait_for_timeout(100)
    ck('saiu: oferece voltar',pg.query_selector('[data-chjoin]') is not None)
    # criador
    pg.evaluate("window.__m.length=0")
    load(S());pg.click('.tb[data-t="des"]');pg.click('#newCh');pg.wait_for_timeout(100)
    ck('criador: sugestões',pg.query_selector('[data-pre="zero"]') is not None and len(pg.query_selector_all('[data-pre]'))>=6)
    pg.click('[data-pre="zero"]');pg.wait_for_timeout(100)
    ck('criador: formulário',pg.query_selector('#chM') is not None)
    pg.select_option('#chM','cardio.min');pg.wait_for_timeout(80)
    pg.click('[data-chv="primeiro"]');pg.wait_for_timeout(80)
    ck('primeiro: campo alvo',pg.query_selector('#chAlvo') is not None)
    pg.fill('#chAlvo','300');pg.fill('#chName','Primeiro a 300 min')
    prev=pg.inner_text('.chprev')
    print("PREV:",prev,pg.inner_html(".chprev"));ck("prévia explica","300" in prev and "primeiro" in prev.lower())
    pg.click('#chGo2');pg.wait_for_timeout(100)
    m=pg.evaluate("window.__m");mm=[x for x in m if x['type']=='cm-challenge']
    ck('envia cm-challenge com cfg',len(mm)==1 and mm[0]['cfg']['m']=='cardio.min' and mm[0]['cfg']['vence']['alvo']==300 and mm[0]['days']==7)
    # validação
    load(S());pg.click('.tb[data-t="des"]');pg.click('#newCh');pg.click('[data-pre="zero"]');pg.select_option('#chM','carga.max');pg.wait_for_timeout(80)
    pg.fill('#chName','Supino');pg.click('#chGo2');pg.wait_for_timeout(80)
    ck('exercício obrigatório bloqueia',"Falta" in pg.inner_text('#chErr'))
    # off -> legado
    load(S(off=True));pg.click('.tb[data-t="des"]');pg.click('#newCh');pg.wait_for_timeout(100)
    ck('servidor sem suporte: criador antigo',pg.query_selector('#chGo') is not None and pg.query_selector('[data-pre]') is None)
    # preset normal
    load(S());pg.click('.tb[data-t="des"]');pg.click('#newCh');pg.click('.chpre [data-pre]:first-child');pg.wait_for_timeout(100)
    ck('preset preenche nome',len(pg.input_value('#chName'))>2)
    PR=[{"ch":"p1-cfg","by":"u2","data":{"name":"Corrida da turma","desc":"","days":7,"start":today},"cfg":{"v":1,"m":"corrida.km","modo":"soma","vence":{"t":"maior"}},"status":"pendente","ts":9}]
    pg.evaluate("window.__m.length=0")
    load(S(props=PR));pg.click('.tb[data-t="des"]');pg.wait_for_timeout(100)
    t=pg.inner_text('#scroll')
    ck('admin vê propostas para aprovar',"Propostas para aprovar (1)" in t and "Corrida da turma" in t and "Ana" in t)
    pg.click('[data-chpr="accept"]');pg.wait_for_timeout(80)
    ck('aceitar envia cm-ch-prop',any(x['type']=='cm-ch-prop' and x['act']=='accept' and x['ch']=='p1-cfg' for x in pg.evaluate("window.__m")))
    # membro comum
    PM=[{"ch":"p7-cfg","by":"me","data":{"name":"Minha ideia","days":7,"start":today},"cfg":{"v":1,"m":"corrida.km","modo":"soma","vence":{"t":"maior"}},"status":"pendente","ts":9}]
    load(S(admin=False,props=PM));pg.click('.tb[data-t="des"]');pg.wait_for_timeout(100)
    t=pg.inner_text('#scroll')
    ck('membro vê botão Propor desafio',pg.query_selector('#newCh') is not None and "Propor desafio" in t)
    ck('membro vê as próprias propostas',"Suas propostas" in t and "Aguardando o administrador" in t and pg.query_selector('[data-chpr="cancel"]') is not None)
    ck('membro não vê aprovar',pg.query_selector('[data-chpr="accept"]') is None)
    pg.click('#newCh');pg.click('[data-pre="zero"]');pg.fill('#chName','Ideia');pg.wait_for_timeout(80)
    ck('membro: botão enviar proposta + aviso',"Enviar proposta ao administrador" in pg.inner_text('#chGo2') and "só é publicado se o administrador aceitar" in pg.inner_text('#shB'))
    pg.evaluate("window.__m.length=0");pg.click('#chGo2');pg.wait_for_timeout(100)
    ck('membro envia cm-challenge (vira proposta no app)',any(x['type']=='cm-challenge' for x in pg.evaluate("window.__m")))
    ck('sem erros de JS',not errs)
    b.close()
print("\n".join(res));print("erros js:",errs);sys.exit(1 if fail else 0)
