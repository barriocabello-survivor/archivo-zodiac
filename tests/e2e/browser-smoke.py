from playwright.sync_api import sync_playwright
import http.server,threading,functools,json,sys
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.join(__import__('os').path.dirname(__file__),'..','..')); H.log_message=lambda *a,**k:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8771),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8771/index.html'
res=[]
def ck(name,ok,extra=''): res.append((name,bool(ok),extra)); print(('PASS ' if ok else 'FAIL ')+name,extra)
with sync_playwright() as p:
    b=p.chromium.launch(args=["--no-sandbox"]); pg=b.new_page(viewport={'width':390,'height':844})
    errs=[]; pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text and 'font' not in m.text.lower() else None)
    pg.goto(B); pg.click('#enter-button'); pg.wait_for_timeout(900)
    st=lambda: pg.evaluate('JSON.parse(localStorage.getItem("archivo-zodiac:case-az-001:v4")||"null")')
    # briefing
    pg.goto(B+'#open-the-case'); pg.wait_for_timeout(300)
    ck('briefing paso 1',  'asignación' in pg.inner_text('#step-title').lower())
    pg.click('[data-go="1"]'); pg.wait_for_timeout(100); ck('paso 2 con afirmaciones y cronología', pg.locator('.claim-list li').count()==3 and pg.locator('.timeline li').count()==4)
    pg.click('.timeline .ref >> nth=0'); pg.wait_for_timeout(400); ck('enlace de fuente abre el documento', pg.evaluate('location.hash').startswith('#documents/AZ-D-001'))
    pg.goto(B+'#open-the-case'); pg.wait_for_timeout(300)
    pg.click('[data-step="3"]'); pg.click('[data-finish]'); pg.wait_for_timeout(400)
    ck('finalizar briefing marca objetivo y va a documents', st()['briefing']['done'] and pg.evaluate('location.hash')=='#documents')
    # archivo
    ck('archivo: 6 fichas', pg.locator('.doc-card').count()==6)
    ck('Harden sellada', pg.locator('.doc-card.is-sealed').count()==1)
    pg.click('[data-filter="letter"]'); ck('filtro cartas', pg.locator('.doc-card').count()==3); pg.click('[data-filter="all"]')
    # visor
    pg.goto(B+'#documents/AZ-D-001/1'); pg.wait_for_timeout(500)
    ck('visor: abierto registrado', 'AZ-D-001' in st()['docs']['opened'])
    pg.locator('.stage').scroll_into_view_if_needed(); hud0=pg.inner_text('.stage-hud'); box=pg.locator('.stage').bounding_box()
    pg.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2); pg.mouse.wheel(0,-600); pg.wait_for_timeout(250)
    hud1=pg.inner_text('.stage-hud'); ck('zoom con rueda cambia el aumento', hud0!=hud1, f'{hud0} -> {hud1}')
    ck('zoom registrado en progreso', 'AZ-D-001' in st()['docs']['zoomed'])
    pg.check('[data-f="invert"]'); ck('filtro invertir aplicado', 'invert' in pg.evaluate('document.querySelector(".stage-img").style.filter'))
    pg.click('[data-z="fit"]'); pg.click('[data-tab="fiche"]'); ck('ficha visible y registrada', pg.locator('.fiche-table tr').count()>=8 and 'AZ-D-001' in st()['docs']['fiche'])
    pg.click('[data-tab="transcript"]'); ck('transcripción p1', 'Dear Editor' in pg.inner_text('#side-body'))
    pg.click('.page-tab >> nth=2'); pg.wait_for_timeout(400); ck('pág. 3: parte del criptograma, sin transcripción', 'THE CIPHER' in pg.inner_text('#side-body') or 'THE CIPHER' in pg.inner_text('.side-col'))
    pg.click('[data-tab="notes"]'); pg.fill('#nf-text','La hoja menciona dos partes más'); pg.select_option('#nf-kind','hypothesis'); pg.click('#note-form button[type=submit]'); pg.wait_for_timeout(200)
    n=st()['notes']; ck('nota guardada con documento y página', len(n)==1 and n[0]['docId']=='AZ-D-001' and n[0]['page']==3 and n[0]['kind']=='hypothesis')
    pg.click('#collect'); ck('archivar', 'AZ-D-001' in st()['docs']['collected'])
    # cuaderno
    pg.click('#notebook-toggle'); pg.wait_for_timeout(150); ck('cuaderno abre y lista la nota', pg.is_visible('#notebook') and 'dos partes' in pg.inner_text('#notebook'))
    pg.keyboard.press('Escape'); ck('Esc cierra el cuaderno', not pg.is_visible('#notebook'))
    # spoiler
    pg.goto(B+'#documents/AZ-D-004/1'); pg.wait_for_timeout(400)
    ck('spoiler: aviso antes de mostrar', pg.is_visible('.gate') and pg.locator('.stage').count()==0 and 'AZ-D-004' not in st()['docs']['opened'])
    pg.click('[data-ack]'); pg.wait_for_timeout(500); ck('spoiler: abre por decisión y queda registrado', pg.locator('.stage').count()==1 and 'AZ-D-004' in st()['docs']['spoilerAck'])
    # comparador
    pg.goto(B+'#documents/compare/AZ-D-001/AZ-D-002'); pg.wait_for_timeout(600)
    ck('comparador: dos visores', pg.locator('.cmp-pane .stage').count()==2 and st()['docs']['compared'])
    ck('comparador: diferencias resaltadas', pg.locator('.diff-cols mark').count()>3, str(pg.locator('.diff-cols mark').count()))
    pg.click('[data-page="a:3"]'); pg.wait_for_timeout(500); ck('pág. 3 sincronizada en B y sin diff de texto', 'compáralas' in pg.inner_text('.cmp-diff').lower())
    pg.screenshot(path='/tmp/m_compare.png',full_page=False)
    # referencia
    pg.goto(B+'#documents/AZ-R-001'); pg.wait_for_timeout(300); ck('referencia: afirmaciones con página', pg.locator('.obs li').count()>=6 and 'pp. 75-76' in pg.inner_text('.side-col'))
    for d in ['AZ-D-002','AZ-D-003']:
        pg.goto(B+'#documents/'+d+'/1'); pg.wait_for_timeout(400); pg.click('#collect')
    # THE CODE / recorrido de investigación basado en reproducciones y bibliografía
    pg.goto(B+'#cipher'); pg.wait_for_timeout(350)
    ck('THE CIPHER: tres reproducciones históricas del expediente', pg.locator('.fragment-card').count()==3)
    for did in ['AZ-D-001','AZ-D-002','AZ-D-003']:
        pg.goto(B+'#documents/'+did+'/3'); pg.wait_for_timeout(300)
        ck('fragmento abierto '+did, did in st()['docs']['opened'])
        pg.goto(B+'#cipher'); pg.wait_for_timeout(200)
        pg.click('[data-fragment="'+did+'"]')
    ck('THE CIPHER: reúne los tres fragmentos', len(st()['investigation']['fragments'])==3 and 'OBSERVACIÓN DOCUMENTAL' in pg.inner_text('.guided-card'))
    pg.check('input[name="cipher-kind"][value="homo"]'); pg.click('[data-check-cipher]'); pg.wait_for_timeout(150)
    ck('THE CIPHER: reconoce sustitución homofónica', st()['investigation']['cipherType']=='homo' and 'HIPÓTESIS COINCIDENTE' in pg.inner_text('.guided-card'))
    pg.goto(B+'#analysis'); pg.wait_for_timeout(200)
    ck('THE ANALYSIS: presenta dato de 54 símbolos', '54' in pg.inner_text('.guided-card'))
    pg.check('input[name="analysis-answer"][value="many"]'); pg.click('[data-check-analysis]')
    ck('THE ANALYSIS: interpreta siete símbolos para E', st()['investigation']['analysis']=='many')
    pg.goto(B+'#decoding'); pg.wait_for_timeout(200)
    pg.check('input[name="scope-answer"][value="text"]'); pg.click('[data-check-scope]')
    ck('THE DECODING: distingue descifrado de identidad', st()['investigation']['scope']=='text')
    pg.goto(B+'#report'); pg.wait_for_timeout(200)
    ck('FINAL REPORT: resume las acciones realizadas', '3/3' in pg.inner_text('.guided-card') and 'sustitución homofónica' in pg.inner_text('.guided-card'))
    # objetivos
    pg.goto(B+'#open-the-case'); pg.wait_for_timeout(300); done=pg.locator('.obj-list li.is-done').count(); ck('objetivos cumplidos en la UI', done==7, str(done))
    ck('sin desbordamiento horizontal', not pg.evaluate('document.documentElement.scrollWidth>innerWidth'))
    # persistencia y recarga
    pg.goto(B+'#documents/AZ-D-002/3'); pg.reload(); pg.wait_for_timeout(500); ck('recarga mantiene documento y progreso', pg.evaluate('location.hash')=='#documents/AZ-D-002/3' and pg.locator('.stage').count()==1 and len(st()['notes'])==1)
    pg.screenshot(path='/tmp/m_viewer.png')
    pg.goto(B+'#documents'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/m_archive.png')
    pg.goto(B+'#open-the-case'); pg.wait_for_timeout(300); pg.click('[data-step="1"]'); pg.wait_for_timeout(200); pg.screenshot(path='/tmp/m_brief2.png')
    # migración v2
    pg.evaluate('localStorage.clear(); localStorage.setItem("archivo-zodiac:case-az-001:v2",JSON.stringify({version:2,introSeen:true,visited:["cipher"],lastSection:"cipher"}))'); pg.goto(B+'#index'); pg.reload(); pg.wait_for_timeout(500)
    ck('migración v2→v4 en navegador', pg.evaluate('!document.getElementById("intro").offsetParent') and 'SECTIONS CONSULTED' in pg.inner_text('#progress-label'))
    # reset
    pg.on('dialog',lambda d:d.accept()); pg.click('#mobile-menu'); pg.click('#reset-progress'); pg.wait_for_timeout(300); ck('reset borra todo', st() is None or (len(st()['notes'])==0 and not st()['docs']['collected']))
    # escritorio
    pg.set_viewport_size({'width':1366,'height':800}); pg.goto(B+'#documents/AZ-D-003/3'); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/d_viewer.png')
    pg.goto(B+'#documents'); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/d_archive.png')
    ck('sin errores de consola/JS', not errs, str(errs[:3]))
    b.close()
srv.shutdown()
print('TOTAL',sum(1 for r in res if r[1]),'/',len(res))
