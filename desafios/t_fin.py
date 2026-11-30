import json
from playwright.sync_api import sync_playwright
F='/tmp/pg/ficha_new.html'
ex=lambda i,n,eid:{"id":"e%d"%i,"exId":eid,"name":n,"group":"Peito","sets":3,"range":"12","restSeconds":60,"series":[{"carga":"","reps":""} for _ in range(3)]}
fic={"id":"fD","name":"Treino D","type":"treino","days":[3],"groups":["back"],"restSeconds":60,"exercises":[ex(1,"Rosca inclinada com halteres",101),ex(2,"Exercício sem histórico",9999)]}
hist=[{"id":"w1","fichaId":"fA","fichaName":"A","completedAt":1000000,"exercises":[{"id":"x","exId":101,"name":"Rosca inclinada com halteres","completed":True,"series":[{"carga":"100","reps":"12","done":True},{"carga":"109","reps":"10","done":True},{"carga":"112","reps":"8","done":True}]}]}]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('evolute.uid','u1');localStorage.setItem('evolute.u.u1.workoutHistory',%s)"%json.dumps(json.dumps(hist)))
    pg.goto('file://'+F);pg.wait_for_timeout(400)
    pg.evaluate("f=>{window.postMessage({type:'fichas',fichas:[f]},'*');window.postMessage({type:'open',arg:{id:'fD'}},'*')}",fic);pg.wait_for_timeout(1200)
    print(pg.evaluate("(()=>{var x=F.exercises[0];try{return [typeof gxLastRec,!!(window.CARDIO&&CARDIO.is(x)),!!x.completed,JSON.stringify(finFill(x)),typeof workoutHistoryStore, workoutHistoryStore().length]}catch(e){return String(e)}})()"));r=pg.evaluate("finBuildRecord()")
    for e in r['exercises']: print(e['name'],e['completed'],e.get('skipped'),[(s['carga'],s['reps']) for s in e['series']])
    print(errs[:3]);b.close()
