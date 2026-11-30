import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['inicio'];h=base64.b64decode(old).decode('utf-8')
MARK='/* evolute: cards de saúde e avaliação v2 */'
if MARK in h: sys.exit('já aplicado')
# 1) markup saúde
a=h.index('<button type="button" class="cmcard" id="cmCard"');b=h.index('</button>',a)+9
S='<svg viewBox="0 0 24 24" aria-hidden="true">'
health=('<button type="button" class="cmcard hw" id="cmCard" aria-label="Abrir Saúde e bem-estar">'
 '<svg class="hw-art" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="96" class="a1"/><circle cx="110" cy="110" r="72" class="a2"/><circle cx="110" cy="110" r="48" class="a3"/></svg>'
 '<span class="hw-top"><span class="hw-ic">'+S+'<path d="M12 20.500s-7.500-4.600-7.500-10.500A4.300 4.300 0 0 1 12 7.600 4.300 4.300 0 0 1 19.500 10c0 5.900-7.500 10.500-7.500 10.500Z"/><path d="M7.500 12.500h2.300l1.400-2.600 2 4.500 1.200-1.900h2.100"/></svg></span><span class="hw-go">'+S+'<path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span>'
 '<span class="cmt"><b>Saúde e bem-estar</b><span class="cmd">Água, peso, refeições e metas para o seu objetivo, tudo num só lugar.</span></span>'
 '<span class="hw-chips">'
 '<span class="hw-chip">'+S+'<path d="M12 3.500s6 6.200 6 10.300a6 6 0 0 1-12 0c0-4.100 6-10.300 6-10.300Z"/></svg>Água</span>'
 '<span class="hw-chip">'+S+'<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M8.500 10a4.500 4.500 0 0 1 7 0M12 13.500l2-2.500"/></svg>Peso</span>'
 '<span class="hw-chip">'+S+'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 21V3c-2 1.500-3 4-3 7v3h3"/></svg>Refeições</span>'
 '<span class="hw-chip">'+S+'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.500"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/></svg>Metas</span>'
 '</span></button>')
h=h[:a]+health+h[b:]
# 2) markup avaliação (mantém id e avDueT)
a=h.index('<button type="button" class="cmcard avdue" id="avDue" hidden>');b=h.index('</button>',a)+9
av=('<button type="button" class="cmcard avdue av2" id="avDue" hidden>'
 '<svg class="av-art" viewBox="0 0 120 120" aria-hidden="true"><path d="M8 34V12a4 4 0 0 1 4-4h22M86 8h22a4 4 0 0 1 4 4v22M112 86v22a4 4 0 0 1-4 4H86M34 112H12a4 4 0 0 1-4-4V86"/></svg>'
 '<span class="av-ic">'+S+'<rect x="3.500" y="5" width="17" height="15.500" rx="3.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/><path d="m9 15.500 2 2 4-4.200"/></svg></span>'
 '<span class="cmt"><b id="avDueT">Dia da sua avaliação</b><span class="cmd">Atualize suas medidas e tire as fotos para acompanhar sua evolução.</span></span>'
 '<span class="av-btn">Começar avaliação</span></button>')
h=h[:a]+av+h[b:]
css=MARK+'''
html body .cmcard.hw{position:relative;overflow:hidden;isolation:isolate;display:flex;flex-direction:column;align-items:stretch;gap:12px;padding:18px 18px 16px;border:1px solid rgba(255,255,255,.08);border-radius:24px;background:radial-gradient(120% 90% at 100% 0%,rgba(255,104,28,.26),rgba(255,104,28,0) 58%),linear-gradient(160deg,#171d21,#0d1114);box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.06);transition:transform .12s ease-out}
html body .cmcard.hw:active{transform:scale(.98)}
html body .cmcard.hw .hw-art{position:absolute;z-index:-1;right:-46px;top:-52px;width:210px;height:210px;fill:none;stroke:#ff681c;stroke-width:1.500;opacity:.55;transform:rotate(-24deg)}
html body .cmcard.hw .hw-art .a1{stroke-dasharray:420 600;opacity:.5}
html body .cmcard.hw .hw-art .a2{stroke-dasharray:290 600;stroke-width:3;opacity:.7}
html body .cmcard.hw .hw-art .a3{stroke-dasharray:150 600;stroke-width:4.500;stroke-linecap:round}
html body .cmcard.hw .hw-top{display:flex;align-items:center;justify-content:space-between}
html body .cmcard.hw .hw-ic{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:#ff8a4d;background:rgba(255,104,28,.16);border:1px solid rgba(255,138,77,.35)}
html body .cmcard.hw .hw-ic svg{width:26px;height:26px}
html body .cmcard.hw .hw-go{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#ff681c;color:#1a0b02;box-shadow:0 6px 16px rgba(255,104,28,.35)}
html body .cmcard.hw .hw-go svg{width:20px;height:20px}
html body .cmcard.hw svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
html body .cmcard.hw .hw-art{stroke:#ff681c}
html body .cmcard.hw .cmt b{font-size:calc(21px*var(--fs,1));line-height:1.15;letter-spacing:-.015em;font-weight:850}
html body .cmcard.hw .cmt .cmd{font-size:calc(13px*var(--fs,1));line-height:1.4;margin-top:5px;max-width:28ch;color:#a9b6c1}
html body .cmcard.hw .hw-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;flex-wrap:nowrap}
html body .cmcard.hw .hw-chip{display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 9px 0 8px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);color:#dfe6ec;font-size:calc(12px*var(--fs,1));font-weight:700}
html body .cmcard.hw .hw-chip svg{width:14px;height:14px;color:#ff8a4d}
html body .cmcard.av2{position:relative;overflow:hidden;isolation:isolate;flex-wrap:wrap;gap:14px;padding:16px 16px 16px 16px;border:0;border-radius:22px;background:linear-gradient(115deg,#ff5a0f,#ff8a3d);color:#1a0b02;box-shadow:0 12px 30px rgba(255,104,28,.28),inset 0 1px 0 rgba(255,255,255,.35);transition:transform .12s ease-out}
html body .cmcard.av2:active{transform:scale(.98)}
html body .cmcard.av2[hidden]{display:none}
html body .cmcard.av2 .av-art{position:absolute;z-index:-1;right:-14px;top:-18px;width:120px;height:120px;fill:none;stroke:rgba(26,11,2,.2);stroke-width:5;stroke-linecap:round}
html body .cmcard.av2 .av-ic{flex:none;width:50px;height:50px;border-radius:16px;display:grid;place-items:center;background:#1a0b02;color:#ffb182}
html body .cmcard.av2 .av-ic svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
html body .cmcard.av2 .cmt b{color:#1a0b02;font-size:calc(16px*var(--fs,1));line-height:1.2;font-weight:900;letter-spacing:-.01em}
html body .cmcard.av2 .cmt .cmd{color:rgba(26,11,2,.78);font-size:calc(12.500px*var(--fs,1));font-weight:600;line-height:1.35}
html body .cmcard.av2 .av-btn{flex:1 1 100%;height:42px;padding:0 15px;border-radius:999px;display:inline-grid;place-items:center;background:#1a0b02;color:#ffb182;font-size:calc(13px*var(--fs,1));font-weight:800}
@media (prefers-reduced-motion:reduce){html body .cmcard.hw,html body .cmcard.av2{transition:none}}
@media (prefers-reduced-transparency:reduce){html body .cmcard.hw .hw-chip{background:#222a30}}
'''
k=h.rindex('</style>');h=h[:k]+css+h[k:]
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('inicio não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/inicio_new.html','w').write(h)
