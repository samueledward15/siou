# بيبني app/app.js (نسخة Claude) و web/app.js (نسخة الموبايل) من app/app.src.js
import json, shutil
src = open('app-src/app.src.js', encoding='utf8').read()
parts = open('app-src/parts.json', encoding='utf8').read().strip()
v = [json.load(open('engine/data/verses-0%d-%s.json' % m, encoding='utf8')) for m in [(3, 'hator'), (4, 'kiahk')]]
for x in v: x['year'] = 1743
syn = [json.load(open('engine/data/synaxarium-0%d-%s.json' % m, encoding='utf8')) for m in [(3, 'hator'), (4, 'kiahk')]]; ps = json.load(open('engine/data/psalms-feelings.json', encoding='utf8')); big = json.load(open('engine/data/psalm118-agpeya.json', encoding='utf8'))
out = src.replace('/*PARTS*/null', parts).replace('/*VERSES*/null', json.dumps(v, ensure_ascii=False)).replace('/*SYNAX*/null', json.dumps(syn, ensure_ascii=False)).replace('/*PSALMS*/null', json.dumps(ps, ensure_ascii=False)).replace('/*BIGPSALM*/null', json.dumps(big, ensure_ascii=False))
open('app/app.js', 'w', encoding='utf8').write(out)
W = [
 ("واختار إنستجرام أو احفظها في الصور.", "واختار إنستجرام أو «حفظ الصورة»."),
]
web = out
for a, b in W:
    assert a in web, a[:40]; web = web.replace(a, b)
a = web.index("      var cl = window.claude && window.claude.use"); b = web.index("      break;\n", web.index("if (code === 'rate_limited')"))
web = web[:a] + """      var file = new File([blob], 'siou-verse.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); break; }
      var link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'siou-verse.png';
      document.body.appendChild(link); link.click(); link.remove(); toast('الصورة اتحفظت.');
""" + web[b:]
open('web/app.js', 'w', encoding='utf8').write(web)
print('ok', len(out), len(web))

# الأجبية ملف لوحده بيتحمّل وقت الحاجة، والنسخة اللي على الموقع هي web/app.js
shutil.copy('engine/data/agpeya.json', 'agpeya.json')
shutil.copy('web/app.js', 'app.js')
