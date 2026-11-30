import sys,json
from playwright.sync_api import sync_playwright
F='/tmp/pg/ficha_new.html'
ex=lambda i,n,g,eid:{"id":"e%d"%i,"exId":eid,"name":n,"group":g,"sets":3,"range":"12","restSeconds":60,"series":[{"carga":"","reps":""} for _ in range(3)]}
# 101 = Rosca inclinada (id conhecido); 102 outro
ficD={"id":"fD","name":"Treino D","type":"treino","days":[3],"groups":["back"],"restSeconds":60,"exercises":[ex(1,"Rosca inclinada com halteres","Bíceps",101)]}
hist=[{"id":"w1","fichaId":"fA","fichaName":"Treino A","completedAt":1000000,"exercises":[{"id":"x","exId":101,"name":"Rosca inclinada com halteres","completed":False,"series":[{"carga":"100","reps":"12","done":True},{"carga":"109","reps":"10","done":True},{"carga":"112","reps":"8","done":True}]}]}]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':780});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('evolute.uid','u1');localStorage.setItem('evolute.u.u1.workoutHistory',%s)"%json.dumps(json.dumps(hist)))
    pg.goto('file://'+F);pg.wait_for_timeout(400)
    pg.evaluate("f=>{window.postMessage({type:'fichas',fichas:[f]},'*');window.postMessage({type:'open',arg:{id:'fD'}},'*')}",ficD);pg.wait_for_timeout(1200)
    print(pg.evaluate("[...document.querySelectorAll('#gx .gx-s.cur input, #gx .gx-s input')].slice(0,6).map(i=>i.placeholder)"))
    print(errs[:3]);b.close()
