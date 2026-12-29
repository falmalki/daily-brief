"""يحوّل نتيجة استعلام «سجل المصروفات» إلى reader/data/exp.json. مجاميع فقط، بلا عمليات.
الاستعمال: python3 reader/engine/exp.py YYYY-MM نتيجة.json"""
import datetime, json, pathlib, sys
m, src = sys.argv[1], json.load(open(sys.argv[2], encoding='utf8'))
rows = src['results'] if isinstance(src, dict) else src
if not rows: sys.exit('لا نتائج، لم يتغير الملف')
g = lambda k: [r for r in rows if r['k'] == k]
days = {r['x']: r['s'] for r in g('day')}
assert days and all(d.startswith(m) for d in days), 'أيام خارج الشهر'
assert sum(r['s'] for r in g('cat')) <= sum(days.values()) + .5, 'المجاميع غير متسقة'
p = pathlib.Path(__file__).parent.parent / 'data/exp.json'
D = json.loads(p.read_text(encoding='utf8')) if p.exists() else {}
D[m] = {'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'), 'days': days,
        'cat': [[r['x'], r['s'], r['n']] for r in g('cat')], 'place': [[r['x'], r['s'], r['n']] for r in g('place')]}
p.write_text(json.dumps(D, ensure_ascii=False, indent=1), encoding='utf8')
print(m, round(sum(days.values()), 2), len(days))
