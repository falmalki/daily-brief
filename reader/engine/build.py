#!/usr/bin/env python3
"""يجمع نشرات المستودع falmalki/daily-brief في ملفات بيانات الموقع.
الاستعمال: python3 build.py <مجلد المستودع> <مجلد data> [--since YYYY-MM-DD]
يقرأ كل نسخة محفوظة في سجل git (لا الملفات الحالية وحدها)، فيبقى العدد في الموقع
وإن حذفه المستودع لاحقا. الأعداد الموجودة في data من قبل لا تُحذف أبدا."""
import subprocess, re, json, os, sys, datetime
from bs4 import BeautifulSoup, NavigableString
import shelf

MONTHS = {m: i + 1 for i, m in enumerate('يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split())}
DIAC = re.compile(r'[\u064B-\u065F\u0670\u0640]')
SKIP_H = ('محفوظاتي', 'حسابات مرشّحة', 'حسابات مرشحة', 'الأكثر تداولًا على إكس', 'استراحة')
RIYADH = datetime.timezone(datetime.timedelta(hours=3))

def agent_of(p):
    if re.fullmatch(r'\d{4}-\d\d-\d\d-ar\.html', p): return 'grok', ''
    if re.fullmatch(r'\d{4}-\d\d-\d\d-noon-ar\.html', p): return 'grok', 'noon'
    if p == 'index.html': return 'grok', ''
    if p.startswith('trial/'): return 'grok', 'trial'
    if p.startswith('hermes/'): return 'hermes', ''
    if p.startswith('Claude_Brief/'): return 'claude-am', ''
    if p.startswith('Claude_Nashra/'): return 'claude-pm', ''
    if p == 'Muse_Brief/index.html': return 'muse', ''
    if p == 'Instinct_Brief/index.html': return 'instinct', ''
    if p == 'morning.html' or p.startswith('morning/'): return 'early', ''
    if p == 'Podcast_Last3/index.html': return 'podcast', ''
    if p == 'Evening_Readings/index.html' or re.fullmatch(r'Evening_Readings/\d{4}-\d\d-\d\d\.html', p): return 'evening', ''
    if p == 'Fawaid/index.html' or re.fullmatch(r'Fawaid/\d{4}-\d\d-\d\d\.html', p): return 'fawaid', ''
    return None, None

# لا يُقترح كتاب إلا إذا ارتبط العنوان بكلمة «كتاب» أو «رواية» ارتباطا مباشرا، وما بينهما اسم المؤلف لا غير.
# «ترجمة كتاب طارق علي التي تصدرها «تكوين»» اسم دار نشر، لا عنوان كتاب
BOOK = re.compile(r'(?<!\w)[وفبلك]?(?:كتاب|كتابه|كتابها|كتابي|رواية|روايته|روايتها|ديوان|ديوانه|ديوانها)\s+((?:[^«»\n.،؛:]{0,40}\s)?)«([^»]{3,80})»')
NOTB = re.compile(r'(?<!\w)[وف]?(?:الذي|التي|اللذين|الذين|أن|أنه|بأنه|لأن|كان|كانت|على|في|من|إلى|عن|عند|مع|ثم|بعد|قبل|صاحب|سيرة|بالمثل|جائزة|سلسلة|مبادرة|مشروع|بحسب|قال|معرض|دار|منشورات|مكتبة|مجلة|صحيفة|رقم|غلاف|فصل|مقصود|تصدر\w*|يصدر\w*|صدر\w*|أصدر\w*|تنشر\w*|ينشر\w*|نشر\w*|ترجم\w*|يسمي\w*|يصف\w*)(?!\w)')
INTRO = re.compile(r'مقدمة\s+«([^»]{3,80})»')

def book_of(x):
    if x.get('vs') or x.get('vl') or x['s'] in ('ماذا تنتظر', 'البودكاست'): return ''
    for f in (x['t'], x.get('d') or ''):
        for m in BOOK.finditer(f):
            if not NOTB.search(m.group(1)) and not re.match(r'(باب |يروي|لم تعد|أما بعد|جولة مصو|ما لنفس|ليس لنا)', m.group(2)): return m.group(2).strip()
    m = INTRO.search(x['t'])
    return m.group(1).strip() if m and re.search(r'(?<!\w)[وفبلك]?كتاب(?!\w)', x.get('d') or '') else ''

def fix_poem(x):
    """ميوز يضع الأبيات وشرحها ومعانيها ومصدرها في كتلة واحدة، سطرا لكل منها. البيت وحده ما فيه «...» بين شطرين"""
    L = x.get('vl')
    if not L or not any(re.search(r'\S\s*(?:\.{3}|…)\s*\S', l) for l in L): return
    vs, d, g, m = [], [], [], []
    for l in L:
        if re.match(r'(?:كلمات صعبة|معاني الكلمات)\s*:', l): g.append(re.sub(r'^[^:]*:\s*', '', l))
        elif re.fullmatch(r'\(.{4,160}\)\.?', l): m.append(l.strip('(). '))
        elif len(h := re.split(r'\s*(?:\.{3}|…)\s*', l)) == 2 and all(h) and len(l) < 110: vs.append(h)
        else: d.append(re.sub(r'^الشرح\s*:\s*', '', l))
    del x['vl']; x['vs'] = vs
    for k, v in (('d', d), ('g', g), ('m', m)):
        if v: x[k] = ' '.join(filter(None, [x.get(k), *v]))

# موضوع كل مادة: من قسمها إن كان صريحا، وإلا من كلماتها. تصنيف آلي للأيام التي لا موجز مكتوبا لها
SEC_K = {}
for k, v in dict(nxt='ماذا تنتظر|ماذا يستحق المتابعة غدًا|ماذا يستحق المتابعة غداً|قيد المتابعة|أسبوعك|ماذا تغيّر منذ أمس', alm='التقويم الزراعي|التقويم الشعبي', poe='أدب|شعر',
                 her='دين|دين وتراث|في ظلال آية|من وحي حديث|فوائد', pod='البودكاست|English Podcasts (45)|البودكاستات العربية (9)', spo='كرة القدم|رياضة|الرياضة',
                 lib='من مكتبتك|من مفضلتك|من اشتراكاتك').items():
    for x in v.split('|'): SEC_K[x] = k
# لكل باب كلمات قوية (2) وكلمات مساندة (1). العنوان يزن ثلاثة أضعاف المتن
B0, B1 = r'(?<![\w])(?:[وفبلك]?(?:ال|لل)?)', r'(?![\w])'
nd = lambda t: re.sub('[\u064B-\u0652\u0670\u0640]', '', t or '')   # بلا تشكيل، وإلا بدت «تُكتب» كأنها «كتب»
def rx(l, end=True): return re.compile(B0 + '(?:' + nd(l) + ')' + (B1 if end else ''), re.I)
WORDS = [
 ('spo', rx(r'دوري|مباراة|مباريات|ليفربول|أرسنال|تشيلسي|مانشستر|برشلونة|ريال مدريد|هاتريك|كأس العالم|كأس السوبر|الشوط الأول|الشوط الثاني|هجمة مرتدة|هجمتها المرتدة|منتخب|البوكسينغ داي|بوكسينغ داي'), None),
 ('ai', rx(r'ذكاء اصطناعي|ذكاء الاصطناعي|الذكاء الاصطناعي|OpenAI|أوبن إيه آي|ChatGPT|شات جي بي تي|GPT\S*|Claude|Anthropic|أنثروبيك|Gemini|DeepSeek|Qwen|Llama|Mistral|Grok|xAI|نماذج لغوية|نموذج اللغوي|LLM\w*|Codex|إنفيديا|Nvidia|AGI|AI|روبوت محادثة|مواءمة|Hermes Agent|OpenClaw|Glasswing|غلاسوينغ|التنسورات'), rx(r'نموذج|نماذج|وكلاء|وكيل|بوتات|روبوت|حوسبة الفائقة|البوت')),
 ('dev', rx(r'GitHub|مفتوح المصدر|برمجة|مبرمج\w*|برمجي\w*|برمجيات|Python|Rust|Linux|لينكس|كود|شفرة|JavaScript|SQLite|قاعدة بيانات|روبي|لوا|متصفح|دبيان|Obsidian|أوبسيديان|SHA\S*|JSON|glibc|خوادم|مترجم أسرع|طابعة|كرت الرسوميات|فأرة بشرية|GPU'), rx(r'خوارزمي\w*|أندرويد|Android|iOS|macOS|آبل|Apple|تطبيق|تشفير|ثغرة|هاتف\w*|بروتوكول')),
 ('sci', rx(r'خرف|الزهايمر|تفاضل الآلي|صدمة منفردة|رياضيات|arXiv|برهان|مبرهنة|لانغلاندز|بايز|الجذر التكعيبي|الشرائح التكعيبية|طرق الدقة|أنماط زهرية|بحساب فيزيائي|فيزياء|فيزيائي|علماء|فلك|كوكب|ناسا|NASA|وراث\w*|جينوم|لقاح|بيولوج\w*|كيمياء|احتراق|لهب|شهب|تلسكوب|نيزك|حفري\w*|أحفور\w*|زرعة|الطحالب|كاشف الدخان|الصحة النفسية|يحكم الطب|الواعي|واعون'), rx(r'دراسة|دراسات|فضاء|دماغ|مناخ|طب|طبي\w*|صحة|مرض|علمي\w*|تجربة|كمومي\w*|قمر|حرارة')),
 ('her', rx(r'جاحظ|ابن جني|ابن عقيل|ابن بشر|تاريخ نجد|تراث|تراثي\w*|محدّث\w*|فقه|أصوليون|صحابة|قرآن|حديث النبوي|سيبويه|الخليل بن أحمد|مخطوط\w*|نسّاخ|أموي\w*|عباسي\w*|معجم|دارة الملك'), rx(r'سورة|آية|حديث|إمام|إسلامي\w*|بلاغة')),
 ('soc', rx(r'بيتكوين|عملة المشفرة|عملات المشفرة|اقتصاد|اقتصادي\w*|نفط|أسواق|تضخم|استثمار|بطالة|توظيف|عقود|حكومة|رئيس الوزراء|انتخاب\w*|حرب|غزة|إيران|أوكرانيا|روسيا|ترامب|محكمة|محاكم|قضية معلّقة|قضية معلقة|شرطة|جريمة|عنف|هجرة|مجتمع المشهدي|خبرات وطنية|جاسوساً|نظارات الذكية|نظارات ميتا|بيع الهوايات|بيع .علاج. التمرير|القهوة|العالم صار أفضل|مياهاً|التحليل الفني'), rx(r'سوق|صين|وزارة|قضاء|سياس\w*|عمل|تعليم|مدارس|جامعات|مجتمع|استطلاع|نمو|خصوصية')),
 ('cul', rx(r'كتاب|كتب|كاتب|رواية|روايات|روائ\w*|شاعر|أدب|أدبي\w*|فيلم|سينما|مسلسل|معرض|متحف|فنان\w*|لوحة|لوحاته|موسيقى|مسرح|ثقافة|ثقافي\w*|فصحى|دار نشر|دور النشر|قصة قصيرة|رقص|بوليوود|الكتابة|أقراص المدمجة|مجلة|هاري بوتر|تصميم'), rx(r'لغة|عربية|ترجمة|قراءة|نقد|قصة|فكرة|فلسفة'))]
DEF_K = {'أداة أو فكرة عملية من اليوم': 'ai', 'أداة أو فكرة عملية': 'ai', 'الثقافة': 'cul', 'ثقافة وأدب': 'cul', 'ثقافة': 'cul', 'ما صدر عربياً': 'cul', 'الثقافة والترفيه': 'cul', 'قراءة نهاية الأسبوع': 'cul', 'المعرفة والعلوم': 'sci', 'علوم ومعرفة': 'sci', 'العلوم': 'sci', 'ركن الرياضيات': 'sci',
         'العالم': 'soc', 'الاقتصاد والأسواق': 'soc', 'الشرق الأوسط والسعودية': 'soc', 'الوكلاء والبوتات': 'ai', 'التقنية والذكاء الاصطناعي': 'ai', 'تقنية وذكاء اصطناعي': 'ai', 'فكرة معرفية': 'her', 'مختارات من "لأجلك"': 'ai'}

def topic(x):
    s = x['s']
    if s in SEC_K: return SEC_K[s]
    if x.get('vs') or x.get('vl'): return 'poe'
    if s == 'فكرة معرفية' and re.search(r'turath|shamela', x.get('u', '')): return 'her'
    d = nd(x.get('d'))[:260]; T = nd(x['t']); sc = {}
    for k, big, small in WORDS:
        n = 3 * min(2, len(set(big.findall(T)))) * 2 + min(3, len(set(big.findall(d)))) * 2
        if small: n += 3 * min(1, len(small.findall(T))) + min(2, len(set(small.findall(d))))
        if n: sc[k] = sc.get(k, 0) + n
    h = DEF_K.get(s)
    if h: sc[h] = sc.get(h, 0) + {'cul': 4, 'soc': 4, 'her': 3, 'ai': 5}.get(h, 2)
    return max(sc, key=lambda k: (sc[k], -[w[0] for w in WORDS].index(k))) if sc else 'cul'

P_K = [('code', r'OpenCode|Claude Code|برمج|بيانات|محاكاة|عددية|نمذجة'), ('teach', r'تدريس|تعليم|الدروس|المناهج|دورات|أكاديمي$'), ('res', r'بحث|نشر|أدبيات|منح|مؤتمرات|علمي'), ('write', r'كتابة|تحرير|ترجمة|صياغة|محتوى|النصوص|مراسلات|إبداع'),
       ('agent', r'^Muse|^Grok|وكلاء|أتمتة|روتين'), ('think', r'تفكير|قرار|تعلّم|دقة|مشكلات|استراتيج|مراجعة|البرومبت|معرفة|قراءة')]
P_K = [(k, re.compile(r)) for k, r in P_K]

def sp(t): return re.sub(r'\s+', ' ', t or '').strip()

def text(node, sep=' '):
    if node is None: return ''
    out = []
    def walk(n):
        for c in n.children:
            if isinstance(c, NavigableString): out.append(str(c).replace('\n', ' '))
            elif c.name == 'br': out.append('\n')
            elif c.name in ('p', 'div', 'li', 'blockquote', 'h3', 'h4', 'ul'): out.append('\n'); walk(c); out.append('\n')
            else: walk(c)
    walk(node)
    t = ''.join(out)
    t = re.sub(r'[ \t\u00a0]+', ' ', t); t = re.sub(r' *\n *', '\n', t); t = re.sub(r'\n{2,}', '\n', t)
    return re.sub(r' ([،.؛:؟!»)])', r'\1', t).strip()

def https(u):
    u = (u or '').strip()
    if u.startswith('http://'): u = 'https://' + u[7:]
    return u if u.startswith('https://') else ''

def links(node):  # الروابط الفريدة مع نصوصها
    r = []
    for a in node.find_all('a', href=True):
        u = https(a['href'])
        if u and u not in [x[1] for x in r]: r.append([sp(text(a)), u])
    return r

def verses_of(v):
    ls = [sp(x.get_text(' ')) for x in v.select('.verse-line')]
    if not ls: ls = [sp(x) for x in re.split(r'\n', v.get_text('\n') if v.find('br') else str(v.get_text()))]
    return [DIAC.sub('', l) for l in ls if l]

def clean(n):
    for t in n.select('button, svg, script, style, .acts, .actions, .num, .bdg, small, .dr-x, .fontctl'): t.decompose()
    return n

def parse_item(a, sec, agent=''):
    ls = links(a); it = {}
    t = a.get('data-title') or ''
    ch = a.select_one('.card-head') if agent in ('evening', 'fawaid') else None
    if ch:  # قراءات المساء والفوائد
        k = ch.select_one('.src, .topic'); d = a.select_one('.desc')
        o = dict(s=sp(text(ch.select_one('.topic'))) if ch.select_one('.topic') else sec, t=sp(text(a.select_one('.title'))), d=text(d) if d else '', u=ls[0][1] if ls else '')
        if k and 'src' in k.get('class', []): o['m'] = sp(text(k))
        return {k: v for k, v in o.items() if v}
    h = a.find(['h3', 'h4']) or a.select_one('.title')
    if h is not None: t = text(h).replace('\n', ' ') or t
    u = https(a.get('data-url')) or (ls[0][1] if ls else '')
    c = clean(BeautifulSoup(str(a), 'lxml').body)
    b = c.select_one('.b')
    if b: it['ok'] = sp(text(b)); b.decompose()
    holy = any(k in sec for k in ('آية', 'حديث'))
    v = None if holy else c.select_one('.verse, .verses')
    if v: it['vl'] = verses_of(v); v.decompose()
    ed = c.select_one('.ed')
    if ed: it['c'] = re.sub(r'^تعليق المحرر:\s*', '', text(ed)); ed.decompose()
    ex = c.select_one('.expl')
    if ex:
        if ex.b: ex.b.decompose()
        it['c'] = text(ex); ex.decompose()
    q = c.find('blockquote')
    if q: it['q'] = text(q); q.decompose()
    if 'tw' in (a.get('class') or []):
        who = c.select_one('.hd'); it['m'] = sp(who.get_text()) if who else ''
        tw = c.select_one('.twt'); d = text(tw) if tw else a.get('data-text', '')
        d = sp(d)
        if len(d) <= 220: t, d = d, ''
        else:
            k = d.rfind(' ', 0, 120); t, d = d[:k] + '…', '…' + d[k:]
        c = None
    if c is not None:
        idt = c.select_one('.idate')
        if idt: it['m'] = sp(idt.get_text(' ')); idt.decompose()
        for x in c.select('h3, h4, .title, .src, a.src, .url, .kicker, .twf, .meta'): x.decompose()
        if a.name == 'li':
            la = [sp(text(x)) for x in c.find_all('a')]
            for x in c.find_all('a'): x.decompose()
            rest = text(c).strip(' —·:')
            if la and len(rest) < 30 and len(la[0]) > len(rest):
                t = la[0]; it['m'] = rest
                c.clear()
            fb = c.find('b')
            if fb and not t:
                t = sp(text(fb)).rstrip(':').strip(); fb.decompose()
        d = text(c).strip(' —·:')
        if a.name == 'li' and not t:
            t, d = d.replace('\n', ' '), ''
            if len(t) > 170:
                m = re.search(r'[.؛:؟!]\s', t[40:170]); k = 40 + m.end() if m else 0
                if k: t, d = t[:k].strip(' .:؛'), t[k:]
    if not t: return None
    if holy: t = re.sub(r'^(في ظلال آية|من وحي حديث)\s*—\s*', '', t)
    t = sp(t).replace('*', '')
    if d: d = d.replace('*', '')
    if holy and 'حديث' in sec:  # العنوان «رواه مسلم» لا يدل على شيء: خذ أول المتن
        m = re.search(r'[«"“]([^»"”]{12,})[»"”]', d or '')
        if m and len(t) < 40:
            w = sp(DIAC.sub('', m.group(1))).split(' '); t = '«' + ' '.join(w[:9]).strip(' ،.؛') + ('…»' if len(w) > 9 else '»')
    it.update(s=sec, t=t)
    if d: it['d'] = d
    if u: it['u'] = u
    if len(ls) > 1:
        ex = [x for x in ls if x[1] != u and len(x[0]) > 2 and not x[0].startswith('http') and 'فتح على' not in x[0]]
        if ex: it['l'] = ex[:4]
    return {k: v for k, v in it.items() if v}

def section_nodes(h):
    r = []
    for n in h.find_next_siblings():
        if n.name == 'h2' or n.name == 'footer' or n.find('h2'): break
        r.append(n)
    return r

def parse_dom(b, agent):
    items, intro = [], []
    for x in b.select('nav, .topbar, aside, #rtb, footer.pg'): x.decompose()
    if agent == 'fawaid': return [], [i for i in (parse_item(x, 'فوائد', agent) for x in b.select('article')) if i]
    for h in b.find_all('h2'):
        sec = sp(h.get_text(' '))
        if not sec or any(k in sec for k in SKIP_H): continue
        nodes = section_nodes(h)
        if sec == 'ملاحظة المحرر':
            for n in nodes:
                li = n.find_all('li')
                intro += [text(x).replace('\n', ' ') for x in li] if li else [x for x in text(n).split('\n') if x]
            continue
        sec = re.sub(r'^[^\w«]+', '', sec).strip() or sec
        for n in nodes:
            if agent == 'podcast':
                for c in ([n] if 'card' in (n.get('class') or []) else n.select('.card')):
                    eps = [dict(s=sec, t=sp(e.a.get_text(' ')), u=https(e.a['href']), m=sp(c.h3.get_text(' ')) + ' · ' + sp(e.select_one('.epmeta').get_text(' ') if e.select_one('.epmeta') else '')) for e in c.select('.ep') if e.a]
                    items += eps
                continue
            arts = [n] if n.name == 'article' else n.find_all('article')
            if arts:
                for a in arts: items.append(parse_item(a, sec, agent))
                continue
            if 'sacred' in (n.get('class') or []) or n.select_one('.sacred') is not None and n.name == 'div':
                c = clean(n); ls = links(c)
                for x in c.find_all('a'): x.decompose()
                d = text(c)
                if d: items.append({k: v for k, v in dict(s=sec, t=sec, d=d, u=ls[0][1] if ls else '').items() if v})
                continue
            lis = [l for l in n.find_all('li') if not l.find('li')]
            if lis:
                for l in lis: items.append(parse_item(l, sec, agent))
            elif 'note' in (n.get('class') or []) and n.name == 'div':
                c = clean(n); ls = links(c); fb = c.find('b'); t = sp(text(fb)) if fb else ''
                if fb: fb.decompose()
                d = text(c)
                if t or d: items.append({k: v for k, v in dict(s=sec, t=t or sec, d=d, u=ls[0][1] if ls else '').items() if v})
    return intro, [i for i in items if i]

def parse_json(j):
    intro = [j['thread']] if j.get('thread') else list(j.get('editorNote') or [])
    items = []
    for x in j.get('items', []):
        s = x.get('section', '')
        o = dict(s=re.sub(r'^[^\w«]+', '', s).strip() or s, t=sp(x.get('title')), d=x.get('description'), u=https(x.get('url')), v=x.get('via'),
                 c=x.get('comment'), x=x.get('counter'), g=x.get('gloss'), ok=x.get('verify'), q=x.get('quote'),
                 m=x.get('meta') or x.get('libDate') or x.get('domain'), tb=x.get('table'), tag=x.get('tag'), p=x.get('poet'))
        if x.get('verses'):
            o['vs'] = [[DIAC.sub('', str(h)) for h in (v if isinstance(v, list) else [v])] for v in x['verses']]
            d = re.sub(r'[^\w]', '', DIAC.sub('', o['d'] or ''))
            if d and d[:40] == re.sub(r'[^\w]', '', ''.join(h for v in o['vs'] for h in v))[:40]: o['d'] = None
        elif 'أدب' in s and o['d'] and ' / ' in o['d']:
            o['vl'] = [DIAC.sub('', l.strip()) for l in o['d'].split(' / ')]; o['d'] = None
        items.append({k: v for k, v in o.items() if v})
    return intro, items

def ar_date(s):
    s = s.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
    m = re.search(r'(\d{1,2}) (' + '|'.join(MONTHS) + r') (\d{4})', s)
    return f'{m.group(3)}-{MONTHS[m.group(2)]:02d}-{int(m.group(1)):02d}' if m else ''

def parse(html, agent, path):
    m = re.search(r'<script[^>]*type="?application/json"?[^>]*id="?(?:brief-data|edition)"?[^>]*>(.*?)</script>', html, re.S) \
        or re.search(r'<script[^>]*id="?(?:brief-data|edition)"?[^>]*>(.*?)</script>', html, re.S)
    if m and agent.startswith('claude'):
        j = json.loads(m.group(1)); intro, items = parse_json(j); return j['date'], intro, items
    b = BeautifulSoup(re.sub(r'data:[a-z/+\-0-9]+;base64,[A-Za-z0-9+/=]+', '', html), 'lxml')
    ti = b.title.get_text() if b.title else ''
    pd = re.search(r'\d{4}-\d\d-\d\d', path)
    date = pd.group(0) if pd else ar_date(ti) or ar_date(b.get_text(' ')[:600])
    intro, items = parse_dom(b.body, agent)
    return date, intro, items

def prompts(html):
    """برومبتات Prompt_Ideas: عدد اليوم وأرشيفه كله، كل برومبت بتاريخه وبابه."""
    b = BeautifulSoup(re.sub(r'data:[a-z/+\-0-9]+;base64,[A-Za-z0-9+/=]+', '', html), 'lxml'); out = []
    def take(x, date):
        g = lambda q: x.select_one(q)
        if not (g('.title') and x.pre): return
        a = g('a.source'); o = dict(date=date, t=sp(text(g('.title'))), d=text(g('.desc')) if g('.desc') else '', p=x.pre.get_text().strip(),
             c='، '.join(sp(t.get_text()) for t in x.select('.tag')), u=https(a['href']) if a else '')
        out.append({k: v for k, v in o.items() if v})
    h1 = b.find('h1'); today = ar_date(h1.get_text()) if h1 else ''
    for x in b.select('details.prompt-card'):
        day = x.find_parent('details', class_='archive-day')
        take(x, ar_date(day.summary.get_text(' ')) if day else today)
    # الشكل الجديد منذ 28 ديسمبر 2026: بطاقات article.card، والتاريخ رقمي في الرأس وفي عناوين الأرشيف، والباب عنوان القسم
    m = re.search(r'\d{4}-\d\d-\d\d', b.select_one('.hero').get_text(' ')) if b.select_one('.hero') else None; date, sec = m[0] if m else '', ''
    for x in b.select('h2.sec-title, h3.day-title, article.card'):
        if x.name == 'h3': date = x.get_text().strip()
        elif x.name == 'h2': sec = next((n for n in ('Claude Code', 'OpenCode', 'Grok', 'Muse') if n in x.get_text()), '')
        elif date and x.select_one('.title') and x.pre:
            a, d = x.select_one('a.src-link'), x.select_one('.desc')
            o = dict(date=date, t=sp(text(x.select_one('.title'))), d=text(d) if d else '', p=x.pre.get_text().strip(), c=sec, u=https(a['href']) if a else '')
            out.append({k: v for k, v in o.items() if v})
    return out

def main():
    repo, out = sys.argv[1], sys.argv[2]
    since = sys.argv[sys.argv.index('--since') + 1] if '--since' in sys.argv else None
    g = lambda *a: subprocess.run(['git', '-C', repo, '-c', 'core.quotepath=off', *a], capture_output=True).stdout.decode('utf8', 'replace')
    log = g('log', '--name-status', '--diff-filter=AM', '--format=C|%H|%at', *(['--since', since] if since else []))
    vers, cur = [], None
    for l in log.splitlines():
        if l.startswith('C|'): cur = l.split('|')[1:]
        elif '\t' in l and l.endswith('.html'):
            p = l.split('\t')[-1]; a, ed = agent_of(p)
            if a: vers.append((int(cur[1]), cur[0], p, a, ed))
    vers.sort(); best, bad, cache, hist = {}, [], {}, {}
    for at, h, p, a, ed in vers:
        blob = g('rev-parse', f'{h}:{p}').strip()
        if blob not in cache:
            try: cache[blob] = parse(g('cat-file', 'blob', blob), a, p)
            except Exception as e: cache[blob] = None; bad.append((p, h[:8], repr(e)))
        r = cache[blob]
        if not r or not r[0] or not r[2]: continue
        date, intro, items = r; k = '-'.join(x for x in (date, a, ed) if x)
        L = hist.setdefault(k, [])
        if L and L[-1]['_b'] == blob: continue
        tm = datetime.datetime.fromtimestamp(at, RIYADH).strftime('%Y-%m-%d %H:%M')
        L.append(dict(id=k, a=a, e=ed, date=date, at=tm, intro=intro, items=items, _b=blob, _t=at))
    # العدد هو آخر نسخة منه. وإن كانت نسخته الأولى مختلفة فعلا (لا تصحيحا) حُفظت عددا مستقلا
    keys = lambda i: {x.get('u') or x['t'] for x in i['items']}
    for k, L in hist.items():
        last, fst = L[-1], L[0]; f = keys(last)
        near = [v for v in L if len(keys(v) - f) / len(keys(v)) <= .6]
        i = dict(last); i['at'] = near[0]['at']; best[k] = i
        if fst not in near and last['_t'] - fst['_t'] > 10800 and fst['date'] + '-' + fst['a'] + '-noon' not in hist and fst['a'] != 'podcast':
            o = dict(fst); o['id'] = k + '-first'; o['e'] = 'first'; best[o['id']] = o
    os.makedirs(out, exist_ok=True)
    allm = {}
    dd = os.path.join(out, 'days'); os.makedirs(dd, exist_ok=True)
    for f in os.listdir(dd):
        if re.fullmatch(r'\d{4}-\d\d-\d\d\.json', f):
            for i in json.load(open(os.path.join(dd, f), encoding='utf8')): allm[i['id']] = i
    new = [k for k in best if k not in allm]
    for i in list(best.values()) + list(allm.values()):
        if i['a'] == 'podcast': continue
        for x in i['items']:
            fix_poem(x)
            b = book_of(x)
            if b: x['b'] = b
            else: x.pop('b', None)
    for i in list(best.values()) + list(allm.values()):
        for x in i['items']: x['k'] = topic(x)
    for k, i in best.items():
        i.pop('_b'); i.pop('_t'); i = {x: y for x, y in i.items() if y}
        allm[k] = i
    months = {}
    for i in allm.values(): months.setdefault(i['date'], []).append(i)
    for m, L in months.items():
        L.sort(key=lambda i: (i['date'], i['at']))
        with open(os.path.join(dd, m + '.json'), 'w', encoding='utf8') as f:
            f.write('[\n' + ',\n'.join(json.dumps(i, ensure_ascii=False, separators=(',', ':')) for i in L) + '\n]\n')
    idx = [dict(id=i['id'], a=i['a'], date=i['date'], at=i['at'], n=len(i['items']), **({'e': i['e']} if i.get('e') else {})) for i in sorted(allm.values(), key=lambda i: (i['date'], i['at']))]
    old = os.path.join(out, 'prompts.json'); P = {(x['date'], x['t']): x for x in (json.load(open(old, encoding='utf8')) if os.path.exists(old) else [])}
    f = os.path.join(repo, 'Prompt_Ideas', 'index.html')
    if os.path.exists(f):
        n0 = len(P)
        for x in prompts(open(f, encoding='utf8').read()):
            if x['date'] and (x.get('c') or (x['date'], x['t']) not in P): P[(x['date'], x['t'])] = x
        for x in P.values(): x['k'] = next((k for k, r in P_K if r.search(x.get('c') or x['t'].replace('ابحث', ''))), 'life')
        L = sorted(P.values(), key=lambda x: x['date'], reverse=True)
        with open(old, 'w', encoding='utf8') as h: h.write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L) + '\n]\n')
        print('برومبتات:', len(L), '| جديدة:', len(L) - n0)
    # وقت آخر وصول لكل نشرة: يظهر في الصفحة ليُعرف ما وصل وما تأخر
    last = {}
    for i in allm.values():
        if not i.get('e') and i['at'] > last.get(i['a'], ''): last[i['a']] = i['at']
    xl, new_dirs, warn = shelf.run(repo, out); last.update(xl)
    h = g('log', '-1', '--format=%at', '--', 'Prompt_Ideas/index.html').strip()
    if h: last['prompts'] = datetime.datetime.fromtimestamp(int(h), RIYADH).strftime('%Y-%m-%d %H:%M')
    if h and os.path.exists(old) and last['prompts'][:10] > max(x['date'] for x in json.load(open(old, encoding='utf8'))): warn.append('Prompt_Ideas ' + last['prompts'][:10])
    warn += sorted({p + ' ' + h[:7] for p, h, _ in bad})
    # المجلدات التي أثبتت أنها قرأت EDITORIAL.md: وسم <meta name="editorial" content="رقم الإصدار"> في صفحة العدد
    ack = {}
    for d in sorted(os.listdir(repo)):
        fp = os.path.join(repo, d, 'index.html')
        m = re.search(r'<meta[^>]*name=["\']?editorial["\']?[^>]*content=["\']?([\w.]+)', open(fp, encoding='utf8', errors='replace').read(200000)) if d != 'reader' and os.path.exists(fp) else None
        if m: ack[d] = m[1]
    pj = os.path.join(out, 'papers.json'); pe = json.load(open(pj, encoding='utf8')) if os.path.exists(pj) else []
    must = sum(1 for x in pe[0]['items'] if x.get('must')) if pe else 0
    now = datetime.datetime.now(RIYADH).strftime('%Y-%m-%d %H:%M')
    ip = os.path.join(out, 'index.json'); old = json.load(open(ip, encoding='utf8')) if os.path.exists(ip) else {}
    if old.get('issues') == idx and old.get('last') == last and old.get('new', []) == new_dirs and old.get('warn', []) == warn and old.get('ack', {}) == ack and old.get('must', 0) == must: now = old['updated']  # لا جديد: لا تغيّر الملف
    with open(ip, 'w', encoding='utf8') as f:
        f.write('{"updated":"%s","last":%s,"new":%s,"warn":%s,"must":%d,"ack":%s,"issues":[\n' % (now, json.dumps(last, sort_keys=True), json.dumps(new_dirs, ensure_ascii=False), json.dumps(warn, ensure_ascii=False), must, json.dumps(ack)) + ',\n'.join(json.dumps(i, ensure_ascii=False, separators=(',', ':')) for i in idx) + '\n]}\n')
    print('أعداد:', len(idx), '| جديدة:', len(new), new[:12], '| أخطاء:', bad)

if __name__ == '__main__': main()
