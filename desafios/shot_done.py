import sys,json
from playwright.sync_api import sync_playwright
F=sys.argv[1];OUT=sys.argv[2]
ex=lambda i,n,g:{"id":"e%d"%i,"exId":0,"name":n,"group":g,"sets":3,"range":"12","restSeconds":60}
fic={"id":"f1","name":"Treino A","type":"treino","days":[0,2,4],"groups":["back"],"restSeconds":60,"exercises":[dict(ex(1,"Puxada frontal aberta na polia alta com pegada pronada","Costas"),completed=True),ex(2,"Remada curvada","Costas"),ex(3,"Rosca direta","Bíceps"),ex(4,"Tríceps testa","Tríceps"),ex(5,"Elevação lateral","Ombros"),ex(6,"Crucifixo inverso","Ombros"),ex(7,"Face pull","Ombros")]}
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':780},device_scale_factor=2);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+F);pg.wait_for_timeout(500)
    pg.evaluate("f=>{window.postMessage({type:'fichas',fichas:[f]},'*');window.postMessage({type:'open',arg:{id:'f1'}},'*')}",fic);pg.wait_for_timeout(1500)
    pg.evaluate("()=>{var s=document.querySelector('#gx .gx-s');}");pg.click('[data-gx-n="0"]');pg.wait_for_timeout(900);pg.screenshot(path=OUT);print(errs[:3],pg.evaluate("!!document.querySelector('#gx .gx-ft')"))
    b.close()
