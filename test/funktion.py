import re,json
from playwright.sync_api import sync_playwright
from umgebung import server,browser,BILDER,WURZEL
U=server(); ok=0
def t(n,c):
    global ok; print(('ok   ' if c else 'FEHLER ')+n); ok+=bool(c)
with sync_playwright() as p:
    b=browser(p); c=b.new_context(viewport={'width':1440,'height':1000}); c.grant_permissions(['clipboard-read','clipboard-write']); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.goto(U+'index.html'); g.wait_for_selector('.wb-board')
    t('Standard ist Karton',g.get_attribute('.kl[data-look]','data-look')=='karton')
    t('keine Balken',g.locator('.wb-board .tk,.wb-board progress').count()==0)
    t('Teaser auf jeder Karte',g.evaluate("[...document.querySelectorAll('.wb-board .kl-tile')].every(e=>e.querySelector('.kl-tile__text'))"))
    t('Icons tragen Text',g.evaluate("[...document.querySelectorAll('.kl-marks li')].every(e=>e.title&&e.querySelector('.kl-vh').textContent)"))
    g.click('.wb-legende [data-m=ki]'); t('Filter KI: 2 Karten hell',g.evaluate("document.querySelectorAll('.kl-tile[data-id]:not(.is-fade)').length")==2); g.click('.wb-legende [data-m=ki]')
    g.click('[data-look-set=papier]'); t('Papier',g.get_attribute('.kl[data-look]','data-look')=='papier'); g.reload(); g.wait_for_selector('.wb-board'); t('Look bleibt',g.get_attribute('.kl[data-look]','data-look')=='papier'); g.click('[data-look-set=karton]')
    g.drag_and_drop('.kl-tile:has-text("Raumbuchung")','.wb-col--klaeren'); g.wait_for_timeout(300); t('Karte gezogen',g.locator('.wb-col--klaeren .kl-tile').count()==2)
    def prompt():
        g.click('.wb-lesen'); x=g.input_value('[data-prompttext]'); g.click('#wb-prompt [data-kl-close]'); g.wait_for_timeout(450); return x
    def block(j): return 'Fertig.\n```werkbank\n'+json.dumps(j,ensure_ascii=False)+'\n```'
    def einfuegen(j,erwarte='.wb-neues'):
        g.evaluate("t=>{document.activeElement.blur();const d=new DataTransfer();d.setData('text',t);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}",block(j)); g.wait_for_selector(erwarte); g.wait_for_timeout(700)
    def ziehe(von,nach,dx=0,dy=0):
        g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(120); a=g.locator(von).bounding_box(); z=g.locator(nach).bounding_box()
        g.mouse.move(a['x']+30,a['y']+20); g.mouse.down(); g.mouse.move(a['x']+50,a['y']+40,steps=4); g.mouse.move(z['x']+z['width']/2+dx,z['y']+40+dy,steps=8); g.mouse.up(); g.wait_for_timeout(600)
    # Idee: ein Feld, der Rest kommt von selbst
    g.click('.kl-mast [data-act=new]'); t('Neue Idee: nur ein Feld',g.locator('#wb-new input,#wb-new textarea').count()==1)
    g.fill('#wb-new textarea','Wir brauchen eine Anmeldung für Ferienfreizeiten. Eltern melden Kinder am Handy an und bekommen eine Bestätigung per Mail.'); g.click('#wb-new [type=submit]'); g.wait_for_selector('.wb-haus'); g.wait_for_timeout(1300)
    t('Titel aus dem Text',g.inner_text('[data-ptitle]').startswith('Anmeldung für Ferienfreizeiten')); t('Besonderheiten erkannt',all(g.locator(f'[data-stein="m.{k}"]').count()==1 for k in ('personendaten','aussen','mobil')))
    t('Text steht schon im Haus','Ferienfreizeiten' in g.input_value('[data-text]')); n0=g.locator('.wb-fenster .is-an').count()
    g.click('[data-text]'); g.keyboard.press('End'); g.keyboard.type(' Bisher sammeln wir alles in Excel und das dauert jedes Mal viele Stunden.'); g.wait_for_timeout(400)
    t('Beim Schreiben gehen Fenster an',g.locator('.wb-fenster .is-an').count()>n0); t('Excel erkannt, Text bleibt stehen',g.locator('[data-stein="m.bestand"]').count()==1 and g.input_value('[data-text]').endswith('viele Stunden.'))
    g.click('[data-stein="m.bestand"]'); g.click('[data-raus="m.bestand"]'); g.wait_for_timeout(300); g.click('[data-text]'); g.keyboard.type(' Wirklich.'); g.wait_for_timeout(300); t('Trifft nicht zu bleibt weg',g.locator('[data-stein="m.bestand"]').count()==0)
    x=prompt(); t('Prompt Idee',all(k in x for k in ('Mein Text:','Noch kein Code','noch nichts wirklich senden')) and len(x)<900); print('     Zeichen Idee',len(x))
    g.click('.wb-kopieren'); g.wait_for_selector('.is-fertig'); g.wait_for_selector('.wb-holen'); t('Kopieren schiebt weiter zu Beschreiben',g.locator('.wb-p--klaeren').count()==1 and g.evaluate("navigator.clipboard.readText()").startswith('# Anmeldung'))
    g.evaluate("t=>navigator.clipboard.writeText(t)",block({'projekt':'Anmeldung für Ferienfreizeiten','beschreibung':{'titel':'Ferienfreizeiten','kurz':'Kinder am Handy anmelden.','fuer':'Eltern','heute':'Excel und viele Mails','kuenftig':'Anmelden am Handy','fertig':'','merkmale':['kosten','quatsch']}}))
    g.click('.wb-holen'); g.wait_for_selector('.wb-neues'); g.wait_for_timeout(700); t('Ein Klick übernimmt das Ergebnis',g.inner_text('[data-ptitle]')=='Ferienfreizeiten' and g.locator('.wb-stein--grund.is-luecke').count()==0 and g.locator('[data-stein="m.kosten"]').count()==1)
    t('Ein Teil fehlt noch: Dach offen',g.locator('.wb-dach.is-luecke').count()==1 and 'Eine Antwort fehlt' in g.inner_text('.wb-leit'))
    g.click('[data-stein=dach]'); g.keyboard.type('eine Anmeldung zwei Minuten dauert'); g.wait_for_timeout(300); t('Dach getippt, Haus fertig',g.locator('.wb-dach:not(.is-luecke)').count()==1 and g.locator('[data-act=zu-bauen]:has-text("Weiter zum Bauen")').count()==1)
    g.click('[data-act=zu-bauen]'); g.wait_for_timeout(900); t('Bauen beginnt mit Erste Version',g.locator('.wb-p--bauen .wb-heute:has-text("Erste Version bauen")').count()==1)
    # Beschreibung komplett aus Claude -> von selbst weiter, und zurueck
    g.click('.kl-back'); g.wait_for_selector('.wb-board'); g.click('.kl-tile:has-text("Regelwerk Steuern") a'); g.wait_for_selector('.wb-haus'); g.wait_for_timeout(800)
    t('Bekannte Antworten stehen daneben',g.locator('.wb-weiss button').count()==2)
    einfuegen({'projekt':'Regelwerk Steuern','beschreibung':{'kuenftig':'Eine Suche','fertig':'jede Regel in zwei Klicks da ist'}}); t('Beschreibung komplett: von selbst zum Bauen',g.locator('.wb-p--bauen').count()==1)
    g.click('[data-act=zurueck]'); g.wait_for_timeout(700); t('Rückgängig',g.locator('.wb-p--klaeren').count()==1 and g.locator('.wb-dach.is-luecke').count()==1 and 'Noch keine Runde' in g.inner_text('.wb-akte'))
    # Bauen
    g.click('.kl-back'); g.wait_for_selector('.wb-board'); g.click('text=Info-Postfach'); g.wait_for_selector('.wb-haus'); g.wait_for_timeout(900)
    x=prompt(); print('     Zeichen Bauen',len(x)); t('Prompt Bauen',all(k in x for k in ('Heute: Weiterleitung an Dienststellen','Klappt, wenn: eine Mail','Zuerst lesen: PROJEKT.md','Stand:','nur erfundene Daten','Außerdem, wenn es zu heute passt')) and '## Beschreibung' not in x and len(x)<1000)
    g.click('[data-stein=stand]'); g.click('[data-raus=stand]'); g.wait_for_timeout(400); t('Stein weggelassen',g.locator('.wb-raus:has-text("Stand 0.4")').count()==1 and 'Stand:' not in prompt())
    g.click('[data-rein=stand]'); g.wait_for_timeout(500); t('und wieder dazu','Stand:' in prompt())
    ziehe('[data-stein=stand]','.wb-kasten',0,200); t('Stein herausgezogen',g.locator('.wb-raus:has-text("Stand 0.4")').count()==1); g.click('[data-rein=stand]'); g.wait_for_timeout(400)
    ziehe('[data-karte=w1]','.wb-haus'); t('Vorschlag ins Haus gezogen','Heute: Standardantworten bearbeiten.' in prompt())
    g.focus('[data-karte=fehler]'); g.keyboard.press('Enter'); g.wait_for_timeout(600); t('Tastatur: Fehler beheben, Schreibfeld offen',g.evaluate("document.activeElement.hasAttribute('data-text')")); g.keyboard.type('Speichern klappt nicht'); x=prompt(); t('Text im Prompt','Speichern klappt nicht' in x and 'die Ursache' in x)
    g.click('[data-stein=dach]'); g.fill('[data-ziel]','es dreimal hintereinander klappt'); t('Eigenes Ziel','Klappt, wenn: es dreimal' in prompt())
    g.fill('#wb-notiz-f input','Anhänge fehlen'); g.keyboard.press('Enter'); g.wait_for_timeout(500); t('Notiz wird Baustein, Feld wieder leer',g.locator('.wb-stein--oben:has-text("Anhänge fehlen")').count()==1 and g.input_value('#wb-notiz-f input')=='')
    g.fill('#wb-notiz-f input','Noch nicht abgeschickt'); g.click('.wb-kopieren'); g.wait_for_timeout(500); g.screenshot(path=BILDER+'/kopiert.png'); t('Ungesendete Notiz kommt mit','- Noch nicht abgeschickt' in g.evaluate("navigator.clipboard.readText()"))
    g.wait_for_selector('.wb-holen'); t('Karte heißt In Claude',g.locator('.wb-objekt :text("In Claude")').count()==1)
    g.click('.wb-wort'); g.wait_for_timeout(200); t('Feierabend kopierbar','```werkbank' in g.evaluate("navigator.clipboard.readText()"))
    g.click('.wb-holen'); g.wait_for_timeout(400); t('Leere Vorlage wird nicht übernommen',g.locator('.wb-perr').count()==1 and g.locator('.wb-neues').count()==0)
    g.evaluate("navigator.clipboard.writeText('irgendwas')"); g.click('.wb-holen'); g.wait_for_timeout(300); t('Falscher Text: Hinweis','kein Ergebnis' in g.inner_text('.wb-perr'))
    e5={'projekt':'Info-Postfach','stand':'Weiterleitung steht.','version':'0.5','geprueft':'12 Testmails','weiter':[{'titel':'Rechnungen erkennen','fertig':'20 richtig liegen'}],'entscheidungen':[{'titel':'Adressen aus Liste','grund':'eine Quelle'}],'erledigt':['KDG','Rechnungen rutschen manchmal in Akut'],'projektdatei':True}
    g.evaluate("t=>navigator.clipboard.writeText(t)",block(dict(e5,projekt='Mediathek'))); g.evaluate("dispatchEvent(new Event('focus'))"); g.wait_for_timeout(700); t('Fremdes Ergebnis wird nicht von selbst übernommen',g.locator('.wb-neues').count()==0)
    g.click('.wb-holen'); g.wait_for_timeout(400); t('Fremdes Ergebnis: Rückfrage',g.locator('dialog[open]:has-text("Mediathek")').count()==1); g.keyboard.press('Escape'); g.wait_for_timeout(450)
    g.evaluate("t=>navigator.clipboard.writeText(t)",block(e5)); g.evaluate("dispatchEvent(new Event('focus'))"); g.wait_for_selector('.wb-neues'); g.wait_for_timeout(700); t('Beim Zurückkommen liegt es schon da',g.inner_text('.wb-neues__v')=='0.5'); g.screenshot(path=BILDER+'/ergebnis.png')
    t('KDG bleibt offen, Claude fragt nur',not g.is_checked('[data-item=kdg]') and g.locator('.wb-frage:has-text("Claude meint: ja")').count()==1)
    t('nur erledigte Notiz weg',g.locator('.wb-stein--oben:has-text("Rechnungen rutschen")').count()==0 and g.locator('.wb-stein--oben:has-text("Anhänge fehlen")').count()==1)
    t('neuer Vorschlag im Haus',g.locator('.wb-heute:has-text("Rechnungen erkennen")').count()==1 and 'Geprüft: 12 Testmails' in g.inner_text('.wb-log li >> nth=0'))
    einfuegen({'stand':'Alt.','version':'0.6','naechstes':'Altes Format'},'.wb-neues__v:text("0.6")'); t('altes Format geht noch',g.locator('.wb-heute:has-text("Altes Format")').count()==1)
    g.click('[data-stein=mehr]'); g.click('[data-merkmal=bestand]'); g.wait_for_timeout(400); t('Besonderheit dazugelegt, Claude prüft mit',g.locator('.wb-pruefen:has-text("Vorhandene Daten")').count()==1 and 'Bitte mitprüfen: Vorhandene Daten' in prompt())
    g.click('[data-act=advance]'); g.wait_for_timeout(300); t('Offene Fragen: Rückfrage',g.locator('dialog[open]:has-text("noch offen")').count()==1); g.keyboard.press('Escape'); g.wait_for_timeout(450)
    for s in ('.wb-frage','.wb-pruefen label'):
        while g.locator(s+':has(input:not(:checked))').count(): g.locator(s+':has(input:not(:checked))').first.click(); g.wait_for_timeout(60)
    t('Alles beantwortet',g.locator('.wb-fragen.is-voll').count()==1); g.wait_for_timeout(900)
    g.reload(); g.wait_for_selector('.wb-fragen'); g.wait_for_timeout(500); t('nach Neuladen alles da',g.locator('.wb-fragen.is-voll').count()==1 and g.locator('.wb-stein--oben:has-text("Anhänge fehlen")').count()==1)
    # Link zum Claude-Projekt
    g.goto(U+'index.html#wb/grundsaetze'); g.wait_for_selector('#wb-link-f'); g.fill('#wb-link-f input','https://boese.example/'); g.click('#wb-link-f button'); g.wait_for_timeout(200); t('Fremder Link abgelehnt',g.evaluate("WB.config&&!document.querySelector('.kl-list').innerText.includes('Link zum Claude')"))
    g.fill('#wb-link-f input','https://claude.ai/project/abc'); g.click('#wb-link-f button'); g.wait_for_timeout(300); g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); g.click('text=Info-Postfach'); g.wait_for_selector('.wb-haus'); g.wait_for_timeout(700)
    g.evaluate("()=>{window.open=function(u){window._auf=u}}"); g.click('.wb-kopieren'); g.wait_for_timeout(500); t('Kopieren öffnet das Claude-Projekt',g.evaluate("window._auf")=='https://claude.ai/project/abc'); g.wait_for_selector('.wb-holen')
    g.evaluate("()=>{navigator.clipboard.readText=()=>Promise.reject(new Error('x'))}"); g.click('.wb-holen'); g.wait_for_timeout(200); t('Zwischenablage gesperrt: Feld erscheint',g.locator('.wb-slot:visible').count()==1)
    g.fill('[data-pastetext]',block({'stand':'Von Hand eingefügt.','version':'0.7'})); g.wait_for_selector('.wb-neues__v:text("0.7")'); t('Einfügen ins Feld geht',True)
    g.set_input_files('[data-bild]',WURZEL+'/SiteAssets/werkbank/demo/t-map.jpg'); g.wait_for_timeout(900); t('Bild hochgeladen',g.get_attribute('.wb-objekt img','src').startswith('data:image/jpeg'))
    g.goto(U+'projekte.html'); g.wait_for_selector('.wb-klein'); t('Bild im Intranet',g.locator('.kl-tile:has-text("Info-Postfach") img').get_attribute('src').startswith('data:image'))
    g.fill('#wb-idee-t','Schlüssel ausleihen dauert ewig. Man sucht immer die Person.'); g.click('.wb-idee [type=submit]'); g.wait_for_timeout(300); t('Idee eingereicht',g.locator('.kl-list:has-text("Schlüssel ausleihen dauert ewig")').count()==1)
    g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Idee auf dem Board',g.locator('.wb-col--idee:has-text("Schlüssel ausleihen")').count()==1)
    t('keine Skriptfehler '+str(er),not er)
    # Finger
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Handy startet bei Bauen',g.get_attribute('.wb-schritte [data-s=bauen]','aria-selected')=='true')
    g.tap('.wb-schritte [data-s=einsatz]'); g.wait_for_timeout(700); t('Wechsel Im Einsatz',g.get_attribute('.wb-schritte [data-s=einsatz]','aria-selected')=='true')
    g.goto(U+'index.html#wb/board'); g.evaluate("location.hash='#wb/projekt/'+document.querySelector('.kl-tile[data-id]').dataset.id"); g.wait_for_timeout(500); g.wait_for_timeout(900); g.locator('[data-karte]').first.tap(); g.wait_for_timeout(700); t('Baustein antippen',g.locator('.wb-heute').count()==1); g.locator('.wb-stein--grund').first.tap(); g.wait_for_timeout(300); t('Stein antippen zeigt Erklärung',g.locator('.wb-info.is-auf').count()==1); t('Handy: nichts ragt heraus',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    # SharePoint nachgestellt
    g=b.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board')
    r=g.evaluate("""async()=>{const log=[];const f=window.fetch;window.fetch=async(u,o)=>{o=o||{};log.push([o.method||'GET',u.replace(/^.*_api/,''),o.headers&&o.headers['Content-Type'],o.body instanceof Blob?'blob':o.body]);const J=(x,s)=>new Response(JSON.stringify(x),{status:s||200});if(/contextinfo/.test(u))return J({d:{GetContextWebInformation:{FormDigestValue:'x',FormDigestTimeoutSeconds:1800}}});if(/files\\/add/.test(u))return J({d:{ServerRelativeUrl:'/sites/W/SiteAssets/werkbank/bilder/p.jpg'}});if(/bilder'\\)\\?/.test(u))return J({error:{message:{value:'weg'}}},404);if(/folders$/.test(u))return J({d:{}},201);return J({d:{Exists:true}})};const s=new WB.SpStore('https://x.sharepoint.com/sites/W');const url=await s.saveImage(7,new Blob(['x']));window.fetch=f;const o=WB.map.portfolio;return {url,log,mit:'WbBild' in o.to({titel:'a',bild:'/b.jpg'}),ohne:'WbBild' in o.to({titel:'a'})}}""")
    t('SharePoint: Bild landet im Ordner',r['url'].endswith('p.jpg') and any('folders' in l[1] for l in r['log']) and r['log'][-1][3]=='blob' and r['log'][-1][2]=='application/octet-stream'); t('WbBild nur mit Bild',r['mit'] and not r['ohne']); print(json.dumps([l[:2] for l in r['log']])[:600])
print(ok,'Prüfungen bestanden')
