#!/bin/sh
# Nach jeder Änderung an kontext/vorlage/start.html ausführen: Die Werkbank legt diese Datei in den Prompt.
cd "$(dirname "$0")/SiteAssets" && python3 -c "
import json
t = open('kontext/vorlage/start.html', encoding='utf-8').read().strip()
open('werkbank/werkbank-startdatei.js', 'w', encoding='utf-8').write('/* Erzeugt mit startdatei.sh aus kontext/vorlage/start.html. Nicht von Hand ändern. */\nwindow.WB = window.WB || {};\nwindow.WB.startdatei = ' + json.dumps(t, ensure_ascii=False).replace('</', '<\\\\/') + ';\n')"
