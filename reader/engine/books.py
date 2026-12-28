"""يكمل بيانات الكتب الواردة في النشرات من Goodreads وOpen Library، ويحفظها في data/books.json"""
import sys,json,glob,re,time,urllib.request,urllib.parse,datetime
D=sys.argv[1]; LIMIT=int(sys.argv[2]) if len(sys.argv)>2 else 120
F=D+'/books.json'; today=datetime.date.today().isoformat()
UA={'User-Agent':'Mozilla/5.0 (compatible; daily-brief-reader; +https://github.com/falmalki/daily-brief)','Accept-Language':'ar,en'}
def norm(t):
    t=re.sub('[\u064B-\u065F\u0670\u0640]','',str(t).lower())
    return re.sub('[أإآ]','ا',t).replace('ة','ه').replace('ى','ي')
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20) as r: return r.read().decode('utf8','replace')
def goodreads(t):
    out=[]
    for x in json.loads(get('https://www.goodreads.com/book/auto_complete?format=json&q='+urllib.parse.quote(t)))[:5]:
        c=x.get('imageUrl') or ''
        out.append({'t':x.get('bookTitleBare') or x['title'],'a':(x.get('author') or {}).get('name',''),'n':x.get('numPages') or 0,
          'c':'' if 'nophoto' in c else re.sub(r'\._S[XY]\d+_','._SX120_',c),'u':'https://www.goodreads.com/book/show/'+str(x['bookId'])})
    return out
def details(o):
    m=re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>',get(o['u']),re.S)
    if not m: return
    i=o['u'].rsplit('/',1)[1]
    for k,v in json.loads(m[1])['props']['pageProps'].get('apolloState',{}).items():
        if k.startswith('Book:') and str(v.get('legacyId'))==i and v.get('details'):
            d=v['details']
            if d.get('publisher'): o['p']=d['publisher']
            if d.get('publicationTime'): o['y']=datetime.datetime.fromtimestamp(d['publicationTime']/1000,datetime.timezone.utc).year
            if d.get('isbn13') or d.get('isbn'): o['i']=d.get('isbn13') or d['isbn']
def openlib(t):
    j=json.loads(get('https://openlibrary.org/search.json?limit=5&fields=title,author_name,publisher,first_publish_year,isbn,cover_i,key&q='+urllib.parse.quote(t)))
    return [{'t':x['title'],'a':'، '.join(x.get('author_name',[])[:2]),'p':(x.get('publisher') or [''])[0],'y':x.get('first_publish_year') or 0,
      'i':next((s for s in x.get('isbn',[]) if len(s)==13),''),'c':f"https://covers.openlibrary.org/b/id/{x['cover_i']}-M.jpg" if x.get('cover_i') else '','u':'https://openlibrary.org'+x['key']} for x in j['docs']]
try: B=json.load(open(F,encoding='utf8'))
except Exception: B={}
T={}
for f in glob.glob(D+'/days/*.json'):
    j=json.load(open(f,encoding='utf8'))
    for s in (j.values() if isinstance(j,dict) else j):
        for z in s['items']:
            if z.get('b'): T.setdefault(norm(z['b']),z['b'])
err=n=0
for k,t in T.items():
    old=B.get(k)
    if old and (old['o'] or (datetime.date.today()-datetime.date.fromisoformat(old['at'])).days<14): continue
    if n>=LIMIT or err>5: break
    n+=1; o=[]; ok=False
    for fn in (goodreads,openlib):
        try: o=fn(t); ok=True
        except Exception as e: err+=1; print(fn.__name__,t,e)
        if o: break
        time.sleep(1)
    for x in [x for x in o if 'goodreads' in x['u'] and norm(x['t'])==k][:2] or [x for x in o if 'goodreads' in x['u']][:1]:
        time.sleep(1)
        try: details(x)
        except Exception as e: print('details',t,e)
    if ok: B[k]={'at':today,'o':[{a:b for a,b in x.items() if b} for x in o]}
json.dump(B,open(F,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'),sort_keys=True)
print('عناوين',len(T),'بُحث',n,'وُجد',sum(bool(v['o']) for v in B.values()))
