import json,time
from playwright.sync_api import sync_playwright
F='/tmp/pg/ficha_new.html'
names=["Supino","Remada","Rosca","Tríceps","Elevação"]
ex=lambda i,n:{"id":"e%d"%i,"exId":0,"name":n,"group":"G","sets":3,"range":"12","restSeconds":60,"series":[{"carga":"","reps":""}]}
fic={"id":"f1","name":"A","type":"treino","days":[0],"groups":[0],"restSeconds":60,"exercises":[ex(i,n) for i,n in enumerate(names)]}
with sync_playwright() as p:
    b=p.chromium.launch();ctx=b.new_context(viewport={'width':390,'height':780},has_touch=True,device_scale_factor=1);pg=ctx.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+F);pg.wait_for_timeout(400)
    pg.evaluate("window.__saves=[];window.addEventListener('message',e=>{if(e.data&&e.data.type==='save-exec')window.__saves.push(e.data.ficha.exercises.map(x=>x.name))})")
    pg.evaluate("f=>{window.postMessage({type:'fichas',fichas:[f]},'*');window.postMessage({type:'open',arg:{id:'f1'}},'*')}",fic);pg.wait_for_timeout(1200)
    pg.click('.gx-ring');pg.wait_for_timeout(700)
    cdp=ctx.new_cdp_session(pg)
    rows=pg.query_selector_all('.gxj button[data-j]');bb=[r.bounding_box() for r in rows];print([round(x['y']) for x in bb])
    x=200;y0=bb[0]['y']+bb[0]['height']/2;h=bb[0]['height']
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]});pg.wait_for_timeout(650)
    print('lifted',pg.evaluate("!!document.querySelector('.gxj .jr-lift')"))
    for s in range(1,13):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y0+h*2.2*s/12}]});pg.wait_for_timeout(30)
    print('shifted',pg.evaluate("[...document.querySelectorAll('.gxj button[data-j]')].map(r=>r.style.transform)"))
    pg.screenshot(path='/tmp/pg/jr.png')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});pg.wait_for_timeout(700)
    print('order',pg.evaluate("F.exercises.map(x=>x.name)"));print('rows',pg.evaluate("[...document.querySelectorAll('.gxj button[data-j] b')].map(b=>b.textContent)"))
    print('sheet open',pg.evaluate("!!document.querySelector('.gxj')"),'saves',pg.evaluate("window.__saves"));print(errs[:3])
    # tap still works
    pg.tap('.gxj button[data-j="3"]');pg.wait_for_timeout(500);print("tap fechou lista:",not pg.evaluate("!!document.querySelector('.gxj')"))
    b.close()
