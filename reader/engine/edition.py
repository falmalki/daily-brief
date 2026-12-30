#!/usr/bin/env python3
"""أداة رئيس التحرير.
  python3 reader/engine/edition.py list 2026-12-30 am    مواد الطبعة بأرقامها
  python3 reader/engine/edition.py prompts كلمة كلمة    بحث في مكتبة البرومبتات كلها لحقل use
  python3 reader/engine/edition.py save 2026-12-30 am اختيار.json    يتحقق من الأرقام ثم يكتب reader/data/ed/2026-12-30-am.json
الحقول (كلها اختيارية): ov افتتاحية، lead خبر أول وثلاثة بعده (صباحًا)، why سبب اختيار الأول، holy آية وحديث، pick {ai,sci,cul,soc,her} صباحًا أو {day,slow} مساءً،
poe، k {رقم: باب} تصحيح التصنيف، same [[رقم,رقم]] ضم المكرر، pair {to,verse} بيت يناسب خبرًا، fw وforum وprompt رقم واحد لكل منها (مساءً)، tools أرقام من الأدوات (برومبت ونصيحة ومنتدى)، use [[رقم مادة، رقم برومبت يناسبها]].
t {رقم: عنوان} عنوان يكتبه المحرر، tag {رقم: وسم} من القائمة TAGS، note {رقم: سياق أو حد أو تصحيح مصطلح} ثلاث على الأكثر، fix تصويب خطأ في طبعة سابقة.
rep {رقم: {r: [[نص, بديله]], n: ما الذي صُحّح}} يصحح نص المادة نفسها في الطبعة (الشرح والمعاني والأبيات)، ولا يمس نسخة النشرة الأصلية.
ما لم يُختر لا يُحذف: يظهر في «بقية النشرة»."""
import json, os, re, sys
PAY = r'//(?:[\w-]+\.)*(?:nytimes|newyorker|wsj|ft|economist|bloomberg|washingtonpost|theatlantic|thetimes|newscientist|foreignaffairs|nybooks|theinformation|businessinsider|wired|technologyreview)\.com/|//(?:www\.)?(?:telegraph|lrb)\.co\.uk/|//hbr\.org/'
TAGS = {'ادعاء قيد التدقيق', 'مسودة غير محكّمة', 'دراسة واحدة', 'رأي', 'إعلان من الشركة نفسها', 'رواية فردية', 'متابعة'}
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
PM = {'claude-pm', 'grok', 'hermes', 'podcast', 'evening', 'fawaid'}
def b36(n):
    s = ''
    while n: n, r = divmod(n, 36); s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s or '0'
def eid(x):
    a, b, M = 5381, 52711, 0xffffffff
    for c in (x.get('u') or '') + '|' + x['t']: n = ord(c); a = ((a * 33) & M) ^ n; b = (b * 31 + n) & M
    return b36(a) + b36(b)
load = lambda f: json.load(open(os.path.join(R, f), encoding='utf8'))
def items(d, p):
    o = []
    for i in load(f'days/{d}.json'):
        if ('pm' if i['a'] in PM or i.get('e') == 'reads' else 'am') == p: o += [(i['a'], x) for x in i['items']]
    # ركن الأدوات يصل عصرا: الصباح يأخذ أدوات أمس، والمساء أدوات اليوم
    lim = d if p == 'pm' else max([f[:10] for f in os.listdir(os.path.join(R, 'days')) if f[:10] < d], default=d)
    for a in ('tips', 'forum'):
        E = [e for e in load(a + '.json') if e['date'] <= lim]
        if E: o += [(a, x) for x in E[0]['items']]
    P = [x for x in load('prompts.json') if x['date'] <= lim]
    if P: o += [('prompts', x) for x in P if x['date'] == P[0]['date']]
    return o
