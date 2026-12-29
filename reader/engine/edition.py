#!/usr/bin/env python3
"""أداة رئيس التحرير.
  python3 reader/engine/edition.py list 2026-12-30 am    مواد الطبعة بأرقامها
  python3 reader/engine/edition.py save 2026-12-30 am اختيار.json    يتحقق من الأرقام ثم يكتب reader/data/ed/2026-12-30-am.json
الحقول (كلها اختيارية): ov افتتاحية، lead خبر أول وثلاثة بعده (صباحًا)، why سبب اختيار الأول، holy آية وحديث، pick {ai,sci,cul,soc,her} صباحًا أو {day,slow} مساءً،
poe، k {رقم: باب} تصحيح التصنيف، same [[رقم,رقم]] ضم المكرر، pair {to,verse} بيت يناسب خبرًا، fw وforum وprompt رقم واحد لكل منها (مساءً).
ما لم يُختر لا يُحذف: يظهر في «بقية النشرة»."""
import json, os, sys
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
    if p == 'pm':
        o += [('forum', x) for e in load('forum.json') if e['date'] == d for x in e['items']]
        o += [('prompts', x) for x in load('prompts.json') if x['date'] == d]
    return o
if __name__ == '__main__':
    cmd, d, p = sys.argv[1:4]; L = items(d, p); ids = {eid(x): x for _, x in L}
    if cmd == 'list':
        for a, x in L: print(eid(x), '|', a, '|', x.get('k', ''), '|', x.get('s', ''), '|', x['t'], '|', (x.get('d') or ' / '.join(' ... '.join(v) for v in x.get('vs', [])) or '').replace('\n', ' ')[:420], '|', x.get('u', ''))
    else:
        E = json.load(open(sys.argv[4], encoding='utf8')); bad = []
        def chk(v):
            if isinstance(v, str): ids.get(v) or bad.append(v)
            elif isinstance(v, list): [chk(z) for z in v]
            elif isinstance(v, dict): [chk(z) for z in v.values()]
        for f in ('lead', 'holy', 'pick', 'poe', 'same', 'pair', 'fw', 'forum', 'prompt'): chk(E.get(f) or [])
        chk(list((E.get('k') or {}).keys()))
        u = set(E) - set('ov lead why holy pick poe k same pair fw forum prompt'.split())
        if bad or u or len(E.get('ov', '')) > 420: sys.exit(f'لم يُحفظ. أرقام مجهولة: {bad} حقول مجهولة: {u} طول الافتتاحية: {len(E.get("ov", ""))}')
        os.makedirs(os.path.join(R, 'ed'), exist_ok=True)
        with open(os.path.join(R, 'ed', f'{d}-{p}.json'), 'w', encoding='utf8') as h: json.dump(E, h, ensure_ascii=False, indent=1)
        print('حُفظت', f'{d}-{p}')
