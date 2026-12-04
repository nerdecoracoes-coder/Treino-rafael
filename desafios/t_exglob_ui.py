from playwright.sync_api import sync_playwright
item=lambda k,g:{"key":k,"base":None,"ts":9,"glob":g,"data":{"n":"Crucifixo do Rafa","c":[1],"c2":[],"e":"Peito","t":"Isolado","l":1,"d":"","mp":"Peitoral","ms":""}}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///tmp/pg/biblioteca_new.html');pg.wait_for_timeout(500)
    pg.evaluate("it=>window.postMessage({type:'exlib',items:[it]},'*')",item("c:1700000001",True));pg.wait_for_timeout(300)
    print('na lista, selo:',pg.evaluate("[...document.querySelectorAll('.pt')].map(e=>e.textContent)"))
    pg.evaluate("document.querySelector('[data-c=\"99\"]').click()");pg.wait_for_timeout(200)
    print('em Meus exercícios:',pg.evaluate("document.querySelectorAll('#list .row, .row').length"))
    pg.evaluate("openDet(1700000001)") if False else None
    pg.evaluate("document.querySelector('[data-c=\"-1\"]').click()");pg.fill('input[type=search], #q','Crucifixo do Rafa') if pg.query_selector('#q') else None
    pg.wait_for_timeout(300)
    pg.evaluate("(()=>{var e=[...document.querySelectorAll('.row')].find(r=>r.textContent.includes('Crucifixo do Rafa'));e&&e.click()})()");pg.wait_for_timeout(400)
    print('detalhe: editar?',pg.evaluate("!!document.getElementById('dedit')"),'excluir?',pg.evaluate("!!document.getElementById('ddel')"),'aviso?',pg.evaluate("document.getElementById('v-det').textContent.includes('não pode ser editado')"))
    # item pessoal (sem glob) mantém editar/excluir
    pg.evaluate("it=>window.postMessage({type:'exlib',items:[it]},'*')",item("c:1700000002",False));pg.wait_for_timeout(300)
    print(errs[:3]);b.close()