if __name__ == '__main__':
    if sys.argv[1] == 'prompts':
        for x in load('prompts.json'):
            if all(w in x['t'] + ' ' + x.get('d', '') + ' ' + x['p'] for w in sys.argv[2:]): print(eid(x), '|', x.get('c', ''), '|', x['t'], '|', x.get('d', '')[:160])
        sys.exit()
    cmd, d, p = sys.argv[1:4]; L = items(d, p); ids = {eid(x): x for _, x in L}
    if cmd == 'list':
        for a, x in L: print(eid(x), '|', a, '|', x.get('k', ''), '|', x.get('s', ''), '|', x['t'], '|', (('[' + x['m'] + '] ') if x.get('k') == 'poe' and x.get('m') else '') + (x.get('d') or ' / '.join(' ... '.join(v) for v in x.get('vs', [])) or '').replace('\n', ' ')[:420], '|', x.get('u', ''), '| باشتراك' if re.search(PAY, x.get('u') or '') else '')
    else:
        E = json.load(open(sys.argv[4], encoding='utf8')); bad = []
        def chk(v):
            if isinstance(v, str): ids.get(v) or bad.append(v)
            elif isinstance(v, list): [chk(z) for z in v]
            elif isinstance(v, dict): [chk(z) for z in v.values()]
        lib = {eid(x) for x in load('prompts.json')}
        for i, q in E.get('use') or []: q in lib or bad.append(q); chk(i)
        for f in ('lead', 'holy', 'pick', 'poe', 'same', 'pair', 'fw', 'forum', 'prompt', 'tools'): chk(E.get(f) or [])
        for f in ('k', 't', 'tag', 'note', 'rep'): chk(list((E.get(f) or {}).keys()))
        u = set(E) - set('ov lead why holy pick poe k same pair fw forum prompt tools use t tag note fix rep'.split())
        # تنويع الشعر: لا مقطعان من كتاب واحد. والمقال المدفوع لا يُختار إلا في lead
        bk = [((ids[q].get('m') or ids[q]['t']).split('،')[0].split(':')[0].strip() + ' ' + ''.join(re.findall('باب «([^»]+)»', ids[q].get('m') or ''))).strip() for q in E.get('poe', []) if q in ids]
        if len(set(bk)) < len(bk): bad.append('poe: مقطعان من باب واحد في كتاب واحد: ' + ' | '.join(bk))
        pay = [ids[q]['t'] for v in (E.get('pick') or {}).values() for q in v if q in ids and re.search(PAY, ids[q].get('u') or '')]
        if pay: bad.append('pick فيه مقالات باشتراك: ' + ' | '.join(pay))
        # صنعة العنوان: ما يظهر بطاقةً يقول الخبر، ولا يسأل، ولا يشوّق، ولا يطول
        T = E.get('t') or {}; show = list(E.get('lead') or []) + [q for v in (E.get('pick') or {}).values() for q in v]
        for q in show:
            if q not in ids: continue
            h = T.get(q) or ids[q]['t']; w = [n for n, c in (('طويل', len(h) > 90), ('سؤال', bool(re.search('[؟?]', h))), ('نقاط تشويق', '…' in h or '...' in h)) if c]
            if w: bad.append(f'عنوان {q} ({"، ".join(w)}): {h}')
        for q, g in (E.get('tag') or {}).items(): g in TAGS or bad.append(f'وسم مجهول: {g}')
        N = E.get('note') or {}
        if len(N) > 3 or any(len(z) > 240 for z in N.values()): bad.append('note: ثلاث على الأكثر، كل واحدة 240 حرفًا على الأكثر')
        for q, v in (E.get('rep') or {}).items():
            z = json.dumps(ids.get(q) or {}, ensure_ascii=False)
            for a, b in v['r']:
                if a not in z: bad.append(f'rep {q}: لا يوجد في النص: {a}')
            if not v.get('n'): bad.append(f'rep {q}: اكتب في n ما الذي صُحّح')
        if len(show) != len(set(show)): bad.append('مادة مختارة مرتين')
        if bad or u or len(E.get('ov', '')) > 420: sys.exit(f'لم يُحفظ. أرقام مجهولة: {bad} حقول مجهولة: {u} طول الافتتاحية: {len(E.get("ov", ""))}')
        os.makedirs(os.path.join(R, 'ed'), exist_ok=True)
        with open(os.path.join(R, 'ed', f'{d}-{p}.json'), 'w', encoding='utf8') as h: json.dump(E, h, ensure_ascii=False, indent=1)
        print('حُفظت', f'{d}-{p}')
