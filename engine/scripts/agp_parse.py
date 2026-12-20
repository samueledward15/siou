# يحوّل صفحات الأجبية من موقع الأنبا تكلا لبيانات سيو: كل ساعة = أقسام (عنوان + فقرات)، والنص زي المصدر حرف بحرف.
# التعديلات الوحيدة: مسافات زيادة، وشيل سطور القبطي المكتوبة بخط قديم (بتظهر حروف لاتيني) لأن نطقها العربي موجود جنبها،
# وعلامة «¨» (نجمة في خط Symbol) بتتحول لعلامة قطعة في العرض.
import re, json, sys, hashlib
from bs4 import BeautifulSoup
D = sys.argv[1]; OUT = sys.argv[2]
FILES = [('prime','01_Prime'),('terce','03_Terce'),('sext','06_Sext'),('none','09_None'),('vespers','11_Vespers'),('compline','12_Compline'),('veil','Viel'),('midnight','Midnight')]
def tx(e): return re.sub(r'\s+', ' ', e.get_text(' ')).replace(' ،','،').replace(' .','.').replace('( ','(').replace(' )',')').replace(' :',':').replace(' ؛','؛').strip()
LAT = re.compile(r"[A-Za-z`;]+(?:\s+[A-Za-z`;]+)*")
res = {}; log = []
for key, f in FILES:
    raw = open(f'{D}/{f}.html', 'rb').read()
    s = BeautifulSoup(raw.decode('cp1256'), 'lxml')
    els = s.find_all(['h1','h2','h3','h4','p'])
    i0 = next(i for i, e in enumerate(els) if e.name[0] == 'h' and tx(e) == 'مقدمة كل ساعة')
    about = next((tx(e) for e in reversed(els[:i0]) if e.name == 'p' and tx(e) and tx(e) != '(إظهار/إخفاء)'), '')
    secs = []
    for e in els[i0:]:
        x = tx(e)
        if not x or x == '(إظهار/إخفاء)': continue
        if x.startswith('الكتاب المقدس (+'): break
        if e.name[0] == 'h':
            lvl = 1 if x.startswith('الخدمة') else 3 if ('المزمور' in x and 'الخمسون' not in x) else 2
            secs.append([lvl, x, []]); continue
        y = LAT.sub('', x); y = re.sub(r'\s+', ' ', y).replace('( ', '(').replace(' )', ')').strip()
        if y != x: log.append((key, x[:60], '→', y[:60]))
        if y.startswith('¨'): y = '¶' + y.lstrip('¨ ')
        if y: secs[-1][2].append(y)
    if key == 'midnight': secs.insert(0, [1, 'الخدمة الأولى', []])
    res[key] = {'about': about, 'src': 'https://st-takla.org/Agpeya/Agbeya_' + f + '_.html', 's': secs}
    print(key, len(secs), sum(len(p) for s_ in secs for p in s_[2]))
json.dump(res, open(OUT, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('removed latin in', len(log)); [print(' ', *l) for l in log[:6]]
