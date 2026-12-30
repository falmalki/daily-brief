"""رف البحث وركن الأدوات: يقرأ Research_Radar وClaude_Tips وLinuxDo_Brief إلى papers.json وtips.json وforum.json.
ما سبق حفظه لا يُحذف. والمجلد المجهول أو العدد الذي لم يُقرأ يُعاد اسمه ليظهر في «حالة النشرات»."""
import datetime, glob, json, os, re, subprocess
from bs4 import BeautifulSoup
RIYADH = datetime.timezone(datetime.timedelta(hours=3))
KNOWN = {'Claude_Brief', 'Claude_Nashra', 'Claude_Tips', 'Evening_Readings', 'Fawaid', 'Instinct_Brief', 'LinuxDo_Brief', 'Muse_Brief', 'Podcast_Last3',
         'Prompt_Ideas', 'Research_Radar', 'archive', 'fonts', 'hermes', 'reader', 'trial', 'morning'}
one = lambda t: re.sub(r' ([،.؛:؟!»),])', r'\1', re.sub(r'\s+', ' ', t or '')).strip()
https = lambda u: u if (u or '').startswith('https://') else ''

def forum(b):
    o = []
    for a in b.select('main article'):
        h, p = a.h3, a.select_one('p:not(.meta)')
        if not h or not h.a: continue
        x = dict(t=one(h.get_text()), d=one(p.get_text()) if p else '', u=https(h.a.get('href')))
        x['m'] = 'غير موثّق' if re.search(r'غير موث|لا يمكن الحكم|غير محسوم|غير مؤكد', x['d']) else 'كلام منتدى'
        o.append(x)
    return o

def tips(b):
    o = []
    for li in b.select('main > ol > li'):
        st = li.find('strong')
        if not st: continue
        t = one(st.get_text()); st.extract()
        L = [[one(a.get_text()), https(a.get('href'))] for a in li.select('a[href]')]
        for a in li.select('a[href]'): a.extract()
        pre = [p.extract().get_text().strip() for p in li.select('pre')]
        x = dict(t=t, d=re.sub(r'\s*\([\s,،]*\)\s*$', '', one(li.get_text())), u=L[0][1] if L else '', m=', '.join(l[0] for l in L))
        if pre: x['p'] = '\n\n'.join(pre)
        o.append(x)
    return o

# أوراق تجريبية بعيدة عن بحث القارئ (نظرية اللهب ونمذجته): تُعزل مع السبب ولا تُحذف
NEAR = re.compile(r'triple|tribrachial|edge flame|flame edge|thermo-?diffusive|taylor dispersion|narrow (?:channel|gap)|hele-shaw|porous|poiseuille|activation energy|lewis number|asymptotic|propagating premixed', re.I)
LAB = re.compile(r'experiment|\bPIV\b|\bPLIF\b|shadowgraph|schlieren|chemiluminescence|high-speed (?:imag|camera)|test rig|\bmeasure(?:d|ments?)\b', re.I)
RIG = re.compile(r'injector|burner|combustor|nozzle|\bengine|swirler', re.I)
SIM = re.compile(r'numerical|simulation|\bLES\b|\bDNS\b|\bmodel|theor|analy(?:tic|sis)|computational|asymptotic', re.I)
def aside(x, li):
    kind = (li.get('data-kind') or '').lower(); t, d = x['t'], x.get('d', '')
    if kind in ('theory', 'numerical') or NEAR.search(t): return ''
    if kind == 'experimental' or LAB.search(t) or LAB.search(d) and not SIM.search(t + ' ' + d): return 'Experimental, not close to your work.'
    if RIG.search(t) and not SIM.search(t): return 'Hardware study. The alert does not state its method, so it may be experimental.'
    return ''

def papers(b):
    o = []
    for li in b.select('ul.papers > li'):
        a = li.a
        if not a: continue
        t, u, em = one(a.get_text()), https(a.get('href')), li.em
        v = one(em.get_text()) if em else ''
        a.extract(); s = re.sub(r'^.*?by ', '', one(li.get_text()), count=1)
        m = re.match(r'(.+?), (?:%s, )?(\d{4})\. ?(.*)$' % re.escape(v) if v else r'(.+?), (\d{4})\. ?(.*)$', s, re.S)
        x = dict(t=t, u=u, d=m[3] if m else s, m=', '.join(filter(None, [v, m[2]])) if m else v, au=m[1] if m else '')
        if 'must-read' in (li.get('class') or []): x['must'] = 1
        y = aside(x, li)
        if y: x['skip'] = y; x.pop('must', None)
        o.append(x)
    return o

def run(repo, out):
    last, warn = {}, []
    for key, d, f in (('papers', 'Research_Radar', papers), ('tips', 'Claude_Tips', tips), ('forum', 'LinuxDo_Brief', forum)):
        fp = os.path.join(out, key + '.json')
        old = {e['date']: e for e in json.load(open(fp, encoding='utf8'))} if os.path.exists(fp) else {}
        for p in sorted(glob.glob(os.path.join(repo, d, '20??-??-??.html'))):
            day = os.path.basename(p)[:10]
            try: L = [{k: v for k, v in x.items() if v} for x in f(BeautifulSoup(open(p, encoding='utf8').read(), 'lxml'))]
            except Exception as e: L = []; print('تعذّر', p, repr(e))
            if not L:
                if day not in old: warn.append(d + ' ' + day)
                continue
            at = subprocess.run(['git', '-C', repo, 'log', '--diff-filter=A', '--format=%at', '--', os.path.relpath(p, repo)], capture_output=True, text=True).stdout.split()
            at = datetime.datetime.fromtimestamp(int(at[-1]), RIYADH).strftime('%Y-%m-%d %H:%M') if at else old.get(day, {}).get('at', day + ' 12:00')
            old[day] = dict(date=day, at=at, items=L)
        E = [old[k] for k in sorted(old, reverse=True)]
        with open(fp, 'w', encoding='utf8') as h: h.write('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in E) + '\n]\n')
        if E: last[key] = max(e['at'] for e in E)
    new = sorted(d for d in os.listdir(repo) if os.path.isdir(os.path.join(repo, d)) and not d.startswith('.') and d not in KNOWN and glob.glob(os.path.join(repo, d, '*.html')))
    return last, new, warn
