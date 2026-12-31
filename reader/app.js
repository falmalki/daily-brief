/* قراءاتي اليومية */
{
const $=i=>document.getElementById(i),app=$('app');
const OUT=!(self.claude&&claude.use);            // خارج Claude (GitHub Pages)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u||'')?u:'';
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const AG={'claude-am':['موجز Claude الصباحي','Claude صباحًا'],muse:['موجز Muse','Muse'],instinct:['موجز Instinct','Instinct'],'claude-pm':['نشرة Claude المسائية','Claude مساءً'],grok:['نشرة تويتر من Grok','Grok'],hermes:['نشرة Hermes التجريبية','Hermes'],early:['الموجز الصباحي الأول','الموجز الأول'],podcast:['حلقات البودكاست','بودكاست'],evening:['قراءات المساء','قراءات المساء'],fawaid:['الفوائد','الفوائد'],prompts:['البرومبتات','البرومبتات'],tips:['نصائح Claude','نصائح Claude'],forum:['مختارات linux.do','linux.do'],papers:['رادار الأبحاث','رادار الأبحاث'],digest:['الموجز','الموجز']};
const EDN={noon:'طبعة الظهيرة',trial:'طبعة تجريبية موسعة',reads:'قراءات المساء',first:'النسخة الأولى'};
const TP={ai:'الذكاء الاصطناعي',dev:'البرمجة والأدوات',sci:'الرياضيات والعلوم',soc:'المجتمع والاقتصاد',cul:'الثقافة والكتب',her:'التراث والدين',poe:'شعر',lib:'من محفوظاتك في X',pod:'البودكاست',nxt:'مواعيد ومتابعة',spo:'كرة القدم'};
const PM=a=>/^(claude-pm|grok|hermes|podcast|evening|fawaid)$/.test(a);
const RK=['claude-am','muse','instinct','early','claude-pm','grok','hermes','evening','fawaid','podcast'];
const MN='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' '),DN='الأحد الاثنين الثلاثاء الأربعاء الخميس الجمعة السبت'.split(' ');
const D=d=>{const [y,m,x]=d.split('-').map(Number);return new Date(y,m-1,x)};
const long=d=>{const t=D(d);return DN[t.getDay()]+' '+t.getDate()+' '+MN[t.getMonth()]};
const iso=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
const clock=s=>{const [h,m]=s.slice(11).split(':').map(Number);return ((h%12)||12)+':'+String(m).padStart(2,'0')+(h<12?' ص':' م')};
const cnt=n=>n===1?'مادة واحدة':n===2?'مادتان':n<11?n+' مواد':n+' مادة';
const norm=t=>String(t??'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const key=u=>{try{const x=new URL(u),q=x.searchParams.get('id')||x.searchParams.get('v')||'';return x.hostname.replace(/^www\./,'')+x.pathname.replace(/\/$/,'')+(q?'?'+q:'')}catch(e){return ''}};
/* مواقع تطلب اشتراكًا في الغالب. ما للقارئ فيه اشتراك يُستثنى من «اهتماماتي» */
const PAY=[['nytimes.com','نيويورك تايمز'],['newyorker.com','New Yorker'],['wsj.com','Wall Street Journal'],['ft.com','Financial Times'],['economist.com','The Economist'],['bloomberg.com','Bloomberg'],['washingtonpost.com','Washington Post'],['theatlantic.com','The Atlantic'],['thetimes.com','The Times'],['telegraph.co.uk','The Telegraph'],['newscientist.com','New Scientist'],['hbr.org','Harvard Business Review'],['foreignaffairs.com','Foreign Affairs'],['nybooks.com','New York Review of Books'],['lrb.co.uk','London Review of Books'],['theinformation.com','The Information'],['businessinsider.com','Business Insider'],['wired.com','Wired'],['technologyreview.com','MIT Technology Review']];
const PREF={};   // subs: ما لديه اشتراك فيه، mute: ما لا يريده
const paid=u=>{const h=host(u),p=h&&PAY.find(z=>h===z[0]||h.endsWith('.'+z[0]));return p&&!((PREF.subs||{}).l||[]).includes(p[0])?p:null};
const mk=u=>{const k=key(u);if(!k)return '';const p=new URL(u).searchParams.get('page');return p?k+'#'+p:k};
const hash=s=>{let a=5381,b=52711;for(const c of s){const n=c.codePointAt(0);a=(a*33^n)>>>0;b=(b*31+n)>>>0}return a.toString(36)+b.toString(36)};
const dr=t=>{t=String(t||'');return (t.match(/[\u0600-\u06FF]/g)||[]).length*2>=(t.match(/[A-Za-z]/g)||[]).length?'rtl':'ltr'};
const eid=x=>hash((x.u||'')+'|'+x.t);   // رقم المادة عند رئيس التحرير (reader/engine/edition.py)
const HD={},TG={};   // عنوان المحرر ووسم الحالة، مفتاحهما رقم المادة
const iid=x=>hash(x.u?key(x.u)+'|'+x.t:x.t);
const base=i=>i.slice(11).replace(/-(first|noon|trial|reads)$/,'');
let IDX=null,DB=null,dbOn=false,MCP=null,TH='';
const DAY={},SAVED={},BOOKS={},SKIP={},IDEAS={},RES={},EXP={},READ={},NOT={},VOTE={},SEEN={},FLAG={},POEM={},DIW={};
const toast=m=>{const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,2800)};

/* البيانات */
const get=async p=>{const r=await fetch(p+(OUT?'?t='+Math.floor(Date.now()/60000):''),{cache:'no-store'});if(!r.ok)throw new Error(r.status);return r.json()};
const file=f=>DAY[f]||(DAY[f]=get('data/'+f+'.json').then(l=>Object.fromEntries(l.map(i=>[i.id,i]))).catch(e=>{delete DAY[f];throw e}));
const dayF=d=>file(OUT?'days/'+d:d.slice(0,7));   // ملف لكل يوم خارج Claude، ولكل شهر داخله
const issue=async s=>(await dayF(s.date))[s.id];
const month=async m=>Object.assign({},...await Promise.all(days().filter(d=>d.startsWith(m)).map(dayF)));
const months=()=>[...new Set(IDX.issues.map(i=>i.date.slice(0,7)))].sort().reverse();
const days=()=>[...new Set(IDX.issues.map(i=>i.date))].sort();
const ofDay=d=>IDX.issues.filter(i=>i.date===d).sort((a,b)=>RK.indexOf(a.a)-RK.indexOf(b.a)||a.at.localeCompare(b.at));
let PQ=null;const allP=()=>PQ||(PQ=get('data/prompts.json').catch(e=>{PQ=null;throw e}));

/* شعارات المصادر */
const LG=self.LOGO||{};
const SRC=[[/^x\.com$|twitter/,'x','X'],[/theguardian/,'guardian','الغارديان'],[/nytimes/,'nyt','نيويورك تايمز'],[/github/,'github','GitHub'],[/reddit/,'reddit','Reddit'],[/ycombinator/,'hn','Hacker News'],[/arxiv/,'arxiv','arXiv'],[/anthropic|claude\.(ai|com)/,'claude','Claude'],[/spotify/,'spotify','Spotify'],[/youtu/,'youtube','YouTube'],[/tiktok/,'tiktok','TikTok'],[/medium\.com/,'medium','Medium'],[/wikipedia/,'wikipedia','ويكيبيديا'],[/nasa\.gov/,'nasa','NASA'],[/apple\.com/,'apple','Apple'],[/premierleague/,'premier','الدوري الإنجليزي'],[/obsidian/,'obsidian','Obsidian'],[/huggingface/,'hf','Hugging Face'],[/substack/,'substack',''],
[/aldiwan/,0,'الديوان','د','#7a3560'],[/shamela/,0,'المكتبة الشاملة','ش','#2c6a4f'],[/turath/,0,'تراث','ت','#7a5200'],[/aawsat/,0,'الشرق الأوسط','ش','#1f6b45'],[/bbc\./,0,'BBC','BBC','#111'],[/scientificamerican/,0,'Scientific American','SA','#20406b'],[/marginalrevolution/,0,'Marginal Revolution','MR','#3a5f3a'],[/aeon\.co/,0,'Aeon','Ae','#8c2f39'],[/theregister/,0,'The Register','R','#c4161c'],[/nautil/,0,'Nautilus','N','#14505c'],[/alfarhan/,0,'فؤاد الفرحان','ف','#40566b'],[/wired\.com/,0,'Wired','W','#111'],[/spa\.gov/,0,'واس','واس','#0d6b4f'],[/quran/,0,'المصحف الإلكتروني','ق','#1c6b5a'],[/sunnah/,0,'السنة','س','#2e6f73'],[/aleqt/,0,'الاقتصادية','ا','#b0432a'],[/newyorker/,0,'New Yorker','NY','#111'],[/arstechnica/,0,'Ars Technica','ars','#d1451b'],[/npr\.org/,0,'NPR','npr','#2b5a94'],[/themarginalian/,0,'The Marginalian','M','#a8791c'],[/bein/,0,'beIN','beIN','#5b2a86'],[/theconversation/,0,'The Conversation','C','#c8372d'],[/terrytao/,0,'Terence Tao','T','#334455'],[/lithub/,0,'Literary Hub','LH','#9a2f2f'],[/uefa/,0,'UEFA','U','#123a7a'],[/raseef22/,0,'رصيف22','22','#c2272d'],[/majalla/,0,'المجلة','م','#a3171d'],[/qafilah/,0,'القافلة','ق','#17807e'],[/futurism/,0,'Futurism','F','#b2287a'],[/epoch\.ai/,0,'Epoch AI','E','#0f6d73'],[/skysports/,0,'Sky Sports','sky','#0c3c84'],[/quantamagazine/,0,'Quanta','Q','#d3541e'],[/kitabh/,0,'كتابة','ك','#55407f'],[/notion/,0,'Notion','N','#222'],[/instinct/,0,'Instinct','I','#9a3b2a']];
const PAL=['#8c3050','#2f5d8a','#2f6d57','#8a5a12','#5d4591','#a0432b','#21646e','#6a5a2a'];
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
function src(u){
  const h=host(u),r=SRC.find(z=>z[0].test(h)),l=r&&r[1]&&LG[r[1]];
  if(l)return [r[2]||h.replace('.substack.com',''),`<i class="lg" style="--b:${l[1]}">${sv(l[0])}</i>`];
  const n=r?r[2]:h,a=r&&r[3]?r[3]:(h.split('.').slice(-2,-1)[0]||h||'؟').slice(0,1).toUpperCase(),c=r&&r[4]?r[4]:PAL[[...h].reduce((x,z)=>x+z.charCodeAt(0),0)%PAL.length];
  return [n,`<i class="lg" style="--b:${c}"><b data-w="${a.length}">${esc(a)}</b>${OUT&&h?`<img src="https://icons.duckduckgo.com/ip3/${esc(h)}.ico" alt="" loading="lazy" data-fav>`:''}</i>`];
}
const AB={muse:'M',instinct:'I',hermes:'H',early:'1',podcast:'♪',fawaid:'ف',evening:'م',prompts:'&gt;_',tips:'ن',forum:'L',papers:'R'};
const ag=a=>`<i class="ag" style="--b:var(--${a})">${/^claude/.test(a)&&LG.claude?sv(LG.claude[0]):a==='grok'&&LG.x?sv(LG.x[0]):`<b>${AB[a]||'؟'}</b>`}</i>`;
const IC={dw:'M4 20c1-7 6-14 16-16-1 8-6 13-13 13M4 20l5-6M9 12h6',el:'M5 12h.01M12 12h.01M19 12h.01',nt:'M6 4h9l4 4v12H6zM9 11h7M9 15h5',bk:'M12 6.500C9.500 4.800 6 4.500 3 5v13.500c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500V5c-3-.5-6.500-.2-9 1.500zM12 6.500V20M6 9.300l3 .4M6 12.800l3 .4M18 9.300l-3 .4M18 12.800l-3 .4',rd:'M1.500 13l4 4L14 8.500M10 16l1 1L21.500 6.500',up:'M7 11v9H3.500v-9zM7 11l4-8c1.600 0 2.600 1.100 2.400 2.700L13 9h5.500c1.300 0 2.200 1.200 1.900 2.400l-1.700 7c-.2.900-1 1.600-2 1.600H7',dn:'M17 13V4h3.500v9zM17 13l-4 8c-1.600 0-2.600-1.100-2.400-2.700L11 15H5.500c-1.300 0-2.200-1.200-1.900-2.400l1.700-7C5.500 4.700 6.300 4 7.300 4H17',sv:'M6 3h12v18l-6-4.500L6 21z',cp:'M9 9h11v11H9zM5 15H4V4h11v1',sh:'M12 15V3M8 6.500L12 3l4 3.500M5 12v8h14v-8',th:'M4 4h16v16H4zM8 12.300l2.800 2.800L16 9.500',
ai:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',dev:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',sci:'M9 3h6M10 3v6L4.500 19c-.6 1 .2 2 1.300 2h12.400c1.100 0 1.900-1 1.300-2L14 9V3M7.500 15h9',soc:'M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M3 10l9-6 9 6z',cul:'M12 6C9.500 4.300 6 4 3 4.500v14c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500v-14c-3-.5-6.500-.2-9 1.500zM12 6v14',her:'M4 21V11a8 8 0 0116 0v10zM9 21v-6a3 3 0 016 0v6M12 3V1',poe:'M20 3C11 4 6 9 5 19M5 19l-1 2M20 3c0 8-5 12-13 12M9 11h6',spo:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3M16 11l4.700-1.500M14.500 15.500l3 4M9.500 15.500l-3 4M8 11L3.300 9.500',lib:'M6 3h12v18l-6-4.500L6 21z',pod:'M12 3a3.500 3.500 0 013.500 3.500v5a3.500 3.500 0 01-7 0v-5A3.500 3.500 0 0112 3zM5 11.500a7 7 0 0014 0M12 18.500V22',nxt:'M4 5h16v16H4zM4 10h16M8 2.500V7M16 2.500V7',top:'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* تمت القراءة: تنتقل المادة إلى آخر القائمة */
const isR=(x,ids)=>!!READ[iid(x)]||!!(ids&&[...ids].some(i=>READ[i]));
const RZ=/^(today|day|evening|prompts|fawaid|papers|tools)$/;
const zone=L=>L.length?`<details class="ex rdz"><summary>تمت قراءتها (<span>${L.length}</span>)</summary><div class="g">${L.slice(0,60).join('')}</div></details>`:'';
const stay=()=>{const y=scrollY,f=route(true);Promise.resolve(f).then(()=>requestAnimationFrame(()=>scrollTo(0,y)))};
function sink(id){
  const e=[...document.querySelectorAll('#app .it')].find(a=>a.dataset.i===id&&!a.closest('.rdz'));if(!e)return;
  const g=e.parentElement,root=$('pl')||$('fw')||app.querySelector('.w');let z=root.querySelector('.rdz');
  if(!z){root.insertAdjacentHTML('beforeend',zone(['']));z=root.querySelector('.rdz');z.querySelector('summary span').textContent=0}
  e.classList.remove('big');z.querySelector('.g').prepend(e);const c=z.querySelector('summary span');c.textContent=+c.textContent+1;
  if(!g.querySelector('.it,.fx')&&!g.querySelector('.rest')){g.hidden=true;const h=g.previousElementSibling;if(h&&/^H[23]$/.test(h.tagName))h.hidden=true}
}
async function mark(id){
  const on=READ[id];if(!await write('read',id,on?null:{at:new Date().toISOString()},READ))return;
  if(!RZ.test(tab()))return;if(on)stay();else{sink(id);toast('تمت القراءة، ونُقلت إلى آخر الصفحة')}
}

/* مادة واحدة */
const bt=(a,id,k,n,on,x='')=>`<button type="button" ${a} data-id="${id}"${on===undefined?'':` aria-pressed="${!!on}"`} aria-label="${n}" title="${n}">${ic(k)}${x}</button>`;
const acts=(id,po)=>`<div class="ac">${bt('data-vote="1"',id,'up','أعجبني',VOTE[id]?.v===1)}${bt('data-vote="-1"',id,'dn','لم يعجبني',VOTE[id]?.v===-1)}${po?bt('data-dw',id,'dw','أضفها إلى ديواني',DIW[id]):bt('data-save',id,'sv','احفظ',SAVED[id])}${bt('data-th',id,'th','أرسل إلى Things',undefined,'<span>Things</span>')}<button type="button" class="cl" data-ask="${id}" aria-label="انقله إلى Claude" title="انقله إلى Claude">${sv(LG.claude[0])}</button>${bt('data-act',id,'el','خيارات أخرى')}</div>`;
const NORUN=/Claude Code|OpenCode|Grok|Muse/;   // برومبتات مكتوبة لأداة أخرى: تُنسخ ولا تُفتح في المحادثة
const pre=(p,id)=>`<div class="prw"><pre>${esc(p)}</pre>${id?`<button type="button" class="cp" data-run="${id}">شغّله في Claude</button><button type="button" class="mo" data-copy>انسخ</button>`:'<button type="button" class="cp" data-copy>انسخ البرومبت</button>'}<button type="button" class="mo" data-pre>اعرضه كاملًا</button></div>`;
const bookBtn=(t,ctx)=>`<button type="button" class="btn" data-book="${esc(t)}" data-from="${esc((AG[ctx.a]||['',''])[1]+'، '+long(ctx.date))}" aria-pressed="${!!BOOKS[hash(norm(t))]}">${BOOKS[hash(norm(t))]?'في كتب المعرض':'أضفه لكتب المعرض'}</button>`;
/* صورة واحدة للمواد من كل النشرات. الشعر: الشاعر، ثم الأبيات، ثم الشرح، ثم معاني الكلمات */
const isP=x=>x.k==='poe'||/^(أدب|شعر)$/.test(x.s||'');
function norma(x){
  const y={...x};
  const z=/^([\s\S]*?)\s*\(([^()]{4,110})\)\.?$/.exec(y.d||'');
  if(z&&/،/.test(z[2])&&(!y.m||isP(x))){y.d=z[1];if(!/^الديوان/.test(z[2]))y.m=z[2]}
  if(!isP(x)||!(x.vs||x.vl))return y;
  const o=POEM[mk(x.u||'')]||{},n=/^(.{3,40}?)\s*(?:—|:)\s/.exec(x.t);
  y.po=1;if(x.p||n)y.h=x.p||n[1];
  if(o.vs){y.vs=o.vs;delete y.vl}
  // الصيغة الموحدة: شطران بينهما /، ثم «الشرح:» ثم «معاني الكلمات:»
  if(y.vl&&y.vl.some(l=>/\s\/\s/.test(l))){y.vs=y.vl.map(l=>l.split(/\s+\/\s+/));delete y.vl}
  const e=/^\s*الشرح\s*:\s*([\s\S]*?)\s*معاني الكلمات\s*:\s*([\s\S]+)$/.exec(y.g||'');if(e){if((y.d||'').length>160)y.bg=y.d;y.d=e[1];y.g=e[2]}
  const q=/(?:الشرح\s*:\s*([\s\S]*?))?\s*معاني الكلمات\s*:\s*([\s\S]+)$/.exec(y.d||'');
  if(q){y.g=y.g||q[2].trim();y.d=(q[1]||y.d.slice(0,q.index)).trim()}else if(y.d)y.d=y.d.replace(/^الشرح\s*:\s*/,'');
  if(o.d){if((x.d||'').length>160)y.bg=x.d;y.d=o.d}
  if(o.g)y.g=o.g;
  if(!/ص\s*\d/.test(y.m||''))delete y.m;return y;
}
/* سبب 👎: يحدد ما يُستبعد، حتى لا يُظلم مصدر بسبب مقال واحد */
const DNR={k:'الموضوع لا يهمني',h:'المصدر',one:'هذه المادة فقط'};
const whyDn=id=>`<div class="dnr"><span>ما الذي لم يعجبك؟</span>${Object.entries(DNR).map(([k,n])=>`<button type="button" data-dnr="${k}" data-id="${id}" aria-pressed="${VOTE[id]?.r===k}">${n}</button>`).join('')}</div>`;
function item(x0,ctx,also,cls=''){
  const x=norma(x0),id=iid(x0),u=safe(x.u),w=u?src(u):null,lg=(x.d||'').length>260;SEEN[id]={x:x0,ctx};
  const A=(also||(ctx.id?[ctx.id]:[])).filter((a,i,l)=>l.findIndex(b=>base(b)===base(a))===i);
  let h=`<article class="it ${cls}" data-i="${id}"><div class="sr">${w?`<a href="${esc(u)}" target="_blank" rel="noopener">${w[1]}<span dir="auto">${esc(w[0])}</span></a>`:''}${paid(u)?'<em class="pay">باشتراك</em>':''}<span class="ags">${A.map(a=>{const n=esc((AG[base(a)]||[a])[0]);return `<a href="#day-${esc(a)}" title="${n}" aria-label="${n}">${ag(base(a))}</a>`}).join('')||(ctx.show&&!/prompts|digest/.test(ctx.a)?ag(ctx.a):'')}</span><span class="by">${u&&!x.po&&!x.pr?rdBtn(u):''}<button type="button" class="rdn" data-rdn="${id}" aria-pressed="${!!READ[id]}" aria-label="تمت القراءة" title="تمت القراءة">${ic('rd')}</button></span></div>`;
  h+=`<h3 dir="${dr(x.t)}">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(HD[id]||x.h||x.t)}</a>`:esc(HD[id]||x.h||x.t)}</h3>`;
  if(TG[id])h=h.replace('<h3 ',`<p class="tg">${esc(TG[id])}</p><h3 `);
  const m=[ctx.show?long(ctx.date):'',x.v?'عبر '+x.v:'',x.m].filter(Boolean).map(t=>`<bdi>${esc(t)}</bdi>`);
  if(m.length)h+=`<p class="mt">${m.join(' · ')}</p>`;
  if(x.vs)h+=`<div class="po">${x.vs.map(v=>`<div>${v.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`).join('')}</div>`;
  if(x.vl)h+=`<div class="po">${x.vl.map(v=>`<div><span>${esc(v)}</span></div>`).join('')}</div>`;
  if(x.d&&x.po)h+=`<div class="n"><b>الشرح</b>${esc(x.d)}</div>`;
  else if(x.d)h+=`<div class="d${lg?' c':''}" dir="${dr(x.d)}">${esc(x.d)}</div>${lg?'<button type="button" class="mo mr" data-more aria-expanded="false">اقرأ المزيد</button>':''}`;
  if(x.g)h+=`<div class="n"><b>معاني الكلمات</b>${esc(x.g)}</div>`;
  h+=ntBtn(id,x0,ctx);
  if(x.pr)h+=pre(x.pr,ctx.a==='prompts'&&!NORUN.test(x.m||'')?id:'');
  if(x.q)h+=`<div class="q">${esc(x.q)}</div>`;
  if(x.tb&&Array.isArray(x.tb.rows))h+=`<div class="tw"><table><thead><tr>${(x.tb.head||[]).map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${x.tb.rows.map(r=>`<tr>${[].concat(r).map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const f=u&&FLAG[mk(u)];if(f)h+=`<p class="fl"><b>تنبيه:</b> ${esc(f)}</p>`;
  const ex=(x.bg?`<p>${esc(x.bg)}</p>`:'')+(x.c?`<p>${esc(x.c)}</p>`:'')+(x.x?`${x.c?'<b>الرأي المقابل</b>':''}<p>${esc(x.x)}</p>`:'')+(x.l?`<div class="ln">${x.l.filter(l=>safe(l[1])).map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div>`:'');
  if(ex)h+=`<details class="ex"><summary>${x.bg?'عن الشاعر والأبيات':x.c?'تعليق المحرر':x.x?'الرأي المقابل':'روابط أخرى'}</summary>${ex}</details>`;
  if(x.b)h+=`<div class="bk"><div><span>كتاب ورد هنا</span><strong>${esc(x.b)}</strong></div>${bookBtn(x.b,ctx)}</div>`;
  return h+(VOTE[id]?.v===-1?whyDn(id):'')+acts(id,!!(x.vs||x.vl))+'</article>';
}
const fit=()=>{for(const b of document.querySelectorAll('[data-more]')){const d=b.previousElementSibling;if(d.classList.contains('c'))b.hidden=d.scrollHeight<=d.clientHeight+2}
  for(const b of document.querySelectorAll('[data-pre]')){const p=b.closest('.prw').querySelector('pre');if(p.clientHeight&&!p.classList.contains('o'))b.hidden=p.scrollHeight<=p.clientHeight+2}
  for(const i of document.querySelectorAll('img[data-fav]')){i.removeAttribute('data-fav');i.onload=()=>i.naturalWidth>8?i.classList.add('ok'):i.remove();i.onerror=()=>i.remove();if(i.complete&&i.naturalWidth)i.onload()}};
let ft;new MutationObserver(()=>{cancelAnimationFrame(ft);ft=requestAnimationFrame(fit)}).observe(app,{childList:true,subtree:true});addEventListener('resize',fit);if(document.fonts)document.fonts.ready.then(fit);

/* ضم المكرر ثم التوزيع على الموضوعات */
const tk=t=>new Set(norm(t).replace(/[^\p{L}\p{N}\s]/gu,' ').split(/\s+/).map(w=>w.replace(/^(وال|بال|ال|لل)/,'')).filter(w=>w.length>2));
const near=(a,b)=>{if(a.size<3||b.size<3)return false;let n=0;for(const w of a)if(b.has(w))n++;return n/(a.size+b.size-n)>=.5};
const len=x=>(x.d||'').length;
function merge(LL){const o=[],by={};
  for(const {s,i} of LL)for(const x of i.items){const k=x.u&&mk(x.u),w=tk(x.t);
    let g=k&&by[k];if(g&&g.in.has(s.id)&&!near(g.w,w))g=null;
    if(!g)g=o.find(z=>z.k===x.k&&!z.in.has(s.id)&&near(z.w,w));
    if(g){g.in.add(s.id);g.ids.add(iid(x));g.es.add(eid(x));if(len(x)>len(g.x)*1.2){g.x=x;g.s=s}}else{g={x,s,w,k:x.k||'cul',in:new Set([s.id]),ids:new Set([iid(x)]),es:new Set([eid(x)])};o.push(g)}
    if(k&&!by[k])by[k]=g}
  return o}
/* الذوق: 👎 يبني قائمة ما لا يهم القارئ. ما يشبهها لا يدخل البطاقات، ويبقى في «بقية النشرة» */
const COM=/^(x\.com|twitter\.com|github\.com|youtube\.com)$/;let TS=null;
const muted=()=>((PREF.mute||{}).l||[]);
function taste(){
  if(TS)return TS;const V=Object.values(VOTE).filter(v=>v.r!=='one'),net={s:{},h:{},k:{}},add=(o,k,v)=>{if(k)o[k]=(o[k]||0)+v};
  for(const v of V){const h=host(v.u);if(v.r==='h'){add(net.h,h,-2);continue}add(net.s,v.s,v.v);if(h&&!COM.test(h)&&v.r!=='k')add(net.h,h,v.v);add(net.k,v.k,v.v)}
  return TS={dn:V.filter(v=>v.v<0&&v.r!=='h').map(v=>({w:tk(v.t),k:v.r==='k'})),up:V.filter(v=>v.v>0).map(v=>tk(v.t)),mu:muted().map(m=>[...tk(m)]).filter(a=>a.length),net}}
const sh=(a,b)=>{let n=0;for(const w of a)if(w.length>3&&b.has(w))n++;return n};
function liking(x){const T=taste(),w=tk(x.t),wd=tk(x.t+' '+(x.d||''));let p=0;
  if(T.mu.some(a=>a.every(m=>wd.has(m))))return -9;
  for(const d of T.dn){const n=sh(w,d.w);if(n>=2)p-=d.k?n+1:n}for(const u of T.up)if(sh(w,u)>=2)p+=1;
  if((T.net.s[x.s]||0)<=-2)p-=2;if((T.net.h[host(x.u)]||0)<=-2)p-=2;return p}
/* تبويب العدد: التقويم في رأس العدد، والمباريات في جدول واحد آخره */
const FB=/×|مباراة|مباريات|مواجهة|مواجهتي|مواجهتَي|الدوري|دوري أبطال/;
// «أ × ب، ج × د — السبت 8:30 م»: كل المباريات في العنوان. بلا يوم صريح أو ساعة لا تُعرض، فلا تخمين للموعد
function fixt(t,d){
  if(!/×/.test(t)||/نتيجة|بدأت|انتهت|مؤجل/.test(t)||!DAYD.test(t))return [];
  const c=/(\d{1,2}):(\d{2})\s*(م|ص)?/.exec(t);if(!c||!c[3]&&+c[1]<13)return [];
  const at=when(t,d);at.setHours(c[3]?+c[1]%12+(c[3]==='م'?12:0):+c[1],+c[2]);
  const i=t.indexOf('×'),z=t.slice(0,i).lastIndexOf(':');let h=t.slice(z+1).replace(/\([^)]*\)/g,' ');
  h=h.split(new RegExp('\\s*(?:—|–|:|\\d|\\s-\\s|\\s(?:غد\\S*|الليلة|اليوم|في|'+WD.join('|')+')(?=\\s|$))'))[0];
  return h.split(/،|\sو(?=\S[^×]*×)/).map(p=>p.split('×').map(q=>q.trim())).filter(p=>p.length===2&&p.every(q=>q&&q.length<30)).map(([a,b])=>({h:a,a:b,at,tv:tvn(t)}))}
/* كرة القدم جدولان فقط: المباريات والنتائج. تُستخرج من جداول النشرات وعناوينها، وتُضم المباراة الواحدة مهما اختلف اسم الفريق */
const TMS='دندي يونايتد;شيفيلد يونايتد;وست هام يونايتد|وست هام;سلتيك;رينجرز;أرسنال|آرسنال;مانشستر سيتي|سيتي;مانشستر يونايتد|يونايتد;ليفربول;تشيلسي|تشلسي;توتنهام|توتنهام هوتسبر|سبيرز;نيوكاسل|نيوكاسل يونايتد;أستون فيلا|فيلا;إيفرتون;برايتون;كريستال بالاس|بالاس;فولهام;برينتفورد|برنتفورد;بورنموث;نوتنغهام فورست|نوتينغهام فورست|نوتنجهام فورست|فورست;سندرلاند;ليدز يونايتد|ليدز;كوفنتري|كوفنتري سيتي;هال سيتي|هال|هل سيتي;إبسويتش|إبسويتش تاون|إيبسويتش;ريال مدريد|مدريد;برشلونة|برشلونه;أتلتيكو مدريد|أتلتيكو;إشبيلية;ريال بيتيس|بيتيس;فالنسيا;فياريال;ريال سوسيداد|سوسيداد;أتلتيك بلباو|بلباو;ليفانتي;راسينغ;ألافيس|ديبورتيفو ألافيس;خيتافي;أوساسونا;سيلتا فيغو|سيلتا;إسبانيول;رايو فاييكانو;إلتشي;مالقة|ملقة|ملقا;ديبورتيفو;بايرن ميونخ|بايرن;لايبزيغ;دورتموند|بوروسيا دورتموند;ليفركوزن|باير ليفركوزن;باريس سان جيرمان|باريس;لانس;مارسيليا;موناكو;ليون;ليل;كومو;ميلان;إنتر|إنتر ميلان;يوفنتوس;نابولي;روما;فنربخشه|فنربخشة;غلطة سراي;سلافيا براغ;سبورتنغ;بنفيكا;بورتو;أياكس;أيك أثينا|أيك;النصر|نصر;الهلال;الاتحاد;الأهلي;الاتفاق;الشباب;التعاون;الخليج;الحزم|حزم;الدرعية;نيوم;أبها;الخلود;الفتح;الفيحاء;القادسية;الوصل الإماراتي|الوصل;باختاكور;السعودية|المنتخب السعودي|الأخضر;كوريا الجنوبية;إسبانيا;إنجلترا;الدنمارك;فرنسا;ألمانيا;إيطاليا;البرتغال;هولندا;البرازيل;الأرجنتين;المغرب;مصر;قطر;الإمارات;العراق;الأردن;الكويت;عمان;البحرين;اليابان;أستراليا'.split(';').map(l=>l.split('|'));
const TMX=TMS.flatMap(L=>L.map(n=>[norm(n),L[0]])).sort((a,b)=>b[0].length-a[0].length);
function teams(t){let q=' '+norm(t).replace(/[^\p{L}\p{N}]/gu,' ')+' ';const o=[];
  for(const [k,n] of TMX)for(const p of [' ',' و',' ل',' ب'])for(let i;(i=q.indexOf(p+k+' '))>=0;){o.push([i+p.length,n]);q=q.slice(0,i+p.length)+'#'.repeat(k.length)+q.slice(i+p.length+k.length)}
  return o.sort((a,b)=>a[0]-b[0])}
// اسم لا نعرفه كاملًا يبقى كما كُتب: «دندي يونايتد» ليس مانشستر يونايتد
const team=n=>{const l=teams(n),k=norm(n).replace(/[^\p{L}\p{N}]/gu,' ').trim();return l.length===1&&(TMX.some(z=>z[0]===k)||/^(نادي|فريق) /.test(k)||k.split(/\s+/).length===1)?l[0][1]:String(n).trim()};
const SCR=/(\d{1,2})\s*[-–—]\s*(\d{1,2})(?!\d|\s*[-–—\/])/g;
function scores(t){const o=[];
  if(/مثل هذا اليوم|الأرشيف|عام \d{4}/.test(t))return o;t=t.replace(/في مدريد/g,' ');
  for(const c of t.split(/[،؛:.!؟]|\sو(?=[^\s]+(?:\s[^\s]+)?\s\d{1,2}\s*[-–])/)){
    const M=[...c.matchAll(SCR)],L=teams(c);if(M.length!==1||L.length!==2||L[0][1]===L[1][1]||/ركلات|سلسلة|جولة/.test(c))continue;
    const a=+M[0][1],b=+M[0][2],bf=teams(c.slice(0,M[0].index)).length,w=Math.max(a,b),l=Math.min(a,b),A=L[0][1],B=L[1][1];if(w>12)continue;
    const mid=c.slice(0,M[0].index),af=c.slice(M[0].index+M[0][0].length);
    const B2=c.indexOf(' ')>=0?norm(c).replace(/[^\p{L}\p{N}]/gu,' ').slice(L[0][0],L[1][0]-1):'';
    if(bf===1&&norm(mid).trim().endsWith(TMX.find(z=>z[1]===A&&norm(mid).trim().endsWith(z[0]))?.[0]??'\0')&&!/^\s*(على|أمام)/.test(af))o.push([A,a,B,b]);
    else if(a===b)o.push([A,a,B,b]);
    else if(/خسر|خساره|سقط امام/.test(B2))o.push([A,l,B,w]);
    else if(/هزم|فوز|فاز|يفوز|تغلب|يسحق|سحق|كتسح|كتساح|يسقط|يقلب|يتجاوز|علي/.test(B2))o.push([A,w,B,l])}
  return o}
const DAYD=new RegExp('غد|الليلة|اليوم|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|\\d\\s+('+MN.join('|')+')');
const WD=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function when(t,d,past){
  const x=new RegExp('(\\d{1,2})\\s+('+MN.join('|')+')').exec(t),w=D(d);
  if(x){const mo=MN.indexOf(x[2]),q=new Date(w.getFullYear()+(mo<w.getMonth()-6?1:mo>w.getMonth()+6?-1:0),mo,+x[1]);return past&&q>w?null:q}
  if(!past&&/الليلة|اليوم/.test(t))return w;
  const k=WD.findIndex(n=>t.includes(n));if(k>=0){const n=past?-((w.getDay()-k+7)%7):(k-w.getDay()+7)%7;w.setDate(w.getDate()+n);return w}
  if(past){if(/أمس|الأمس/.test(t)){w.setDate(w.getDate()-1);return w}return null}
  if(/غد/.test(t))w.setDate(w.getDate()+1);return w}
const TVX=/(?:bein(?:\s*sports?)?\s*\d*|ssc\s*\d*|mbc\s*\w*|شاهد|ثمانية|dazn|starz\w*)/i,tvn=t=>{const m=TVX.exec(t||'');return m?m[0].replace(/\s*sports?\s*/i,' ').trim():''};
function pitch(x,d,F,R){
  const t=x.t,put=(h,a,at,tv)=>{h=team(h);a=team(a);const k=[norm(h),norm(a)].sort().join('|')+iso(at),o=F[k];if(!o)F[k]={h,a,at,tv};else if(!o.tv&&tv)o.tv=tv};
  const res=(h,x1,a,x2,q)=>{h=team(h);a=team(a);let hs=x1,as=x2;const k=[norm(h),norm(a)].sort().join('|')+[x1,x2].sort().join('-'),o=R[k];if(!o)R[k]={h,a,hs,as,at:q,d};else if(!o.at&&q)o.at=q};
  if(x.tb&&Array.isArray(x.tb.rows)){const H=(x.tb.head||[]).map(String),iw=H.findIndex(h=>/وقت/.test(h)),im=H.findIndex(h=>/مباراة/.test(h)),ir=H.findIndex(h=>/نتيجة/.test(h)),it=H.findIndex(h=>/ناقل|قناة/.test(h));
    if(im<0||iw<0&&ir<0)return false;
    for(const r of x.tb.rows){const c=String(r[im]||'').replace(/\([^)]*\)/g,'').split('×').map(z=>z.trim());if(c.length!==2)continue;
      if(ir>=0){const m=/(\d+)\s*[-–]\s*(\d+)/.exec(r[ir]);if(m)res(c[0],+m[1],c[1],+m[2],when(t+' '+(x.d||''),d,1)||when('أمس',d,1))}
      else{const m=/(\d{1,2}):(\d{2})\s*(م|ص)?/.exec(r[iw]);const w=[r.join(' ').replace(String(r[im]),' '),t].find(z=>DAYD.test(z));if(!m||!w)continue;const q=when(w,d);let h=+m[1];if(m[3])h=h%12+(m[3]==='م'?12:0);q.setHours(h,+m[2]);if(h<4)q.setDate(q.getDate()+1);put(c[0],c[1],q,tvn(r[it]))}}
    return true}
  const S=scores(t);if(S.length){const q=when(t+' '+(x.m||'')+' '+(x.d||'').slice(0,160),d,1);for(const z of S)res(...z,q);return true}
  {const y=/(أمس[^:.]{0,20}):([^.]+)/.exec(x.d||'');if(y)for(const z of scores(y[2].trim()))res(...z,when(y[1],d,1))}
  const f=fixt(t,d);if(f.length){for(const z of f)put(z.h,z.a,z.at,z.tv||(f.length===1?tvn(x.d):''));return true}
  const L=teams(t),m=/(?:^|\s)(\d{1,2}):(\d{2})(?:\s*(م|ص))?/.exec(t);
  if(m&&DAYD.test(t)&&L.length===2&&!/×/.test(t)&&(m[3]||+m[1]>12)){const q=when(t,d);q.setHours(m[3]?+m[1]%12+(m[3]==='م'?12:0):+m[1],+m[2]);put(L[0][1],L[1][1],q,tvn(x.d))}
  return true}
function desk(LL,live){
  const A=[],F={},R={};
  const L=LL.map(({s,i})=>{let hd='';return {s,i:{...i,items:i.items.flatMap(x=>{
    // «مباريات غدٍ (30 ديسمبر)» عنوان، وتحته مباريات بساعاتها فقط: تأخذ يومها منه
    if(/مباريات/.test(x.t)&&!/×/.test(x.t)){const m=new RegExp('\\d{1,2}\\s+('+MN.join('|')+')').exec(x.t);hd=m?m[0]:''}else if(hd&&x.k==='nxt'&&/×/.test(x.t)&&!DAYD.test(x.t))x={...x,t:x.t+' '+hd};
    if(x.k==='alm'||/^التقويم (الزراعي|الشعبي)$/.test(x.s||'')){A.push({x,s});return []}
    if(x.k!=='spo'&&(x.k!=='nxt'||!FB.test(x.t)))return [x];
    if(pitch(x,s.date,F,R)||!x.tb)return [];
    return [{...x,k:'spo'}]})}}});
  const fx=Object.values(F).filter(f=>!live||f.at>Date.now()-2*36e5).sort((a,b)=>a.at-b.at);
  const rs=Object.values(R).sort((a,b)=>(b.at||0)-(a.at||0));
  const al=A.sort((a,b)=>b.s.date.localeCompare(a.s.date));
  return {L,al:al.filter(z=>z.s.date===al[0].s.date),fx,rs}}
const almanac=A=>{if(!A.length)return '';const m=A.find(z=>/زراعي/.test(z.x.s))||A[0];return `<details class="alm"><summary><span>${ic('nxt')}</span><b>التقويم الزراعي</b><em>${esc(m.x.t)}</em></summary>${A.map(z=>`<p>${esc(z.x.d||z.x.t)}${safe(z.x.u)?` <a href="${esc(z.x.u)}" target="_blank" rel="noopener">المصدر</a>`:''}</p>`).join('')}</details>`};
const fxCard=(F,R)=>{
  const tb=(L,t,day,row)=>{if(!L.length)return '';let d='\0';return `<article class="it fx"><h3>${t}</h3><table>${L.map(f=>{const q=day(f),n=q!==d;d=q;return (n&&q?`<tr><th colspan="4" scope="rowgroup">${esc(q)}</th></tr>`:'')+row(f)}).join('')}</table></article>`};
  return tb(F,'المباريات',f=>long(iso(f.at)),f=>`<tr><td class="tm">${((f.at.getHours()%12)||12)+':'+String(f.at.getMinutes()).padStart(2,'0')} ${f.at.getHours()<12?'ص':'م'}</td><td>${esc(f.h)}</td><td>${esc(f.a)}</td><td class="tv" dir="auto">${esc(f.tv||'')}</td></tr>`)
   +tb(R,'النتائج',f=>f.at?long(iso(f.at)):'نتائج أخرى',f=>`<tr><td>${esc(f.h)}</td><td class="sc">${f.hs}</td><td class="sc">${f.as}</td><td>${esc(f.a)}</td></tr>`)};
/* بقية الباب: سطر لكل مادة، يفتح بطاقتها في مكانه */
const ROW={},row=(x,ctx,also,lab)=>{const id=iid(x),w=lab||safe(x.u)?lab||src(x.u)[0]:(AG[ctx.a]||[''])[0];ROW[id]=()=>item(x,ctx,also);return `<li><button type="button" data-row="${id}"><b dir="${dr(x.t)}">${esc(HD[id]||x.t)}</b><span dir="auto">${TG[id]?esc(TG[id])+' · ':''}${esc(w)}${paid(safe(x.u))?' · باشتراك':''}</span></button></li>`};
const rows=(L,t)=>L.length?`<div class="rws"><h3>${t}</h3><ul>${L.join('')}</ul></div>`:'';
const thin=x=>!x.vs&&!x.vl&&(x.d||'').length<110;
const sec=(k,t,n)=>`<h2 class="tp" id="t-${k}"><i>${ic(k)}</i>${esc(t)}${n?`<small>${n}</small>`:''}</h2>`;
const fail='<div class="w msg">تعذّر فتح هذه الصفحة. أعد المحاولة بعد لحظات.</div>';
const WAIT=['claude-am','muse','instinct','claude-pm','grok','evening','fawaid','prompts','tips','forum','papers'];
const ago=()=>'آخر تحديث: '+long(IDX.updated.slice(0,10))+'، '+clock(IDX.updated);
const status=()=>{const l=IDX.last||{},T=iso(new Date());return `<section class="stt w" id="stt"><h2>حالة النشرات</h2><p>${esc(ago())}</p><div>${WAIT.map(a=>{const t=l[a],k=t&&t.slice(0,10)===T,s=IDX.issues.filter(i=>i.a===a).slice(-1)[0];return `<a href="${s?'#day-'+s.id:a==='papers'?'#papers':a==='prompts'?'#prompts':'#tools'}"${k?' class="on"':''}>${ag(a)}<span>${esc(AG[a][0])}</span><small>${!t?'لم تصل بعد':(k?'اليوم':long(t.slice(0,10)))+' '+clock(t)}</small></a>`}).join('')}</div>${Object.keys(IDX.ack||{}).length?`<p class="mt">قرأت التوجيه التحريري: <bdi>${esc(Object.entries(IDX.ack).map(z=>z[0].replace(/_/g,' ')+' ('+z[1]+')').join('، '))}</bdi></p>`:''}<a class="lk" href="https://github.com/falmalki/daily-brief/blob/main/EDITORIAL.md" target="_blank" rel="noopener">التوجيه التحريري للنشرات</a>${(IDX.new||[]).map(n=>`<p class="fl"><b>مجلد جديد لم يُربط بعد:</b> <bdi>${esc(n)}</bdi></p>`).join('')}${(IDX.warn||[]).map(n=>`<p class="fl"><b>وصل ولم يستطع الموقع قراءته:</b> <bdi>${esc(n)}</bdi></p>`).join('')}<button type="button" class="rest" data-re>حدّث الآن</button></section>`};
/* النشرة: طبعة صباح وطبعة مساء. تظهر الطبعة عند اكتمال نشراتها، أو بعد ساعة محددة إن تأخر بعضها */
const PN={am:'طبعة الصباح',pm:'طبعة المساء'},NEED={am:[['claude-am','muse','instinct'],8],pm:[['claude-pm','grok','evening'],22]};
const part=s=>PM(s.a)||s.e==='reads'?'pm':'am';
const riy=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return {d:p.year+'-'+p.month+'-'+p.day,h:+p.hour}};
function eds(){
  const n=riy(),L=[...new Set(IDX.issues.map(s=>s.date+'-'+part(s)))].sort();
  const R=L.filter(k=>{const d=k.slice(0,10),p=k.slice(11);if(d<n.d)return true;const A=ofDay(d).filter(s=>part(s)===p).map(s=>s.a);return NEED[p][0].every(a=>A.includes(a))||n.h>=NEED[p][1]});
  return R.length?R:L}
function arrows(e){const all=eds(),k=all.indexOf(e);for(const [b,z] of [['pv',all[k-1]],['nx',all[k+1]]]){$(b).hidden=k<0;$(b).disabled=!z;$(b).dataset.go=z?'#day-'+z:''}}
let tok=0;
async function day(d,only){
  const t=++tok,all=eds();
  if(only&&IDX.issues.some(s=>s.id===only)){$('h').textContent=long(d);arrows('');try{return await one(d,only,t)}catch(e){if(t===tok)app.innerHTML=fail}return}
  const e=/-(am|pm)$/.test(only)&&only.length===13&&IDX.issues.some(s=>s.date===d&&part(s)===only.slice(11))?only:d&&all.find(k=>k.startsWith(d))||all[all.length-1];
  $('h').textContent='قراءاتي اليومية';arrows(e);
  try{return await edition(e,t)}catch(x){if(t===tok)app.innerHTML=fail}
}
const groups=(L,f)=>{let h='',c=null;for(const x of L){if(x.s!==c){if(c!==null)h+='</div>';c=x.s;h+=`<h3 class="sb">${esc(c)}</h3><div class="g">`}h+=f(x)}return h+(c!==null?'</div>':'')};
async function one(d,id,t){
  const s=IDX.issues.find(x=>x.id===id),i=await issue(s);if(t!==tok)return;const it=i.intro||[];
  app.innerHTML=`<div class="band" style="--f:var(--${s.a})"><div class="w"><h2>${ag(s.a)}${esc((AG[s.a]||[s.a])[0])}${s.e&&EDN[s.e]?': '+EDN[s.e]:''}</h2><small>${s.at.startsWith(s.date)?clock(s.at)+' · ':''}${cnt(s.n)}</small>${it.length>1?`<ul>${it.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:it.length?`<p>${esc(it[0])}</p>`:''}</div></div><div class="w">${groups(i.items.filter(x=>!isR(x)),x=>item(x,{a:s.a,date:s.date}))}<a class="go" href="#day-${d}-${part(s)}"><b>${PN[part(s)]} كاملة</b></a>${zone(i.items.filter(x=>isR(x)).map(x=>item(x,{a:s.a,date:s.date})))}</div>`;
}
const SE=[['ai','الذكاء الاصطناعي والتقنية'],['sci','العلم والبحث'],['cul','الثقافة والكتب'],['soc','المجتمع والاقتصاد'],['her','التراث']];
/* ناقش الطبعة كلها مع Claude: عناوين المختار وروابطه */
const edAsk=(e,U)=>{const A=[...U].filter(z=>!/^(poe|spo|nxt|lib|pod)$/.test(z.k)).slice(0,16);if(A.length<3)return '';ASK['ed-'+e]={ty:'ed',t:PN[e.slice(11)]+'، '+long(e.slice(0,10)),b:A.map(z=>'- '+z.x.t+(z.x.u?'\n  '+z.x.u:'')).join('\n')};return `<button type="button" class="btn cl edq" data-ask="ed-${e}">${sv(LG.claude[0])}<span>ناقش هذه الطبعة مع Claude</span></button>`};
const soft=p=>get(p).catch(()=>null);
const holy=x=>x.k==='her'&&(/آية|حديث|دين/.test(x.s||'')||/حديث|آية|سورة|قرآن|الإسراء/.test(x.t));
async function edition(e,t){
  const d=e.slice(0,10),p=e.slice(11),am=p==='am',all=eds(),k0=all.indexOf(e),live=k0===all.length-1;
  const open=S=>Promise.all(S.map(async s=>({s,i:await issue(s)}))),same=ofDay(d);
  const yd=days()[days().indexOf(d)-1];
  const [LL,LO,ED,FO,PP,PR,TI]=await Promise.all([open(same.filter(s=>part(s)===p)),open(am?(yd?ofDay(yd).filter(s=>/^(grok|claude-pm)$/.test(s.a)&&!s.e):[]):same.filter(s=>part(s)==='am')),soft('data/ed/'+e+'.json'),soft('data/forum.json'),soft('data/papers.json'),allP().catch(()=>null),soft('data/tips.json')]);
  if(t!==tok)return;
  const E=ED||{},P=E.pick||{},news=z=>z.s.e!=='first'&&!/evening|fawaid/.test(z.s.a),raw=z=>({s:z.s,i:{...z.i,items:z.i.items}});
  const DK=desk(LL.filter(news),live),fx=desk(LL.concat(LO).filter(news).map(raw),live).fx.filter(f=>iso(f.at)>=d);
  let M=merge(DK.L.concat(LL.filter(z=>/evening|fawaid/.test(z.s.a))));
  /* رئيس التحرير: ضم وتصنيف واختيار، ثم الترتيب الآلي لما لم يختره */
  const by={};for(const z of M)for(const q of z.es)by[q]=z;
  for(const G of E.same||[]){const A=[...new Set(G.map(q=>by[q]).filter(Boolean))],h=A.shift();for(const z of A){z.in.forEach(q=>h.in.add(q));z.ids.forEach(q=>h.ids.add(q));for(const q of z.es){h.es.add(q);by[q]=h}M=M.filter(y=>y!==z)}}
  for(const q in E.k||{})if(by[q])by[q].k=E.k[q];
  for(const [m,o] of [[E.t,HD],[E.tag,TG]])for(const q in m||{})if(by[q])o[iid(by[q].x)]=m[q];
  for(const q in E.rep||{}){const z=by[q],p=E.rep[q];if(!z||z.fx)continue;const go=v=>typeof v==='string'?p.r.reduce((s,[a,b])=>s.split(a).join(b),v):Array.isArray(v)?v.map(go):v;z.x={...z.x};for(const k of ['d','g','vs','vl','m'])if(z.x[k])z.x[k]=go(z.x[k]);z.fx=p.n}
  const nb=z=>new Set([...z.in].map(base)).size,kn=taste().net.k;
  for(const z of M){z.lk=liking(z.x);if(z.k==='dev')z.k='ai'}
  const MR=M.filter(z=>isR(z.x,z.ids)),L=M.filter(z=>!MR.includes(z)),used=new Set();
  const take=z=>{used.add(z);return z},of=l=>(l||[]).map(q=>by[q]).filter((z,i,a)=>z&&L.includes(z)&&!used.has(z)&&a.indexOf(z)===i);
  const cmp=(a,b)=>(a.lk<0)-(b.lk<0)||nb(b)-nb(a)||/أهم 3|الصفحة الأولى/.test(b.x.s)-/أهم 3|الصفحة الأولى/.test(a.x.s)||thin(a.x)-thin(b.x)||b.lk-a.lk;
  const fill=(ids,pool,n)=>{const o=of(ids).filter(z=>z.lk>-2).slice(0,6);o.forEach(take);if(!(ids&&ids.length))for(const z of pool.filter(z=>!used.has(z)&&z.lk>=0&&(!paid(z.x.u)||nb(z)>1)).sort(cmp)){if(o.length>=n)break;o.push(take(z))}return o};
  const cut=innerWidth<760?5:6,F=z=>z.s.a==='fawaid',V=z=>z.s.a==='evening'||z.s.e==='reads',body=z=>!F(z)&&!V(z)&&!/^(poe|spo|pod|lib|nxt)$/.test(z.k);
  const pv=E.pair&&by[E.pair.verse],pt=E.pair&&by[E.pair.to],pair=pv&&pt&&(pv.x.vs||pv.x.vl)&&!MR.includes(pt)?pv:null;if(pair)used.add(pair);
  const wh=E.why&&(E.lead||P.day||[])[0];
  const f=(z,c='')=>{let h=item(z.x,{a:z.s.a,date:z.s.date},[...z.in],c),x='';
    if(wh&&by[wh]===z)x+=`<p class="why"><b>لماذا اخترناه:</b> ${esc(E.why)}</p>`;
    if(z.fx)x+=`<p class="mt">${esc(z.fx)}</p>`;
    for(const q of z.es)if((E.note||{})[q])x+=`<p class="why"><b>من المحرر:</b> ${esc(E.note[q])}</p>`;
    for(const q of z.es)if(use[q]){const pm=(PR||[]).find(p=>eid(p)===use[q]);if(pm){if(!NORUN.test(pm.c||''))USEP[iid(z.x)]=pm;const y=pi(pm),pid=iid(y);SEEN[pid]={x:y,ctx:{a:'prompts',date:pm.date}};x+=`<button type="button" class="usep" ${NORUN.test(y.m||'')?`data-cp data-id="${pid}"`:`data-run="${pid}" data-with="${iid(z.x)}"`}><small>برومبت يناسبه</small>${esc(y.t)}</button>`}}
    if(pair&&z===pt){const y=norma(pair.x);x+=`<div class="pair"><p class="mt">بيت يناسب الخبر</p><div class="po">${(y.vs||y.vl.map(v=>[v])).map(v=>`<div>${v.map(q=>`<span>${esc(q)}</span>`).join('')}</div>`).join('')}</div><p class="mt">${esc([y.h,y.m].filter(Boolean).join('، '))}</p>${y.d||y.g?`<details class="ex"><summary>الشرح</summary>${y.d?`<p>${esc(y.d)}</p>`:''}${y.g?`<p>${esc(y.g)}</p>`:''}</details>`:''}</div>`}
    const i=h.lastIndexOf('<div class="ac">');return x?h.slice(0,i)+x+h.slice(i):h};
  /* ركن الأدوات في النشرة: أحدث ما وصل حتى وقت الطبعة */
  const upTo=am?yd||d:d,TB={};{const L=q=>(q||[]).filter(z=>z.date<=upTo)[0],p0=(PR||[]).find(z=>z.date<=upTo),A=[];
    if(p0)for(const x of PR.filter(z=>z.date===p0.date))A.push(['prompts',x.date,pi(x),eid(x)]);
    for(const [a,q] of [['tips',L(TI)],['forum',L(FO)]])if(q)for(const x of q.items)A.push([a,q.date,a==='tips'?tip(x):x,eid(x)]);
    TB.all=A;TB.by=Object.fromEntries(A.map(z=>[z[3],z]))}
  const tl1=(a,ids,n=0)=>(ids||[]).map(q=>TB.by[q]).find(z=>z&&z[0]===a)||TB.all.filter(z=>z[0]===a&&z[2].m!=='غير موثّق')[n]||TB.all.filter(z=>z[0]===a)[0];
  const toolRows=A=>A.filter(Boolean).length?`<div class="rws"><ul>${A.filter(Boolean).map(([a,dt,x])=>row(x,{a,date:dt},null,AG[a][1])).join('')}</ul></div><a class="gl" href="#tools">كل ما في ركن الأدوات</a>`:'';
  const use=Object.fromEntries((E.use||[]).map(([i,q])=>[i,q]));
  const BAG=[],bag=(id,n,A,link)=>{if(!A.length)return '';BAG.push([id,n,A,link]);return link?`<button type="button" class="gl" data-ge="${id}">${A.length===1?'مادة أخرى':A.length===2?'مادتان أخريان':A.length<11?A.length+' مواد أخرى':A.length+' مادة أخرى'} في آخر النشرة</button>`:''};
  const rw=z=>row(z.x,{a:z.s.a,date:z.s.date},[...z.in]),left=q=>L.filter(z=>!used.has(z)&&q(z)).sort(cmp).map(z=>{take(z);return rw(z)});
  const box=(n,h,note)=>h?`<h2 class="hd">${esc(n)}${note?`<small>${note}</small>`:''}</h2>${h}`:'',grid=(A,big)=>A.length?`<div class="g">${A.map((z,i)=>f(z,big&&!i?'big':'')).join('')}</div>`:'';

  const HL=L.filter(z=>!F(z)&&!V(z)&&holy(z.x)).sort((a,b)=>/آية|سورة|قرآن/.test(b.x.s+b.x.t)-/آية|سورة|قرآن/.test(a.x.s+a.x.t)),H=fill(E.holy,[],0).concat(E.holy?[]:HL.slice(0,2).map(take));
  let dup=[];
  if(!am){const U=new Set,W=[];for(const {i} of LO)for(const x of i.items){if(x.u&&!/^(poe|spo)$/.test(x.k))U.add(mk(x.u));if(!/^(poe|spo|alm)$/.test(x.k))W.push(tk(x.t))}
    const sel=new Set([...(P.day||[]),...(P.slow||[])]);dup=L.filter(z=>!used.has(z)&&!F(z)&&z.k!=='poe'&&![...z.es].some(q=>sel.has(q))&&(z.x.u&&U.has(mk(z.x.u))||W.some(w=>near(w,z.w))))}
  const dp=new Set(dup);
  const spo=()=>{const h=fxCard(fx,DK.rs),A=L.filter(z=>z.k==='spo'&&!used.has(z)).map(take);return h||A.length?box('كرة القدم',`<div class="g">${h}${A.map(z=>f(z)).join('')}</div>`,'بتوقيت الرياض'):''};
  const book=z=>{const m=norma(z.x).m||'';return m?norm(m.split('،')[0]):norm((z.x.p||z.x.t).split(/[:—]/)[0])},bab=z=>(/باب «([^»]+)»/.exec(norma(z.x).m||'')||[])[1]||'';
  const poe=n=>{const full=z=>z.x.vs?2:z.x.d?1:0,A=L.filter(z=>z.k==='poe'&&!used.has(z)).sort((a,b)=>(b.s.a==='muse')-(a.s.a==='muse')||full(b)-full(a)||cmp(a,b)),o=fill(E.poe,[],0);
    if(!o.length){const B=new Set;for(const z of A){if(o.length>=n)break;const q=book(z)+'|'+bab(z);if(B.has(q))continue;o.push(take(z));B.add(q)}}
    const rest=left(z=>z.k==='poe');return o.length?box(am?'أبيات اليوم':'بيت المساء',grid(o)+bag('b-poe','أبيات أخرى',rest,1),new Set(o.map(book)).size>1?'من كتب متفرقة':''):(bag('b-poe','أبيات أخرى',rest),'')};
  const pp=(PP||[]).find(z=>z.at.slice(0,10)===d&&(+z.at.slice(11,13)<12)===am),pk=pp?pp.items.filter(x=>!x.skip):[],p1=pk.find(x=>x.must)||pk[0],ppL=p1?box('من بحثك',`<div class="g" lang="en" dir="ltr">${paper(p1,pp.date)}</div>${pk.length>1?`<a class="gl" href="#papers">كل أوراق الأسبوع (${pk.length})</a>`:''}`):'';
  const nav=n=>{const z=all[k0+n];return z?`<a class="ed" href="#day-${z}"><small>${n<0?'الطبعة السابقة':'الطبعة التالية'}</small>${PN[z.slice(11)]}، ${esc(long(z.slice(0,10)))}</a>`:''};
  let h=`<div class="op"><p class="dt"><b>${PN[p]}</b>${esc(long(d))} ${d.slice(0,4)}</p></div>`+box(am?'آية وحديث':'حديث وبيان',grid(H))+(E.ov?`<p class="ov">${esc(E.ov)}</p>`:'')+(E.fix?`<p class="fix"><b>تصويب:</b> ${esc(E.fix)}</p>`:'')+almanac(DK.al);
  if(am){
    const T=fill(E.lead,L.filter(z=>body(z)&&z.lk>=0),4);
    h+=box(T.length>1?'أبرز ما في الصباح':'الخبر الأول',T.length?`<div class="g">${f(T[0],'big')}</div>`+(T.length>1?`<div class="g g3">${T.slice(1).map(z=>f(z)).join('')}</div>`:''):'')+ppL;
    for(const [k,n] of [...SE].sort((a,b)=>((kn[a[0]]||0)<=-3)-((kn[b[0]]||0)<=-3))){const A=fill(P[k],L.filter(z=>z.k===k&&body(z)),cut),R=left(z=>z.k===k&&body(z));h+=A.length?box(n,grid(A,pair&&A[0]===pt)+bag('b-'+k,n,R,1),A.length>2?A.length+' مختارة':''):(bag('b-'+k,n,R),'')}
    h+=poe(3)+spo()+box('من ركن الأدوات',toolRows([tl1('prompts',E.tools,1),tl1('tips',E.tools),tl1('forum',E.tools,1)]));
  }else{
    const A=fill(P.day,L.filter(z=>body(z)&&!dp.has(z)),cut),S=fill(P.slow,L.filter(z=>V(z)&&!dp.has(z)),cut);
    const R=SE.map(([k,n])=>[k,n,left(z=>z.k===k&&body(z)&&!dp.has(z))]).filter(q=>q[2].length),n=R.reduce((a,q)=>a+q[2].length,0);R.forEach((q,i)=>bag('b-'+q[0],q[1],q[2],0));
    h+=box('حصاد اليوم',grid(A,1)+(n?`<button type="button" class="gl" data-ge="b-${R[0][0]}">${cnt(n)} أخرى في آخر النشرة</button>`:''),A.length>2?A.length+' مختارة':'')+ppL;
    const SR=left(z=>V(z)&&!dp.has(z));h+=box('قراءة على مهل',grid(S,1)+bag('b-slow','بقية قراءات المساء',SR,1),S.length>2?S.length+' مختارة':'')+poe(1);
    const w=fill(E.fw&&[E.fw],L.filter(F),1),fo=((FO||[]).find(z=>z.date===d)||{items:[]}).items,q=fo.find(x=>eid(x)===E.forum)||fo.find(x=>x.m!=='غير موثّق'),pa=(PR||[]).filter(x=>x.date===d),pm=pa.find(x=>eid(x)===E.prompt)||pa[0];
    const g=w.map(z=>f(z)).join('')+(q?item(q,{a:'forum',date:d,show:0},null,'fo'):'')+(pm?item(pi(pm),{a:'prompts',date:d}):'');
    h+=box('فائدة وأداة',g?`<div class="g">${g}</div>${toolRows([tl1('tips',E.tools)])}`:'','واحدة من كل باب')+spo();
    bag('b-fw','الفوائد',left(F));bag('b-dup','ورد في طبعة الصباح',left(z=>dp.has(z)));
  }
  bag('b-pod','البودكاست',left(z=>z.k==='pod'));bag('b-lib','من مفضلتك',left(z=>z.k==='lib'));bag('b-nxt','مواعيد ومتابعة',left(z=>z.k==='nxt'));bag('b-oth','متفرقات',left(()=>true));
  const n=BAG.reduce((a,b)=>a+b[2].length,0);
  if(n)h+=box('بقية النشرة',BAG.map(([id,nm,A,l])=>`<details class="gr" id="${id}"><summary><span>${esc(nm)}</span><small>${A.length}</small></summary><div class="rws"><ul>${A.join('')}</ul></div>${l?`<button type="button" class="gl" data-bk="${id}">ارجع إلى موضعك في النشرة</button>`:''}</details>`).join(''),cnt(n));
  if(!L.length)h+='<p class="msg">قرأت كل مواد هذه الطبعة.</p>';
  app.innerHTML=`<div class="w edn">${h}${edAsk(e,used)}<div class="eds">${nav(-1)}${nav(1)}</div>${zone(MR.map(z=>f(z)))}</div>`;
}

const two=(A,on)=>`<div class="w two"><nav class="tabs" aria-label="أقسام الباب">${A.map(([h,n])=>`<a class="tab" href="#${h}"${h===on?' aria-current="page"':''}>${n}</a>`).join('')}</nav></div>`;
const RSN=[['papers','أوراق جديدة'],['research','نشاطي']],BKN=[['books','كتب المعرض'],['reading','أقرأ الآن']];
const hot=()=>{const l=(IDX.last||{}).papers||'',n=l&&l>(ls('qiraat-seen-papers')||'');const b=$('pst');if(b){b.hidden=!n;b.textContent=IDX.must?'★':'●';b.title=n?(IDX.must?'أوراق جديدة منها ما يستحق القراءة':'أوراق جديدة'):''}};
/* رف البحث */
const paper=(x,dt,c='')=>(h=>h.replace('<bdi>Must-read','<bdi><b>Must-read</b>'))(item({...x,m:[x.must?'Must-read':'',x.m,x.au].filter(Boolean).join(' · '),d:x.d,k:'sci'},{a:'papers',date:dt},null,(x.must?'must ':'')+c));
async function papers(){
  const t=++tok;$('h').textContent='البحث';ls('qiraat-seen-papers',(IDX.last||{}).papers||'');hot();app.innerHTML='<div class="w msg">يفتح الأوراق…</div>';const P=await soft('data/papers.json');if(t!==tok)return;if(!P)return app.innerHTML=fail;
  app.innerHTML=two(RSN,'papers')+`<div class="w edn">${P.map((e,i)=>`<section dir="ltr" lang="en"><h2 class="hd">Week ending ${esc(new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(D(e.date)))}<small>${e.items.filter(x=>!x.skip).length} papers</small></h2>${i?`<div class="rws"><ul>${e.items.filter(x=>!x.skip).map(x=>row(x,{a:'papers',date:e.date})).join('')}</ul></div>`:`<div class="g">${e.items.filter(x=>!x.skip).map(x=>paper(x,e.date)).join('')}</div>`}${e.items.some(x=>x.skip)?`<details class="ex"><summary>Set aside (${e.items.filter(x=>x.skip).length})</summary>${e.items.filter(x=>x.skip).map(x=>`<p><a href="${esc(x.u||'')}" target="_blank" rel="noopener">${esc(x.t)}</a><br><small>${esc(x.skip)}</small></p>`).join('')}</details>`:''}</section>`).join('')}<p class="mt" style="margin-top:18px">الأوراق من تنبيهات Google Scholar. الملخصات من مقتطف التنبيه، لا من الأوراق نفسها.</p><a class="ed" href="${U}8LNgm3CPDGPda6iZajnFTh" target="_blank" rel="noopener"><small>الأبحاث وتظليلاتك وملاحظاتك</small>قارئ أبحاث الاحتراق</a></div>`;
}

/* ركن الأدوات */
async function tools(){
  const t=++tok;$('h').textContent='ركن الأدوات';app.innerHTML='<div class="w msg">يفتح الأدوات…</div>';
  const [P,TI,FO]=await Promise.all([allP().catch(()=>[]),soft('data/tips.json'),soft('data/forum.json')]);if(t!==tok)return;
  const ld=P[0]&&P[0].date,T=P.filter(x=>x.date===ld),ul=A=>`<div class="rws"><ul>${A.join('')}</ul></div>`,
    old=(n,A)=>A.length?`<details class="gr"><summary><span>${n}</span><small>${A.length}</small></summary>${ul(A)}</details>`:'',
    tr=(e,x)=>row(tip(x),{a:'tips',date:e.date},null,x.m),fr=(e,x)=>row(x,{a:'forum',date:e.date},null,x.m),t0=(TI||[])[0],f0=(FO||[])[0];
  app.innerHTML=`<div class="w edn">${T.length?`<h2 class="hd">البرومبتات<small>${esc(long(ld))}</small></h2>${ul(T.map(x=>row(pi(x),{a:'prompts',date:x.date},null,PK[x.k])))}<a class="ed" href="#prompts"><small>بالبحث والتصنيف</small>كل البرومبتات (${P.length})</a>`:''}
  ${t0?`<h2 class="hd">نصائح Claude<small>${esc(long(t0.date))}</small></h2>${ul(t0.items.map(x=>tr(t0,x)))}${old('أعداد سابقة',TI.slice(1).flatMap(e=>e.items.map(x=>tr(e,x))).slice(0,60))}`:''}
  ${f0?`<h2 class="hd">من المنتديات<small>${esc(long(f0.date))}</small></h2><p class="mt">آراء من منتدى linux.do، غير متحقق منها.</p><div class="g" style="margin-top:10px">${f0.items.slice(0,5).map(x=>item(x,{a:'forum',date:f0.date},null,'fo')).join('')}</div>${old('بقية العدد',f0.items.slice(5).map(x=>fr(f0,x)))}${old('أعداد سابقة',FO.slice(1).flatMap(e=>e.items.map(x=>fr(e,x))).slice(0,60))}`:''}
  <h2 class="hd">الأرشيف</h2><div class="eds"><a class="ed" href="#fawaid">كل الفوائد</a><a class="ed" href="#evening">كل قراءات المساء</a></div></div>`+status();
}

/* قراءات المساء */
async function evening(){
  const t=++tok;$('h').textContent='قراءات المساء';app.innerHTML='<div class="w msg">يفتح القراءات…</div>';
  try{
    const ss=IDX.issues.filter(s=>s.a==='evening'||s.e==='reads').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
    const E=await Promise.all(ss.map(async s=>({s,i:await issue(s)})));if(t!==tok)return;
    app.innerHTML=`<div class="w">${E.map(({s,i},n)=>{const L=i.items.filter(x=>!isR(x)),c={a:s.a,date:s.date};if(!L.length)return '';
      const S=[...new Set(L.map(x=>x.s))];return `<h2 class="tp">${esc(long(s.date))}</h2>`+(n?rows(L.map(x=>row(x,c)),cnt(L.length)):S.map(k=>{const g=L.filter(x=>x.s===k);return `<h3 class="sb">${esc(k)}</h3><div class="g">${g.slice(0,5).map(x=>item(x,c)).join('')}</div>`+rows(g.slice(5).map(x=>row(x,c)),'في هذا الباب أيضًا')}).join(''))}).join('')}<a class="go" href="https://falmalki.github.io/daily-brief/Evening_Readings/" target="_blank" rel="noopener"><b>الصفحة الأصلية على GitHub</b></a>${zone(E.flatMap(({s,i})=>i.items.filter(x=>isR(x)).map(x=>item(x,{a:s.a,date:s.date}))))}</div>`;
  }catch(e){if(t===tok)app.innerHTML=fail}
}

/* البرومبتات */
const PK={'':'الكل',teach:'تدريس',res:'بحث ونشر',code:'برمجة وحساب',write:'كتابة',think:'تفكير وتعلّم',agent:'وكلاء وأتمتة',life:'حياة يومية'};
const tip=x=>({t:x.t,d:x.d,pr:x.p,u:x.u,m:x.m});
const pi=x=>({t:x.t,d:x.d,pr:x.p,u:x.u,m:x.c});
let pk='',pq='',pl=16;
async function prompts(){
  const t=++tok;$('h').textContent='البرومبتات';app.innerHTML='<div class="w msg">يفتح البرومبتات…</div>';
  try{const P=await allP();if(t!==tok)return;
    app.innerHTML=`<div class="w"><label class="lb" for="pq">ابحث في ${P.length} برومبتًا منذ ${esc(long(P[P.length-1].date))}</label><input class="srch" id="pq" type="search" placeholder="كلمة من العنوان أو النص" value="${esc(pq)}"><div class="tabs">${Object.entries(PK).map(([k,n])=>`<button type="button" class="tab" data-pk="${k}" aria-pressed="${pk===k}">${n}</button>`).join('')}</div><div id="pl"></div></div>`;plist(P);
  }catch(e){if(t===tok)app.innerHTML=fail}
}
async function plist(P){
  P=P||await allP();const r=$('pl');if(!r)return;const w=norm(pq.trim()).split(/\s+/).filter(Boolean);
  const FA=P.filter(x=>(!pk||x.k===pk)&&w.every(z=>(x._n=x._n||norm([x.t,x.d,x.p,x.c].join(' '))).includes(z))),F=FA.filter(x=>!isR(pi(x))),FR=FA.filter(x=>isR(pi(x)));
  let h='',c='';for(const x of F.slice(0,pl)){if(x.date!==c){if(c)h+='</div>';c=x.date;h+=`<h2 class="tp">${esc(long(c))}</h2><div class="g">`}h+=item(pi(x),{a:'prompts',date:x.date})}
  r.innerHTML=(F.length?h+'</div>'+(F.length>pl?`<button type="button" class="rest" data-pl>اعرض المزيد (${F.length-pl})</button>`:''):FR.length?'':'<p class="msg">لا نتيجة. جرّب كلمة أخرى أو اختر «الكل».</p>')+zone(FR.map(x=>item(pi(x),{a:'prompts',date:x.date})));
}

/* الفوائد */
let FW=null,fl=16;
async function fawaid(){
  const t=++tok;$('h').textContent='الفوائد';app.innerHTML='<div class="w" id="fw"><p class="msg">يجمع الفوائد…</p></div>';
  try{
    if(!FW){const seen=new Set(),o=[];for(const m of months()){const y=await month(m);for(const s of IDX.issues.filter(i=>i.date.startsWith(m)).reverse())for(const x of y[s.id].items){if(x.k!=='her'&&s.a!=='fawaid')continue;const k=x.u?mk(x.u):norm(x.t);if(seen.has(k))continue;seen.add(k);o.push({x,s})}}o.sort((a,b)=>b.s.date.localeCompare(a.s.date)||(b.s.a==='fawaid')-(a.s.a==='fawaid'));FW=o}
    if(t===tok)flist();
  }catch(e){if(t===tok)app.innerHTML=fail}
}
function flist(){const r=$('fw');if(!r)return;const FU=FW.filter(z=>!isR(z.x)),FR=FW.filter(z=>isR(z.x));let h='',c='';for(const {x,s} of FU.slice(0,fl)){if(s.date!==c){if(c)h+='</div>';c=s.date;h+=`<h2 class="tp">${esc(long(c))}</h2><div class="g">`}h+=item(x,{a:s.a,date:s.date,id:s.id})}r.innerHTML=(h?h+'</div>':'')+(FU.length>fl?`<button type="button" class="rest" data-fl>اعرض المزيد (${FU.length-fl})</button>`:'')+zone(FR.map(({x,s})=>item(x,{a:s.a,date:s.date,id:s.id})))}

/* الأعداد والبحث */
let fa='',q='',lim=30,st=0;
function archive(){
  tok++;$('h').textContent='كل الأعداد';
  const used=Object.keys(AG).filter(a=>IDX.issues.some(i=>i.a===a));
  app.innerHTML=`<div class="w"><label class="lb" for="q">ابحث في كل ما نُشر منذ ${esc(long(IDX.issues[0].date))}</label><input class="srch" id="q" type="search" placeholder="كلمة، كاتب، كتاب" value="${esc(q)}"><div class="tabs"><button type="button" class="tab" data-fa="" aria-pressed="${!fa}">الكل</button>${used.map(a=>`<button type="button" class="tab" data-fa="${a}" aria-pressed="${fa===a}">${ag(a)}${esc(AG[a][1])}</button>`).join('')}</div><div id="res"></div></div>`;results();
}
function calendars(){
  return `<div class="mg">${months().map(m=>{const [y,mm]=m.split('-').map(Number),f=new Date(y,mm-1,1).getDay(),E=new Date(y,mm,0).getDate();
    let c=DN.map(d=>`<span>${d.replace(/^ال/,'').slice(0,5)}</span>`).join('')+'<b></b>'.repeat(f);
    for(let i=1;i<=E;i++){const d=m+'-'+String(i).padStart(2,'0'),s=IDX.issues.filter(z=>z.date===d&&(!fa||z.a===fa));
      c+=s.length?`<a href="#day-${fa&&s.length===1?s[0].id:d}" aria-label="${esc(long(d))}، ${s.length} أعداد">${i}<div class="dots">${s.map(z=>`<i style="--c:var(--${z.a})"></i>`).join('')}</div></a>`:`<em>${i}</em>`}
    return `<section><h2>${MN[mm-1]} ${y}</h2><div class="cal">${c}</div></section>`}).join('')}</div>`;
}
async function results(){
  const r=$('res'),k=norm(q.trim()),t=++st;if(!r)return;
  if(k.length<2){r.innerHTML=calendars();return}
  const w=k.split(/\s+/),hits=[];
  for(const m of months()){
    if(!hits.length)r.innerHTML=`<p class="msg">يبحث في ${MN[+m.slice(5)-1]}…</p>`;
    let o;try{o=await month(m)}catch(e){continue}if(t!==st)return;
    for(const s of IDX.issues.filter(i=>i.date.startsWith(m)&&(!fa||i.a===fa)).reverse())for(const x of o[s.id].items){
      const n=x._n||(x._n=norm([x.t,x.d,x.c,x.q,x.p,x.m,x.g,x.vs&&x.vs.flat().join(' '),x.vl&&x.vl.join(' ')].join(' ')));
      if(w.every(z=>n.includes(z)))hits.push([x,s])}
  }
  r.innerHTML=hits.length?`<p class="mt" id="hn">${cnt(hits.length)}</p><div class="g">${hits.slice(0,lim).map(([x,s])=>item(x,{a:s.a,date:s.date,show:1,id:s.id})).join('')}</div>${hits.length>lim?`<button type="button" class="rest" data-lim>اعرض المزيد (${hits.length-lim})</button>`:''}`:'<p class="msg">لا نتيجة. جرّب كلمة أخرى أو أزل اختيار النشرة.</p>';
}

/* أقرأ */
const U='https://claude.ai/artifact/',KS=[['مجالس عبدالرحمن قائد','V35agV4Wd6qesfm2ep1JN1','instinct',206],['التذكرة الحمدونية','35ehY4SPrtfffdsdUXnC27','claude-am',188],['مختارات البارودي','KGG8AuKb21SxKGg7cQAXpS','claude-pm',198],['محاضرات الأدباء','Jzsi78kcSKy46PrrBHBkzB','grok',178],['خزانة الأدب','FNSA9RqZuBz6LqJsiTqka9','muse',202],['المفضليات','KcAtuH63njN8hLXarGuMdn','hermes',184],['ديوان المعاني','E1B6WkyZjXSASPcQX7aXdR','claude-pm',184],['ثمرات الأوراق','63Hvgj2aMAEdgACJkVAvo9','grok',200],['جمع الجواهر','DCr1Vy8yCWdnpZyG7vTLsS','instinct',176],['الفوائد والأخبار','CSSKN8fPpaiqLGe9zbvkeX','muse',194],['أدب الندماء','Aq8u9oPjWBeuS5WX6jVv2s','claude-am',182],['الكامل للمبرد','BHsNrXrZKC2Y4dt5zFW3wM','podcast',204]];
let LAST=null;
const go=(h,t,s)=>`<a class="go" href="${h}" target="_blank" rel="noopener"><b>${t}</b><span>${s}</span></a>`;
function reading(){
  tok++;$('h').textContent='كتبي';const l=LAST&&KS.find(k=>k[1]===LAST.k);
  app.innerHTML=two(BKN,'reading')+`<div class="w">${l?`<a class="go" data-k="${l[1]}" href="${U+l[1]}" target="_blank" rel="noopener"><b>أكمل: ${l[0]}</b><span>آخر كشكول فتحته من هنا</span></a>`:''}${[0,6].map(o=>`<div class="shelf">${KS.slice(o,o+6).map(k=>`<a data-k="${k[1]}" style="--f:var(--${k[2]});height:${k[3]}px" href="${U+k[1]}" target="_blank" rel="noopener">${k[0]}</a>`).join('')}</div>`).join('')}</div>`;
}

/* انقل الموضوع إلى Claude: بحث أعمق أو عمل عليه */
const HOME='https://claude.ai/artifact/QzFGSYDhmPuvyTwrKaMwnf',ASK={};let askT='';
const askBtn=(id,t,b,cls='btn')=>{ASK[id]={t,b};return `<button type="button" class="${cls} cl" data-ask="${id}" aria-label="انقله إلى Claude">${sv(LG.claude[0])}<span>انقله إلى Claude</span></button>`};
/* لكل نوع من المواد أسئلته. الطلب يحمل المادة ورابطها، ولا يرسل شيئًا قبل أن يضغط القارئ «إرسال» في Claude */
const NG='ارجع إلى المصدر نفسه، وإن تعذّر فتحه فقل ذلك صراحة. لا تخمّن ما لا تعرفه.';
const AK={
 art:[['اشرحه لي','اشرح لي هذا الموضوع بلغة واضحة: فكرته، ولماذا يهم، وما ينقصه.'],['ما الذي يعارضه؟','اعرض أقوى ما يعارض هذا الطرح من مصادر جادة، ثم بيّن ما الثابت وما المختلف عليه.'],['ابحث فيه بعمق','ابحث في هذا الموضوع بعمق، وقارن المصدر الأصلي بمصادر أخرى.'],['لطلابي','حوّل هذا الموضوع إلى نشاط قصير لطلاب رياضيات جامعيين: مدخل، وسؤالان للنقاش، ومسألة. اقترح أولًا المقرر المناسب وانتظر موافقتي.'],['اعمل عليه معي','أريد أن نعمل على هذا الموضوع معًا. اقترح خطة قصيرة أولًا، وانتظر موافقتي قبل التنفيذ.']],
 poe:[['اشرح الأبيات','اشرح هذه الأبيات بيتًا بيتًا: المعنى، والكلمات الصعبة، وموطن الجمال.'],['الشاعر والمناسبة','من الشاعر؟ وما مناسبة هذه الأبيات؟ اذكر المصدر الذي وردت فيه.'],['في المعنى نفسه','هات أبياتًا لشعراء آخرين في المعنى نفسه، مع اسم الشاعر ومصدر كل بيت من كتاب محقق.'],['الإعراب','أعرب هذه الأبيات إعرابًا موجزًا، وبيّن بحرها.']],
 pap:[['Summarize','Read this paper and summarize the model, the assumptions, the method and the main result.'],['Relation to my work','Read this paper and tell me how it relates to my work on triple flames. Ask me for my paper or model equations before comparing. Do not guess them.'],['Check the claims','Read this paper critically: which claims are well supported, and what is missing in the validation?']],
 use:[['هل هذا صحيح؟','تحقق من هذا الكلام: ما الذي تؤكده مصادر رسمية، وما الذي هو رأي شخص واحد؟'],['كيف أستفيد منه؟','كيف أستفيد من هذا في عملي أستاذًا وباحثًا في الرياضيات؟ أعطني خطوات محددة، واسألني عما ينقصك.'],['طبّقه معي','ساعدني على تطبيق هذا خطوة خطوة، وانتظرني بعد كل خطوة.']],
 ed:[['ما الذي يجمعها؟','اقرأ عناوين هذه الطبعة وافتح أهم ثلاث مواد، ثم قل لي: ما الفكرة التي تجمعها، وما الذي يستحق أن أفكر فيه اليوم؟'],['اختبرني','اسألني خمسة أسئلة عما في هذه الطبعة، سؤالًا سؤالًا، وصحح إجابتي بعد كل سؤال.'],['ماذا أتابع؟','ما القصص في هذه الطبعة التي لم تنتهِ وتستحق المتابعة؟ واذكر ما أنتظره في كل منها.']]};
AK.idea=[AK.art[4],AK.art[2],['انقدها','انقد هذه الفكرة بصراحة: أضعف ما فيها، وأقرب ما يشبهها مما هو موجود، وأصغر تجربة تختبرها.']];
const OPN=['ابحث عن بديل مفتوح','هذا المقال في موقع يطلب اشتراكًا. ابحث عن تغطية مفتوحة للموضوع نفسه من مصادر موثوقة، ولخّصها لي مع روابطها. لا تحاول تجاوز الاشتراك.'];
let askA=[],askI=0,askM=[];const USEP={};
const askEN=()=>askA===AK.pap;
const askP=()=>{const n=$('askn').value.trim(),m=askI<0?askM[-askI-1]:null;return (m?'طبّق البرومبت التالي على الموضوع الذي بعده. اسألني عما ينقصه قبل أن تبدأ.\n\n'+m.p:askA[askI][1])+'\n'+(askEN()?'If you cannot open the source, say so. Do not guess.':NG)+(n?(askEN()?'\n\nWhat I want specifically: ':'\n\nما أريده تحديدًا: ')+n:'')+'\n\n'+askT};
const cut=(s,n)=>{while(encodeURIComponent(s).length>n)s=s.slice(0,Math.floor(s.length*.93));return s};
const askL=()=>{$('askw').href='https://claude.ai/new?q='+encodeURIComponent(cut(askP(),6000))};
const askD=()=>{$('askc').dir=askEN()?'ltr':'rtl';$('askc').innerHTML=askA.map((a,i)=>`<button type="button" class="tab" data-ak="${i}" aria-pressed="${i===askI}">${esc(a[0])}</button>`).join('');$('askm').innerHTML=askM.length?`<p class="mt">برومبت من مكتبتك يناسبه</p>${askM.map((p,i)=>`<button type="button" class="usep" data-ak="${-i-1}" aria-pressed="${askI===-i-1}">${esc(p.t)}</button>`).join('')}`:'';askL()};
function ask(id){const a=ASK[id],s=SEEN[id];if(!a&&!s)return;askT=a?a.t+(a.b?'\n'+a.b:''):plain(s.x);
  askA=a?AK[a.ty||'idea']:s.x.vs||s.x.vl?AK.poe:s.ctx.a==='papers'?AK.pap:/tips|forum|prompts/.test(s.ctx.a)?AK.use:paid(s.x.u)?[OPN,...AK.art]:AK.art;askI=0;askM=USEP[id]?[USEP[id]]:[];
  $('askt').textContent=a?a.t:s.x.t;$('askn').value='';askD();$('ask').showModal();
}
/* تشغيل برومبت: ما بين [ ] يُملأ هنا قبل فتح Claude */
let runP='',runT='';
const runF=()=>{let p=runP;for(const i of $('runf').querySelectorAll('input,textarea'))if(i.value.trim())p=p.split(i.dataset.ph).join(i.value.trim());return p+(runT?'\n\nالموضوع:\n'+runT:'')};
const runL=()=>{$('runw').href='https://claude.ai/new?q='+encodeURIComponent(cut(runF(),6000))};
function run(id,wi){const s=SEEN[id];if(!s||!s.x.pr)return;runP=s.x.pr;runT=wi&&SEEN[wi]?plain(SEEN[wi].x):'';const H=[...new Set(runP.match(/\[[^\[\]\n]{2,90}\]/g)||[])].slice(0,8);
  $('runt').textContent=s.x.t;$('runf').innerHTML=(runT?`<p class="mt">سيُرسل معه: ${esc(SEEN[wi].x.t)}</p>`:'')+H.map((h,i)=>`<label class="lb" for="ph${i}" dir="auto">${esc(h.slice(1,-1))}</label><input class="srch" id="ph${i}" data-ph="${esc(h)}" autocomplete="off" dir="auto">`).join('')+(H.length?'<p class="mt">اترك الخانة فارغة ليسألك Claude عنها أو تبقى كما هي.</p>':'');runL();$('run').showModal()}
$('runf').oninput=runL;$('runx').onclick=()=>$('run').close();$('runw').addEventListener('click',()=>{clip(runF(),'نُسخ البرومبت أيضًا. إن فُتح Claude فارغًا فالصقه.');setTimeout(()=>$('run').close(),300)});
{let w=0,L=0;const t=$('tt'),f=()=>{w=0;const y=scrollY;if(y<700)t.hidden=true;else if(y<L-12)t.hidden=false;else if(y>L+6)t.hidden=true;if(Math.abs(y-L)>6)L=y};addEventListener('scroll',()=>{if(!w)w=requestAnimationFrame(f)},{passive:true});t.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
$('askn').oninput=askL;$('askx').onclick=()=>$('ask').close();
$('askw').addEventListener('click',()=>{clip(askP(),'نُسخ الطلب أيضًا. إن فُتح Claude فارغًا فالصقه.');setTimeout(()=>$('ask').close(),300)});
let SMP;const smp=async()=>{if(OUT)return null;if(SMP===undefined)SMP=await Promise.race([claude.use('sample').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),20000))]);return SMP};
const smpErr=e=>toast(e&&e.code==='rate_limited'?'بلغت حد الاستخدام الآن. حاول لاحقًا.':e&&e.code==='not_granted'?'لم يُسمح للصفحة بسؤال Claude.':'تعذّر الوصول إلى Claude. أعد المحاولة.');

/* حفظ الفوائد في نوشن: قاعدة «الفوائد» */
const FDS='44465b44-7182-816a-be5e-000bb06b1c7e',FDB='https://app.notion.com/p/44465b447182813295e7f82b5f1358d3';
const faida=(x0,ctx)=>/^(her|poe|cul)$/.test(x0.k||'')||isP(x0)||ctx.a==='fawaid'||ctx.show;
const fRow=(x0,ctx)=>{const x=norma(x0),v=(x.vs||[]).map(l=>l.join(' ... ')).concat(x.vl||[]).join('\n'),t=(v||x.d||x.q||'').trim(),p={'الفائدة':x0.t.slice(0,300),'النوع':v?'شعر':ctx.a==='fawaid'||x0.k==='her'?'فائدة':x0.k==='cul'?'ثقافة وكتب':'أخرى','النشرة':(AG[ctx.a]||[''])[0],'date:تاريخ النشرة:start':ctx.date,'date:تاريخ النشرة:is_datetime':0},c=[];
  if(t)p['النص']=t.slice(0,1900);if(v&&(x.d||x.g))p['الشرح']=[x.d,x.g&&'معاني الكلمات: '+x.g].filter(Boolean).join('\n').slice(0,1900);if(x.h||x.m)p['القائل أو الكتاب']=String(x.h||x.m).slice(0,300);if(safe(x0.u))p['المصدر']=x0.u;return p};
const ntBtn=(id,x0,ctx)=>{if(!faida(x0,ctx))return '';return `<div data-ntb="${id}">${ntIn(id)}</div>`};
const ntIn=id=>{const n=NOT[id];return n?`<a class="mo ra" href="${esc(safe(n.u)||FDB)}" target="_blank" rel="noopener">محفوظة في نوشن</a>`:''};
function opts(id){
  const s=SEEN[id];if(!s)return;const n=NOT[id],row=(a,k,t)=>`<button type="button" ${a} data-id="${id}">${ic(k)}${t}</button>`,x=s.x;
  $('actt').textContent=x.t;$('actl').innerHTML=(faida(x,s.ctx)?(n?`<a href="${esc(safe(n.u)||FDB)}" target="_blank" rel="noopener">${ic('nt')}محفوظة في نوشن، افتحها</a>`:`<button type="button" data-nt="${id}">${ic('nt')}احفظها في فوائد نوشن</button>`):'')+row('data-cp','cp','انسخ النص')+row('data-sh','sh','شارك');$('act').showModal()}
async function toNotion(b){
  const id=b.dataset.nt,s=SEEN[id];if(!s||b.disabled)return;
  if(OUT){const p=fRow(s.x,s.ctx);askT='';const q='احفظ هذه الفائدة في قاعدة «الفوائد» في نوشن ('+FDB+')، في الحقول المذكورة وبالنص نفسه دون تغيير:\n\n'+Object.entries(p).filter(([k])=>!/is_datetime/.test(k)).map(([k,v])=>k.replace(/^date:|:start$/g,'')+': '+v).join('\n');clip(q,'نُسخ الطلب أيضًا. إن فُتح Claude فارغًا فالصقه.');open('https://claude.ai/new?q='+encodeURIComponent(cut(q,6000)),'_blank','noopener');return}
  b.disabled=true;b.textContent='يحفظها…';
  try{if(!MCP)throw {code:'none'};
    const r=await MCP.callTool('Notion','notion-create-pages',{parent:{type:'data_source_id',data_source_id:FDS},pages:[{properties:fRow(s.x,s.ctx)}]},{cache:false});
    let p=r&&r.payload;if(typeof p==='string')try{p=JSON.parse(p)}catch(e){}const u=(/https:\/\/[^\s"'<>)\\]*notion[^\s"'<>)\\]*/.exec(JSON.stringify(p||''))||[''])[0];
    await write('notion',id,{u,at:new Date().toISOString()},NOT);toast('حُفظت في «الفوائد» في نوشن');
  }catch(e){const c=e&&e.code;b.disabled=false;toast(c==='not_granted'||c==='consent_denied'?'لم يُسمح للصفحة بالكتابة في نوشن.':c==='needs_reauth'?'أعد ربط نوشن من إعدادات Claude.':c==='none'||c==='server_not_connected'?'نوشن غير متصل في هذه الصفحة الآن.':'تعذّر الحفظ في نوشن. تأكد من القاعدة قبل الإعادة حتى لا تتكرر.')}
  finally{for(const z of document.querySelectorAll('[data-ntb]'))if(z.dataset.ntb===id)z.innerHTML=ntIn(id)}
}

/* وضع القارئ: يُجلب نص المقال عند الطلب عبر خدمة r.jina.ai، ولا يُخزَّن */
const PUB='https://falmalki.github.io/daily-brief/reader/',NOR=/(^|\.)(x\.com|twitter\.com|t\.co|youtube\.com|youtu\.be|spotify\.com|tiktok\.com|instagram\.com|claude\.ai|podcasts\.apple\.com|apps\.apple\.com|t\.me|reddit\.com)$/;
const rdOk=u=>{const h=host(u);return h&&!NOR.test(h)};
const rdBtn=u=>!rdOk(u)?'':OUT?`<button type="button" class="rdn" data-read="${esc(u)}" aria-label="وضع القارئ" title="وضع القارئ">${ic('bk')}</button>`:`<a class="rdn" href="${PUB}#read-${encodeURIComponent(u)}" target="_blank" rel="noopener" aria-label="وضع القارئ" title="وضع القارئ">${ic('bk')}</a>`;
const RD={};let rdN=0,rdI='';
function mdArt(md,title){
  let t=md.replace(/\r/g,'').replace(/^(#{1,6}\s.*)$/gm,'\n$1\n').replace(/^\s*[-*]\s*\[[ x]\].*$/gmi,'§§').replace(/```[\s\S]*?```/g,m=>'\n\n'+m.replace(/```\w*/g,'').trim()+'\n\n').replace(/^(.+)\n=+\s*$/gm,'# $1').replace(/^(.+)\n-{3,}\s*$/gm,'## $1').replace(/!\[[^\]]*\]\([^)]*\)/g,'');
  const plainL=s=>s.replace(/\[([^\]]*)\]\([^)]*\)/g,'$1'),o=[];
  for(let b of t.split(/\n\s*\n/)){b=b.trim();if(!b)continue;
    const lk=(b.match(/\[([^\]]*)\]\([^)]*\)/g)||[]).map(x=>plainL(x)).join('').length,p=plainL(b).replace(/\*\*|__|`/g,'').replace(/(^|\s)[*_]([^*_\n]+)[*_]/g,'$1$2').replace(/\\([^\w\s])/g,'$1').replace(/https?:\/\/\S+/g,'').trim();if(!p||lk>p.length*.55)continue;if(/^(§§\s*)+$/.test(p)){o.push(['z']);continue}
    const h=/^(#{1,6})\s+(.*)$/s.exec(p);if(h){o.push(['h',h[2].replace(/\s+/g,' ')]);continue}
    if(/^>/.test(p)){o.push(['q',p.replace(/^>\s?/gm,'').trim()]);continue}
    if(/^([-*+•]|\d+[.)])\s/.test(p)){const L=p.split(/\n(?=\s*(?:[-*+•]|\d+[.)])\s)/).map(x=>x.replace(/^\s*(?:[-*+•]|\d+[.)])\s+/,'').replace(/\s+/g,' ').trim()).filter(x=>x.length>2);if(L.join('').length/L.length>=28)o.push(['l',L]);continue}
    if(p.length>=60||/[.!?؟:»”"]$/.test(p)&&p.length>25)o.push(['p',p.replace(/\s*\n\s*/g,' ')]);}
  const k=tcl(title||'').slice(0,40);let a=k?o.findIndex(x=>x[0]==='h'&&tcl(x[1]).startsWith(k)):-1;let B=o.slice(a+1);const long0=n=>B.slice(0,n).filter(x=>x[0]==='p'||x[0]==='q').map(x=>x[1]).join(' ').split(/\s+/).length>=60;
  let e=B.findIndex((x,i)=>x[0]==='z'&&long0(i));if(e>0){let h=e;while(h>0&&B[h][0]!=='h')h--;B=B.slice(0,h>0&&long0(h)?h:e)}
  e=B.findIndex((x,i)=>x[0]!=='l'&&typeof x[1]==='string'&&x[1].length<70&&/^(\d+\s+)?(comments?|leave a (reply|comment)|related( articles| posts)?|subscribe|sign up|newsletter|more (from|stories|on)|read more|recommended|you may also|about the author|التعليقات|تعليقات|اترك تعليق|اقرأ أيض|مواضيع ذات صلة|مقالات ذات صلة|المزيد من|الأكثر قراءة)/i.test(x[1])&&long0(i));if(e>0)B=B.slice(0,e);B=B.filter(x=>x[0]!=='z'&&!/^by\s?\S.{0,140}\bat \d/i.test(x[1]));
  const R=[];B.forEach((x,i)=>{if(x[0]==='h'){const n=B[i+1];if(!n||n[0]==='h')return}R.push(x)});return R;
}
async function read(u,back){
  if(!safe(u))return;const n=++rdN,d=$('rd'),b=$('rdb');$('rdo').href=u;$('rdt').textContent='';b.innerHTML='<p class="msg">يستخرج نص المقال…</p>';$('rds').textContent=host(u);
  if(!d.open){d.showModal();if(!back)history.pushState({rd:1},'')}d.scrollTop=0;
  try{let r=RD[u];if(!r){const c=new AbortController(),z=setTimeout(()=>c.abort(),40000),q=await fetch('https://r.jina.ai/'+u,{headers:{Accept:'application/json'},signal:c.signal});clearTimeout(z);if(!q.ok)throw 0;const j=(await q.json()).data||{};r=RD[u]={t:j.title||'',B:mdArt(j.content||'',j.title)}}
    if(n!==rdN)return;const w=r.B.flat(2).join(' ').split(/\s+/).length;if(w<120)throw 0;
    ASK.rd={t:r.t,b:u};const L=dr(r.t+' '+r.B.filter(x=>x[0]==='p').slice(0,3).map(x=>x[1]).join(' '));$('rdt').textContent=r.t;$('rdt').dir=L;$('rds').textContent=host(u)+' · نحو '+Math.max(1,Math.round(w/200))+' د قراءة';
    b.innerHTML=`<div dir="${L}" lang="${L==='rtl'?'ar':'en'}">${r.B.map(([k,x])=>k==='h'?`<h3>${esc(x)}</h3>`:k==='q'?`<blockquote>${esc(x)}</blockquote>`:k==='l'?`<ul>${x.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:`<p>${esc(x)}</p>`).join('')}</div><p class="mt end">استُخرج النص آليًا، وقد ينقص منه شيء أو يبقى فيه زائد.</p><div class="bts">${rdI&&!READ[rdI]?`<button type="button" class="btn cl rdk" data-rdn="${rdI}">${ic('rd')}تمت القراءة</button>`:''}${askBtn('rd',r.t,u)}</div>`;
  }catch(e){if(n===rdN){delete RD[u];b.innerHTML=`<p class="msg">تعذّر استخراج نص هذا المقال. قد يكون الموقع يمنع ذلك أو يطلب اشتراكًا.</p><a class="ok" href="${esc(u)}" target="_blank" rel="noopener">افتح المقال في موقعه</a>`}}
}
const rdClose=()=>{rdN++;if($('rd').open)$('rd').close()};
$('rdx').onclick=()=>history.state&&history.state.rd?history.back():rdClose();$('rd').addEventListener('cancel',e=>{e.preventDefault();$('rdx').click()});addEventListener('popstate',rdClose);

/* كتبي */
let mention=null,BD=null;const OPT={},JUST={};
const tcl=t=>norm(t).replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// يُعتمد تلقائيًا فقط: عنوان مطابق من كلمتين فأكثر، ومؤلف واحد لا غير
const sure=(t,o)=>{const k=tcl(t),e=(o||[]).filter(x=>tcl(x.t)===k||tcl(x.t.split(/[:：]/)[0])===k);if(k.split(' ').length<2||!e.length||new Set(e.map(x=>tcl(x.a||''))).size>1)return null;return e.sort((a,b)=>Object.keys(b).length-Object.keys(a).length)[0]};
const ent=t=>String(t??'').replace(/&#(\d+);/g,(m,n)=>String.fromCodePoint(+n)).replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/[\u064B-\u0652](?=[\u064B-\u0652])/g,'');
const bmeta=i=>[ent(i.a),ent(i.p),i.y,i.n?i.n+' صفحة':''].filter(Boolean).map(x=>`<bdi>${esc(x)}</bdi>`).join('، ');
const sname=u=>/goodreads/.test(u)?'Goodreads':/openlibrary/.test(u)?'Open Library':host(u);
async function lookup(id,t){
  if(navigator.onLine===false){OPT[id]={off:1};return}
  OPT[id]={w:1};let o=[];
  try{
    BD=BD||await get('data/books.json').catch(()=>null);
    const h=BD&&BD[norm(t)];if(h)o=h.o;
    if(!o.length&&OUT){const c=new AbortController(),z=setTimeout(()=>c.abort(),15000);
      const r=await fetch('https://openlibrary.org/search.json?limit=5&fields=title,author_name,publisher,first_publish_year,cover_i,key&q='+encodeURIComponent(t),{signal:c.signal});clearTimeout(z);if(!r.ok)throw 0;
      const w=tcl(t).split(' ');o=(await r.json()).docs.filter(x=>{const k=tcl(x.title);return w.filter(z=>k.includes(z)).length>=w.length/2}).map(x=>({t:x.title,a:(x.author_name||[]).slice(0,2).join('، '),p:(x.publisher||[])[0]||'',y:x.first_publish_year||0,c:x.cover_i?`https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg`:'',u:'https://openlibrary.org'+x.key}))}
    else if(!o.length&&JUST[id]){const s=await smp();if(s&&(await s.limits()).webSearch){
      const j=await s.json('ابحث في الإنترنت عن كتاب عنوانه: «'+t+'». أعد JSON فقط بهذا الشكل: {"o":[{"t":"العنوان كما في المصدر","a":"المؤلف","p":"الناشر أو فارغ","y":سنة النشر أو 0,"u":"رابط الصفحة التي أخذت منها"}]}. ثلاثة كتب على الأكثر. لا تضع إلا ما وجدته في صفحة فعلية، ولا تخمّن أي حقل. إن لم تجد فأعد {"o":[]}.',{webSearch:true});
      o=(j&&Array.isArray(j.o)?j.o:[]).filter(x=>x&&x.t&&safe(x.u)).slice(0,3).map(x=>({t:String(x.t),a:String(x.a||''),p:String(x.p||''),y:+x.y||0,u:x.u,ai:1}))}}
    {const B=BOOKS[id],k=tcl(t),ex=x=>tcl(x.t)===k||tcl(x.t.split(/[:：]/)[0])===k;if(B&&B.from||k.split(' ').length<2)o=o.filter(ex)}   // عنوان من النشرة، أو من كلمة واحدة: لا يُعرض إلا المطابق
    const s=sure(t,o);OPT[id]={o:s?[s]:o.slice(0,4)};   // لا يُعتمد شيء دون تأكيد صاحبه
  }catch(e){OPT[id]=e&&e.code?{o:[]}:{off:1}}
}
const again=()=>{if(tab()==='books'&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))books()};
addEventListener('online',()=>{if(bkS().due)bkSync();for(const k in OPT)if(OPT[k].off)delete OPT[k];again()});
function bookRow([id,b]){
  const i=b.i,z=OPT[id],e=esc(id);let s='';
  if(b.ed)s='';
  if(EDT===id)s=`<form class="edb" data-edf="${e}"><label>المؤلف<input class="srch" name="a" value="${esc(i&&i.a||'')}"></label><label>دار النشر<input class="srch" name="p" value="${esc(i&&i.p||'')}"></label><div class="bts"><button class="btn">احفظ</button><button type="button" class="lk" data-edx>إلغاء</button></div></form>`;
  else if(i)s=`<p class="mt">${bmeta(i)||'بلا بيانات'}</p><div class="bts">${safe(i.u)?`<a class="lk" href="${esc(i.u)}" target="_blank" rel="noopener">${esc(sname(i.u))}</a>`:''}<button type="button" class="lk" data-edb="${e}">عدّل</button>${i.u?`<button type="button" class="lk" data-nob="${e}">ليس هذا الكتاب</button>`:''}</div>`;
  else if(z&&z.w)s='<p class="mt">يبحث عن بياناته في الإنترنت…</p>';
  else if(z&&z.off)s=`<p class="mt">تعذّر الاتصال بالإنترنت. سأكمل بياناته عند عودته.</p><div class="bts"><button type="button" class="lk" data-fnd="${e}">حاول الآن</button></div>`;
  else if(z&&z.o&&z.o.length&&!b.no)s=`<p class="mt">${z.o.length===1?'هل هذا هو الكتاب؟ اضغطه لتأكيده.':'أي كتاب تقصد؟'}</p><div class="ops">${z.o.map((o,n)=>`<button type="button" data-pick="${e}" data-n="${n}"><b>${esc(o.t)}</b><span>${bmeta(o)}</span></button>`).join('')}<button type="button" data-nob="${e}">${z.o.length===1?'ليس هو':'ليس أيًا منها'}</button></div>`;
  else s=`<p class="mt">${z||b.no?'لم أجد بياناته.':'بياناته غير مكتملة.'}</p><div class="bts"><button type="button" class="lk" data-fnd="${e}">ابحث عنها</button><button type="button" class="lk" data-edb="${e}">اكتبها بنفسك</button><a class="lk" href="https://www.goodreads.com/search?q=${encodeURIComponent(b.t)}" target="_blank" rel="noopener">Goodreads</a></div>`;
  return `<div class="row bkr${b.done?' done':''}"><input type="checkbox" id="c${e}" data-done="${e}" ${b.done?'checked':''}>${OUT&&i&&safe(i.c)?`<img src="${esc(i.c)}" alt="" loading="lazy" onerror="this.remove()">`:''}<div><label for="c${e}"><b>${esc(i&&i.t||b.t)}</b></label>${s}${b.from?`<p class="mt">${esc(b.from)}</p>`:''}</div><button type="button" class="x" data-delb="${e}">إزالة</button></div>`;
}
let EDT='';
async function books(){
  const t=++tok;$('h').textContent='كتبي';
  const B=Object.entries(BOOKS).sort((a,b)=>String(b[1].at).localeCompare(a[1].at)),S=Object.entries(SKIP);
  app.innerHTML=two(BKN,'books')+`<div class="w"><form id="addb"><label class="lb" for="bt">أضف كتابًا تبحث عنه في المعرض</label><div class="add"><input class="srch" id="bt" autocomplete="off" placeholder="عنوان الكتاب"><button>أضف</button></div></form>${B.length?B.map(bookRow).join('')+'<p class="mt">ضع علامة على الكتاب إذا اشتريته.</p>':'<p class="msg" style="padding:18px 0">القائمة فارغة. اختر مما ورد في نشراتك بالأسفل، أو اكتب عنوانًا.</p>'}
  <h2 class="tp">كتب وردت في نشراتك</h2><div id="ment"><p class="msg">يجمعها من كل الأعداد…</p></div>
  ${S.length?`<details class="ex"><summary>كتب تجاهلتها (${S.length})</summary>${S.map(([id,b])=>`<div class="row"><div>${esc(b.t)}</div><button type="button" class="x" data-uns="${esc(id)}">أعده</button></div>`).join('')}</details>`:''}
  <h2 class="tp">صفحاتك الأخرى</h2>${go(U+'4NENYiY7bCDGtUTYcsz7np','مكتبتي','ما تملكه، وإضافة الكتب بالصورة')}${go(U+'EFj1tqsEPdWdYEGQfmCPaC','قائمة معرض القاهرة','الأسعار والقاعات')}${go(U+'SLGRBpAL5hhaZiRU45WFUJ','برنامج القاهرة','من 20 إلى 29 يناير')}</div>`;
  if(dbOn||OUT)for(const [id,b] of B)if(!b.i&&!b.no&&!OPT[id])lookup(id,b.t).then(again);
  if(!BD)BD=await get('data/books.json').catch(()=>null);
  if(!mention){const m={};for(const x of months()){let o;try{o=await month(x)}catch(e){continue}for(const s of IDX.issues.filter(i=>i.date.startsWith(x)).reverse())for(const z of o[s.id].items)if(z.b){const k=norm(z.b);if(!m[k])m[k]={b:z.b,s,z}}}mention=Object.values(m).sort((a,b)=>b.s.date.localeCompare(a.s.date))}
  if(t!==tok||!$('ment'))return;
  const L=mention.filter(({b})=>{const id=hash(norm(b));return !BOOKS[id]&&!SKIP[id]});
  $('ment').innerHTML=L.length?`<p class="mt">${L.length} عنوانًا، استُخرجت آليًا وقد يقع فيها خطأ.</p>`+L.map(({b,s,z})=>{let i=sure(b,(BD&&BD[norm(b)]||{}).o);if(i&&/[ء-ي]/.test(i.a||'')){const q=norm(z.t+' '+(z.d||'')),l=norm(i.a.split(/[،,]/)[0]).trim().split(/\s+/).pop();if(!q.includes(l))i=null}return `<div class="row cnd"><div><b>${esc(b)}</b>${i?`<p class="mt">قد يكون: ${bmeta(i)}</p>`:''}<p class="mt">${safe(z.u)?`<a href="${esc(z.u)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(z.t)}</a> · `:''}${esc(AG[s.a][1])}، ${esc(long(s.date))}</p><div class="bts">${bookBtn(b,{a:s.a,date:s.date})}<button type="button" class="lk" data-skip="${esc(b)}">تجاهل</button></div></div></div>`}).join(''):'<p class="msg">لا كتب جديدة في نشراتك.</p>';
}

/* أفكاري */
const IST={new:'جديدة',doing:'أعمل عليها',later:'مؤجلة',built:'نُفذت',drop:'تركتها'};let itb='new',ibusy='',idraft='';
const evl=v=>v?`<div class="ev"><b>${esc(v.v)}</b><p>${esc(v.why)}</p>${v.hard?`<p><strong>الصعوبة:</strong> ${esc(v.hard)}</p>`:''}${v.first?`<p><strong>أول خطوة:</strong> ${esc(v.first)}</p>`:''}</div>`:'';
function ideaCard([id,x]){const L=dr(x.t);return `<article class="it idea"><h3 dir="${L}">${esc(x.t)}</h3>${x.d?`<div class="d" dir="${dr(x.d)}">${esc(x.d)}</div>`:''}<div dir="${dr(x.ev&&x.ev.why||'')}">${dr(x.ev&&x.ev.why||'ا')==='ltr'?evl(x.ev).replace('الصعوبة:','Difficulty:').replace('أول خطوة:','First step:'):evl(x.ev)}</div><p class="mt">${esc(long(iso(new Date(x.at))))}${x.src?' · '+esc(x.src):''}</p><div class="bts"><label class="sl"><span class="vh">حالة الفكرة</span><select data-ist="${esc(id)}">${Object.entries(IST).map(([k,n])=>`<option value="${k}"${x.st===k?' selected':''}>${n}</option>`).join('')}</select></label>${askBtn('i-'+id,x.t,[x.d,x.ev&&('تقييم سابق: '+x.ev.v+'. '+x.ev.why)].filter(Boolean).join('\n'))}${OUT?'':`<button type="button" class="lk" data-iev="${esc(id)}"${ibusy===id?' disabled':''}>${ibusy===id?'يقيّمها…':x.ev?'أعد التقييم':'قيّمها'}</button>`}<button type="button" class="lk" data-idl="${esc(id)}">احذف</button></div></article>`}
function ideas(){
  if(OUT)itb='new';tok++;$('h').textContent='مساحتي';
  const A=Object.entries(IDEAS).filter(z=>itb==='old'?z[1].old:!z[1].old).sort((a,b)=>itb==='old'?(a[1].n||0)-(b[1].n||0):String(b[1].at).localeCompare(a[1].at));
  app.innerHTML=`<div class="w">${OUT?'':`<div class="tabs"><button type="button" class="tab" data-itb="new" aria-pressed="${itb==='new'}">أفكار جديدة</button><button type="button" class="tab" data-itb="old" aria-pressed="${itb==='old'}">أفكار سابقة قيّمها Claude</button></div>`}${itb==='new'?`<form id="addi"><label class="lb" for="it">سجّل الفكرة كما خطرت لك</label><textarea class="srch" id="it" rows="3" placeholder="السطر الأول عنوانها، والباقي تفاصيل إن وُجدت">${esc(idraft)}</textarea><button class="ok" id="iadd">أضف الفكرة</button></form>`:''}<div class="g" style="margin-top:18px">${A.map(ideaCard).join('')}</div>${A.length?'':`<p class="msg">${dbOn?(itb==='new'?'لا أفكار جديدة بعد.':'لا أفكار سابقة هنا.'):'جارٍ فتح أفكارك…'}</p>`}${OUT?`${A.length?'<button type="button" class="btn" data-exi style="margin-top:18px">انسخ أفكاري لنقلها</button><p class="mt" style="margin-top:8px">الصقها في نسختك داخل Claude: محفوظاتي، ثم «انقل محفوظاتك».</p>':''}<p class="mt" style="margin-top:18px">تُحفظ أفكارك هنا في هذا المتصفح وحده، ولا يراها زوار الموقع.</p>${go(HOME+'#ideas','الأفكار السابقة والتقييم','في نسختك داخل Claude')}`:''}</div>`;
}
async function rate(id){
  const x=IDEAS[id];if(!x||ibusy)return;ibusy=id;ideas();
  try{const s=await smp();if(!s){toast('التقييم غير متاح الآن. انقل الفكرة إلى Claude بدلًا من ذلك.');return}
    const j=await s.json('قيّم فكرة مشروع بصراحة ودون مجاملة. صاحبها أستاذ رياضيات جامعي يبحث في نظرية الاحتراق، ويدرّس المعادلات التفاضلية والتحليل العددي، ويقرأ كتب التراث المطبوعة، ويبني لنفسه أدوات بمساعدة Claude، ووقته محدود. لا تخمّن ما لا تعرفه، واكتب بكلام مباشر بلا مصطلحات. إن كانت الفكرة عن بحثه العلمي فاكتب why وhard وfirst بالإنجليزية.\nأعد JSON فقط: {"v":"تستحق البدء" أو "تحتاج إلى توضيح" أو "أجّلها" أو "اتركها","why":"السبب في جملتين","hard":"أصعب ما فيها في جملة","first":"أول خطوة يمكن إنجازها في يوم"}\n\nالفكرة: '+x.t+'\n'+(x.d||''));
    if(!j||!j.v)throw 0;await write('ideas',id,{...IDEAS[id],ev:{v:String(j.v),why:String(j.why||''),hard:String(j.hard||''),first:String(j.first||''),at:new Date().toISOString()}},IDEAS);
  }catch(e){smpErr(e)}finally{ibusy='';if(tab()==='ideas')ideas()}
}

/* بحثي. PF: ملفات «مساحتي» المنشورة في الموقع العام */
const PF={};
let rk='';
const stamp=s=>{const t=new Date(s);return long(iso(t))+'، '+clock('0000-00-00 '+String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'))};
function research(){
  tok++;$('h').textContent='البحث';
  if(OUT&&!PF.r){PF.r=1;get('data/research.json').then(o=>{Object.assign(RES,o);PF.r=2}).catch(()=>{PF.r=0;toast('تعذّر فتح الملخص. تأكد من الاتصال.')}).finally(()=>{if(PF.r&&tab()==='research')research()})}
  const K=Object.keys(RES).sort().reverse(),r=RES[K.includes(rk)?rk:K[0]];
  const up=`https://claude.ai/new?q=${encodeURIComponent('حدّث صفحة «نشاطي البحثي» في '+HOME+'\nراجع محادثاتي معك خلال آخر 24 ساعة، ثم أضف مستندًا جديدًا إلى قاعدة الصفحة في مجموعة research، معرّفه تاريخ اليوم (YYYY-MM-DD)، وبنفس حقول أحدث مستند فيها. اكتب بنود البحث بالإنجليزية وبقية الأعمال بالعربية. اذكر ما تحقق فعلًا وما لم يُراجع، ولا تخمّن.\nثم أضف المستند نفسه إلى الملف reader/data/research.json في مستودع falmalki/daily-brief ليظهر في الموقع العام.')}`;
  app.innerHTML=two(RSN,'research')+`<div class="w">${r?`<p class="mt" style="padding-top:20px">من ${esc(stamp(r.from))} إلى ${esc(stamp(r.to))}</p>${K.length>1?`<div class="tabs">${K.slice(0,14).map(k=>`<button type="button" class="tab" data-rk="${esc(k)}" aria-pressed="${RES[k]===r}">${esc(long(k))}</button>`).join('')}</div>`:''}<div class="g" dir="ltr" style="margin-top:12px">${(r.items||[]).map((x,n)=>`<article class="it rs"><p class="stq">${esc(x.s)}</p><h3>${esc(x.t)}</h3><ul>${(x.d||[]).map(d=>`<li>${esc(d)}</li>`).join('')}</ul>${x.n?`<p class="nx"><b>Next:</b> ${esc(x.n)}</p>`:''}<div class="bts" dir="rtl">${safe(x.u)?`<a class="lk" href="${esc(x.u)}" target="_blank" rel="noopener">افتح المحادثة</a>`:''}${askBtn('r-'+n,x.t,(x.d||[]).join('\n')+(x.n?'\nNext: '+x.n:'')+(x.u?'\n'+x.u:''))}</div></article>`).join('')||'<p class="msg" dir="rtl">لا نشاط بحثي في هذه المدة.</p>'}</div>
  ${(r.ask||[]).length?`<h2 class="tp">ينتظر جوابك</h2><ul class="qs" dir="ltr">${r.ask.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}
  ${(r.other||[]).length?`<h2 class="tp">أعمال أخرى مع Claude</h2>${r.other.map(o=>`<a class="stl" href="${esc(safe(o.u)||HOME)}" target="_blank" rel="noopener"><b>${esc(o.t)}</b><span>${esc(o.d)}</span></a>`).join('')}`:''}`:`<p class="msg">${dbOn&&(!OUT||PF.r===2)?'لا ملخص بعد.':'جارٍ فتح الملخص…'}</p>`}
  <a class="ok" href="${up}" target="_blank" rel="noopener" style="margin-top:26px;display:grid;place-items:center">لخّص آخر 24 ساعة الآن</a><p class="mt" style="margin-top:8px">يفتح محادثة في Claude تراجع عملك وتكتب الملخص هنا.</p></div>`;
}

/* مصروفاتي: القراءة فقط من «سجل المصروفات» في نوشن */
const NDS='collection://43265b44-7182-8135-ae3e-000bf78a866c',M0='2026-12',mny=n=>Math.round(n).toLocaleString('en'),m2=n=>(+n).toLocaleString('en',{maximumFractionDigits:2});
const nowM=()=>iso(new Date()).slice(0,7),addM=(m,k)=>{const [y,x]=m.split('-').map(Number);return iso(new Date(y,x-1+k,1)).slice(0,7)};
let mo='',mload='',merr='',mtry={};
const nrow=r=>{const s=r['date:التاريخ:start']||'',d=r['date:التاريخ:is_datetime']?new Date(s):D(s.slice(0,10));return {at:iso(d)+(r['date:التاريخ:is_datetime']?' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):''),n:String(r['العملية']||'بلا اسم').replace(/\\/g,''),a:+r['المبلغ']||0,b:r['البنك']||'',c:r['الفئة']||'بلا فئة',in:r['النوع']==='إيداع'?1:0,k:r['محسوب في الإنفاق']==='__YES__'?1:0,cu:r['العملة']||'SAR',u:safe(r.url)}};
async function pull(a,b){
  const r=await MCP.callTool('Notion','notion-query-data-sources',{data:{mode:'rows',data_source_url:NDS,limit:100,sort:[{property:'التاريخ',direction:'ascending'}],filter:{type:'group',operator:'and',filters:[{type:'property',property:'التاريخ',propertyType:'date',operator:'date_is_within',value:{type:'exact',value:{type:'daterange',start_date:a,end_date:b}}}]}}},{cache:false});
  let p=r.payload;if(typeof p==='string')p=JSON.parse(p);if(!p||!Array.isArray(p.results))throw new Error('shape');
  if(!p.has_more)return p.results;if(a===b)throw new Error('big');
  const x=D(a),y=D(b),m=new Date(x.getTime()+Math.floor((y-x)/2/864e5)*864e5),n=new Date(m);n.setDate(n.getDate()+1);return (await pull(a,iso(m))).concat(await pull(iso(n),b));
}
async function loadM(m,say){
  if(mload)return;mload=m;merr='';if(tab()==='money')money();
  try{
    for(let i=0;i<40&&!MCP;i++)await new Promise(r=>setTimeout(r,500));
    if(!MCP)throw {code:'none'};
    const a=D(m+'-01'),b=new Date(a.getFullYear(),a.getMonth()+1,1);a.setDate(0);
    const R={};for(const r of await pull(iso(a),iso(b)))R[r.url]=r;
    const rows=Object.values(R).map(nrow).filter(r=>r.at.startsWith(m)).sort((x,y)=>y.at.localeCompare(x.at));
    await write('exp',m,{rows,at:new Date().toISOString()},EXP);if(say)toast('حُدّثت من نوشن');
  }catch(e){const c=e&&e.code;merr=c==='not_granted'||c==='consent_denied'?'لم يُسمح للصفحة بقراءة نوشن.':c==='needs_reauth'?'أعد ربط نوشن من إعدادات Claude.':c==='server_not_connected'||c==='none'?'نوشن غير متصل في هذه الصفحة الآن.':'تعذّرت القراءة من نوشن.'}
  finally{mload='';if(tab()==='money')money()}
}
const by=(L,f)=>{const o={};for(const r of L){const k=f(r);(o[k]=o[k]||{s:0,n:0}).s+=r.a;o[k].n++}return Object.entries(o).sort((a,b)=>b[1].s-a[1].s)};
const spend=L=>L.filter(r=>!r.in&&r.k&&r.cu==='SAR'),sum=L=>L.reduce((s,r)=>s+r.a,0);
/* ملخص الشهر: مجموع كل يوم، وأبرز المجالات والأماكن. الموقع العام يصله هذا الملخص وحده */
const NOP=/^(تحويلات للغير|سحب نقدي)$/;
function agg(m){
  const X=EXP[m];if(!X)return null;if(X.days)return X;
  const sp=spend(X.rows||[]),days={};for(const r of sp)days[r.at.slice(0,10)]=(days[r.at.slice(0,10)]||0)+r.a;
  const top=(L,f)=>by(L,f).slice(0,5).map(([n,v])=>[n,v.s,v.n]);
  return {at:X.at,days,cat:top(sp,r=>r.c),place:top(sp.filter(r=>!NOP.test(r.c)),r=>r.n)}}
const upto=(A,d)=>Object.entries(A.days).reduce((s,[k,v])=>s+(+k.slice(8,10)<=d?v:0),0);
const times=n=>n===1?'مرة':n===2?'مرتان':n<11?n+' مرات':n+' مرة';
function money(){
  tok++;mo=mo||nowM();$('h').textContent='مساحتي';
  const m=mo,A=agg(m),[y,x]=m.split('-').map(Number),cur=m===nowM(),E=new Date(y,x,0).getDate(),td=cur?new Date().getDate():E;
  if(OUT){if(!PF.x){PF.x=1;get('data/exp.json').then(o=>{Object.assign(EXP,o);PF.x=2}).catch(()=>{PF.x=0;toast('تعذّر فتح المصروفات. تأكد من الاتصال.')}).finally(()=>{if(PF.x&&tab()==='money')money()})}}
  else if(dbOn&&!mtry[m]&&!mload&&(!A||Date.now()-new Date(A.at)>6e5)&&(!A||cur)){mtry[m]=1;setTimeout(()=>loadM(m))}
  const tot=A?upto(A,31):0,prev=Object.keys(EXP).filter(k=>k<m).sort().reverse().slice(0,5).map(k=>{const P=agg(k);return {k,a:upto(P,td),f:upto(P,31)}});
  const mx=Math.max(tot,...prev.map(p=>p.f),1),nm=k=>MN[+k.slice(5)-1]+(k.slice(0,4)!==m.slice(0,4)?' '+k.slice(0,4):''),p=prev[0],df=p&&p.a?Math.round((tot-p.a)/p.a*100):0;
  const bars=(L,f)=>`<div class="bl">${L.map(z=>`<div class="ct"><span><b dir="auto">${esc(z[0])}</b><em>${mny(z[1])} ر.س${f(z)}</em></span><i><u style="width:${Math.max(1,z[1]/L[0][1]*100)}%"></u></i></div>`).join('')}</div>`;
  app.innerHTML=`<div class="w mny"><div class="mh"><button type="button" class="nv" data-mm="1" aria-label="الشهر التالي"${cur?' disabled':''}>${sv('M9 5l7 7-7 7')}</button><h2>${MN[x-1]} ${y}</h2><button type="button" class="nv" data-mm="-1" aria-label="الشهر السابق"${Object.keys(EXP).some(k=>k<m)||m>M0?'':' disabled'}>${sv('M15 5l-7 7 7 7')}</button></div>
  ${!A?`<p class="msg">${mload?'يقرأ من نوشن…':(OUT?PF.x===2:dbOn)?'لا مصروفات مسجلة لهذا الشهر.':'جارٍ الفتح…'}</p>`:`
  <section class="tot"><span>${cur?'مصروفات الشهر حتى الآن':'مصروفات الشهر'}</span><strong>${mny(tot)} <small>ر.س</small></strong>${p?`<p>${df===0?'مثل':df>0?'أكثر من':'أقل من'} ${nm(p.k)}${cur?' حتى اليوم نفسه':''}${df?` بنسبة ${Math.abs(df)}%`:''}</p>`:''}</section>
  <h2 class="tp">مقارنة بالشهور السابقة</h2>${p?`<div class="bl">${[{k:m,a:tot,f:tot},...prev].map(q=>`<div class="ct"><span><b>${nm(q.k)}</b><em>${mny(q.f)} ر.س${cur&&q.k!==m?`، منها ${mny(q.a)} حتى يوم ${td}`:''}</em></span><i><u style="width:${Math.max(1,q.f/mx*100)}%"${q.k===m?'':' class="pm"'}></u></i></div>`).join('')}</div>`:`<p class="mt">بدأ التسجيل في ${nm(m)}. تظهر المقارنة هنا مع ${nm(addM(m,1))}.</p>`}
  <h2 class="tp">أبرز مجالات الصرف</h2>${bars(A.cat,z=>` · ${Math.round(z[1]/tot*100)}%`)}
  <h2 class="tp">أبرز أماكن الصرف</h2>${bars(A.place,z=>` · ${times(z[2])}`)}`}
  <p class="mt syn" style="margin-top:26px">${mload&&A?'يقرأ من نوشن…':merr?esc(merr)+(A?' تظهر آخر نسخة محفوظة.':''):A?'آخر قراءة من نوشن: '+esc(stamp(A.at)):''}${mload||OUT?'':' <button type="button" class="lk" data-mre>اقرأ الآن</button>'}</p></div>`;
}

/* محفوظاتي */
let sq='';
function saved(){
  tok++;$('h').textContent='محفوظاتي';
  app.innerHTML=`<div class="w"><label class="lb" for="sq">ابحث في محفوظاتك</label><input class="srch" id="sq" type="search" placeholder="كلمة تتذكرها" value="${esc(sq)}"><div id="sl"></div>${OUT?`<h2 class="tp">المزامنة بين متصفحاتك</h2><div id="bks">${bkBox()}</div>`:''}<details class="ex"><summary>نقل يدوي إلى نسخة أخرى</summary><p class="mt">انسخها من هنا، ثم افتح النسخة الأخرى والصقها في هذا المكان نفسه.</p><div class="add"><button type="button" data-exp>انسخ</button><input class="srch" id="imp" aria-label="الصق المحفوظات" placeholder="الصقها هنا" autocomplete="off"></div></details></div>`;slist();
}
function slist(){
  const r=$('sl');if(!r)return;const k=norm(sq.trim());
  const S=Object.values(SAVED).filter(s=>!k||norm(JSON.stringify(s.x)).includes(k)).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  r.innerHTML=S.length?`<div class="g" style="margin-top:18px">${S.map(s=>item(s.x,{a:s.a,date:s.date,show:1})).join('')}</div>`:`<p class="msg">${k?'لا نتيجة. جرّب كلمة أخرى.':!dbOn?'جارٍ فتح محفوظاتك…':'لا محفوظات بعد. اضغط علامة الحفظ تحت أي مادة.'}</p>`;
}

/* ديواني: أبيات يختارها القارئ بيتًا بيتًا */
let dwI='',vq='';
const lines=x=>(x.vs||(x.vl||[]).map(l=>[l])).filter(l=>/[\u0600-\u06ff]/.test(l.join('')));
function dwPick(id){const s=SEEN[id];if(!s)return;const x=norma(s.x),L=lines(x),old=DIW[id];dwI=id;
  $('dwt').textContent=[x.h||x.t,x.m].filter(Boolean).join('، ');$('dwl').innerHTML=L.map((l,i)=>`<label class="dwv"><input type="checkbox" value="${i}" ${!old||old.vs.some(o=>o.join()===l.join())?'checked':''}><span>${l.map(p=>`<i>${esc(p)}</i>`).join('')}</span></label>`).join('');$('dwd').hidden=!old;$('dwp').showModal()}
$('dwx').onclick=()=>$('dwp').close();
$('dws').onclick=()=>{const s=SEEN[dwI],x=norma(s.x),L=lines(x),vs=[...$('dwl').querySelectorAll('input:checked')].map(i=>L[+i.value]);if(!vs.length)return toast('اختر بيتًا واحدًا على الأقل');$('dwp').close();
  write('verses',dwI,{h:x.h||x.t,m:x.m||'',vs,d:x.d||'',g:x.g||'',u:x.u||'',a:s.ctx.a,date:s.ctx.date,at:new Date().toISOString()},DIW).then(ok=>ok&&toast('أُضيفت إلى ديوانك'))};
$('dwd').onclick=()=>{$('dwp').close();write('verses',dwI,null,DIW).then(ok=>ok&&toast('حُذفت من ديوانك'))};
function diwan(){tok++;$('h').textContent='محفوظاتي';app.innerHTML=`<div class="w"><label class="lb" for="vq">ابحث في ديوانك</label><input class="srch" id="vq" type="search" placeholder="شاعر أو كلمة من البيت" value="${esc(vq)}"><div id="dl"></div></div>`;dlist()}
function dlist(){const r=$('dl');if(!r)return;const k=norm(vq.trim()),A=Object.entries(DIW).filter(([,v])=>!k||norm([v.h,v.m,...v.vs.flat()].join(' ')).includes(k)).sort((a,b)=>String(b[1].at).localeCompare(a[1].at));
  r.innerHTML=A.length?`<div class="g" style="margin-top:18px">${A.map(([id,v])=>`<article class="it dwc"><h3>${esc(v.h)}</h3>${v.m?`<p class="mt">${esc(v.m)}</p>`:''}<div class="po">${v.vs.map(l=>`<div>${l.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`).join('')}</div>${v.d||v.g?`<details class="ex"><summary>الشرح</summary>${v.d?`<p>${esc(v.d)}</p>`:''}${v.g?`<p>${esc(v.g)}</p>`:''}</details>`:''}<div class="bts"><button type="button" class="lk" data-dwc="${id}">انسخ</button>${safe(v.u)?`<a class="lk" href="${esc(v.u)}" target="_blank" rel="noopener">المصدر</a>`:''}<button type="button" class="lk" data-dwx="${id}">احذف</button></div></article>`).join('')}</div>`:`<p class="msg">${k?'لا نتيجة. جرّب كلمة أخرى.':'ديوانك فارغ. اضغط علامة الريشة تحت أي أبيات، واختر منها ما تريد.'}</p>`}
/* اهتماماتي: ما استنتجه الموقع من التقييم، وما يكتبه القارئ بنفسه */
async function pref(k,l){if(await write('prefs',k,{l},PREF)){TS=null;if(tab()==='taste')mine()}}
const KN={ai:'الذكاء الاصطناعي والتقنية',dev:'الذكاء الاصطناعي والتقنية',sci:'العلم والبحث',cul:'الثقافة والكتب',soc:'المجتمع والاقتصاد',her:'التراث',poe:'الشعر',spo:'كرة القدم',lib:'المفضلة',pod:'البودكاست',nxt:'المواعيد'};
function tasteSum(){const o={up:{},dn:{},h:{}};for(const v of Object.values(VOTE)){if(v.r==='one')continue;if(v.r==='h'){const h=host(v.u);if(h)o.h[h]=(o.h[h]||0)+1;continue}const n=KN[v.k]||'';if(n){const b=v.v>0?o.up:o.dn;b[n]=(b[n]||0)+1}}return o}
function mine(){
  tok++;$('h').textContent='مساحتي';const V=Object.entries(VOTE),D1=V.filter(z=>z[1].v<0).sort((a,b)=>String(b[1].at).localeCompare(a[1].at)),S=tasteSum(),M=muted(),sb=(PREF.subs||{}).l||[],ln=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<li><span>${esc(k)}</span><b>${n}</b></li>`).join('');
  const txt=['هذه اهتماماتي كما سجّلتها في «قراءاتي اليومية». حدّث بها قسم «ما يهم القارئ» في الملف EDITORIAL.md في مستودع falmalki/daily-brief حتى تقرأها كل النشرات. اكتبها قواعد عامة، بلا اسمي ولا تقييمات مفردة لأن المستودع عام، واعرض عليّ التعديل قبل حفظه.',Object.keys(S.up).length?'يعجبني: '+Object.entries(S.up).map(z=>z.join(' ')).join('، '):'',Object.keys(S.dn).length?'لم يعجبني: '+Object.entries(S.dn).map(z=>z.join(' ')).join('، '):'',Object.keys(S.h).length?'مصادر لا أريدها: '+Object.keys(S.h).join('، '):'',M.length?'مواضيع لا أريدها: '+M.join('، '):'',D1.length?'أمثلة مما لم يعجبني:\n'+D1.slice(0,25).map(z=>'- '+z[1].t+(z[1].r?' ('+DNR[z[1].r]+')':'')).join('\n'):''].filter(Boolean).join('\n\n');
  app.innerHTML=`<div class="w edn"><h2 class="hd">مواضيع لا أريدها</h2><p class="mt">ما يرد فيه أحد هذه المواضيع لا يدخل المختارات.</p><form id="addm" class="add"><input class="srch" id="mt" autocomplete="off" aria-label="موضوع لا تريده" placeholder="مثل: عملات مشفرة"><button>أضف</button></form><div class="mus">${M.map(m=>`<button type="button" class="tab" data-unm="${esc(m)}" aria-label="أزل ${esc(m)}">${esc(m)} ×</button>`).join('')}</div>
  <h2 class="hd">ما فهمته من تقييمك<small>${V.length} تقييمًا</small></h2>${V.length?`<div class="tst">${Object.keys(S.up).length?`<div><h3>يعجبك</h3><ul>${ln(S.up)}</ul></div>`:''}${Object.keys(S.dn).length?`<div><h3>لا يعجبك</h3><ul>${ln(S.dn)}</ul></div>`:''}${Object.keys(S.h).length?`<div><h3>مصادر تستبعدها</h3><ul>${ln(S.h)}</ul></div>`:''}</div>`:'<p class="msg" style="padding:8px 0">لم تقيّم شيئًا بعد في هذا المتصفح.</p>'}
  ${D1.length?`<details class="gr"><summary><span>مواد لم تعجبك</span><small>${D1.length}</small></summary><div class="rws">${D1.slice(0,80).map(([id,v])=>`<div class="row"><div>${esc(v.t)}${v.r?`<p class="mt">${DNR[v.r]}</p>`:''}</div><button type="button" class="x" data-unv="${esc(id)}">تراجع</button></div>`).join('')}</div></details>`:''}
  <a class="ok" href="https://claude.ai/new?q=${encodeURIComponent(cut(txt,6000))}" target="_blank" rel="noopener" style="margin-top:18px">أرسلها إلى كل النشرات</a><p class="mt" style="margin-top:8px">يفتح Claude ومعه الملخص، ليحدّث الملف الذي تقرؤه النشرات. لا يُرسل شيء قبل أن تضغط إرسال.</p>
  <h2 class="hd">اشتراكاتي</h2><p class="mt">مقالات هذه المواقع تطلب اشتراكًا في الغالب، فلا تدخل المختارات إلا إذا كانت مهمة. علّم ما لديك اشتراك فيه.</p><div class="sbs">${PAY.map(([h,n])=>`<label><input type="checkbox" data-sub="${h}" ${sb.includes(h)?'checked':''}><bdi>${esc(n)}</bdi></label>`).join('')}</div></div>`;
}

/* الحفظ: قاعدة الصفحة داخل Claude، وذاكرة المتصفح خارجه */
function LS(){
  const K=c=>'qiraat-'+c,rd=c=>{try{return JSON.parse(localStorage.getItem(K(c))||'{}')}catch(e){return {}}},W={};
  const snap=c=>({docs:Object.entries(rd(c)).map(([id,v])=>({id,data:()=>v}))}),wr=(c,o)=>{localStorage.setItem(K(c),JSON.stringify(o));(W[c]||[]).forEach(f=>f(snap(c)))};
  return {all:rd,bulk:wr,collection:c=>({onSnapshot:f=>{(W[c]=W[c]||[]).push(f);f(snap(c))},doc:id=>({get:async()=>({exists:id in rd(c),data:()=>rd(c)[id]}),set:async v=>{const o=rd(c);o[id]=v;wr(c,o)},delete:async()=>{const o=rd(c);delete o[id];wr(c,o)}})})};
}
const busy={};
async function write(col,id,val,obj){
  if(!DB){toast('الحفظ غير متاح الآن. أعد فتح الموقع ثم حاول.');return false}
  if(busy[col+id])return false;busy[col+id]=1;const old=obj[id];
  if(val)obj[id]=val;else delete obj[id];marks();
  try{const r=DB.collection(col).doc(id);if(val)await r.set(val);else await r.delete();if(OUT){mtSet(col,id,val);bkDue()}return true}
  catch(e){if(old)obj[id]=old;else delete obj[id];marks();toast('تعذّر الحفظ. أعد المحاولة.');return false}
  finally{busy[col+id]=0}
}
function marks(){
  for(const b of document.querySelectorAll('[data-save]'))b.setAttribute('aria-pressed',!!SAVED[b.dataset.id]);
  for(const b of document.querySelectorAll('[data-dw]'))b.setAttribute('aria-pressed',!!DIW[b.dataset.id]);
  for(const b of document.querySelectorAll('[data-vote]'))b.setAttribute('aria-pressed',VOTE[b.dataset.id]?.v===+b.dataset.vote);
  for(const b of document.querySelectorAll('[data-book]')){const on=!!BOOKS[hash(norm(b.dataset.book))];b.setAttribute('aria-pressed',on);b.textContent=on?'في كتب المعرض':'أضفه لكتب المعرض'}
}
async function initDb(){
  if(OUT)DB=LS();else{claude.use('mcp').then(m=>MCP=m).catch(()=>{});try{DB=await claude.use('db')}catch(e){DB=null}}
  if(!DB){dbOn=true;slist();return}
  const sub=(c,o,f)=>DB.collection(c).onSnapshot(s=>{for(const k in o)delete o[k];for(const d of s.docs)o[d.id]=Object.assign({},d.data());f()},()=>{dbOn=true;toast('تعذّر فتح محفوظاتك الآن. أعد فتح الموقع بعد لحظات.');if(tab()==='saved')slist()});
  sub('saved',SAVED,()=>{dbOn=true;marks();if(tab()==='saved'&&document.activeElement!==$('sq'))slist()});
  sub('verses',DIW,()=>{marks();if(tab()==='diwan'&&document.activeElement!==$('vq'))dlist()});let pi0=0;sub('prefs',PREF,()=>{TS=null;if(!pi0++&&Object.keys(PREF).length&&/^(today|day)$/.test(tab()))stay()});
  let vi=0;sub('votes',VOTE,()=>{TS=null;marks();if(!vi++&&Object.values(VOTE).some(v=>v.v<0)&&/^(today|day)$/.test(tab()))stay()});let ri=0;sub('read',READ,()=>{for(const b of document.querySelectorAll('[data-rdn]'))b.setAttribute('aria-pressed',!!READ[b.dataset.rdn]);if(!ri++&&Object.keys(READ).length&&RZ.test(tab()))stay()});
  sub('books',BOOKS,()=>{
    // تصحيح خطأ الاستخراج: «تكوين» دار النشر، والكتاب «سنوات قتال الشوارع» لطارق علي
    const w=hash(norm('تكوين')),x=BOOKS[w];if(x&&x.from&&!x.i){const t='سنوات قتال الشوارع';write('books',hash(norm(t)),{...x,t,i:{t,a:'طارق علي',p:'تكوين'}},BOOKS).then(ok=>ok&&write('books',w,null,BOOKS)).then(ok=>ok&&toast('صُحّح: «سنوات قتال الشوارع» بدل «تكوين»'))}
    marks();again()});sub('skip',SKIP,again);
  {const vw=(t,f)=>()=>{if(tab()===t&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))f()};
    sub('notion',NOT,()=>{for(const z of document.querySelectorAll('[data-ntb]'))if(NOT[z.dataset.ntb])z.innerHTML=ntIn(z.dataset.ntb)});sub('ideas',IDEAS,vw('ideas',ideas));if(!OUT){sub('research',RES,vw('research',research));sub('exp',EXP,vw('money',money));}}
  try{const d=await DB.collection('settings').doc('things').get();if(d.exists)TH=String(d.data().email||'')}catch(e){}
  try{const d=await DB.collection('state').doc('last').get();if(d.exists){LAST=d.data();if(tab()==='reading')reading()}}catch(e){}
}
const plain=x1=>{const x=norma(x1);return [x.t,(x.vs||[]).map(v=>v.join(' ... ')).join('\n')||(x.vl||[]).join('\n'),x.d,x.g,x.pr,x.u].filter(Boolean).join('\n\n')};
async function clip(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?m:'تعذّر النسخ من هنا.')}}
/* خارج Claude: جسر خاص في حساب Google لصاحب الموقع يرسل البريد إلى Things. رابطه في هذا الجهاز وحده، ولا يُكتب في الموقع */
const TK='qiraat-things',TRE=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,}\/exec$/;let TW=null;
const tUrl=()=>{try{const u=localStorage.getItem(TK)||'';return TRE.test(u)?u:''}catch(e){return ''}};
function tAsk(u,w){TW=w||null;$('tlu').value=u||tUrl();$('tle').textContent='';$('tl').showModal()}
async function tPost(m){const r=await fetch(tUrl(),{method:'POST',body:JSON.stringify(m)}),o=await r.json();if(!o.ok)throw 0}
/* المزامنة: كل متصفح يرفع نسخته إلى الجسر ويجلب نسخ غيره. الأحدث يغلب، والحذف يُسجَّل بوقته حتى لا يعود المحذوف */
const BK='qiraat-bk',MT='qiraat-mt',BKC=[['saved',SAVED],['books',BOOKS],['skip',SKIP],['votes',VOTE],['read',READ],['ideas',IDEAS],['verses',DIW],['prefs',PREF]];let bkT=0,bkE='',bkB=0,bkP=0;
const bkS=v=>{try{if(v)localStorage.setItem(BK,JSON.stringify({...bkS(),...v}));return JSON.parse(localStorage.getItem(BK)||'{}')}catch(e){return {}}};
const mtAll=()=>{try{return JSON.parse(localStorage.getItem(MT)||'{}')}catch(e){return {}}},mtPut=m=>{try{localStorage.setItem(MT,JSON.stringify(m))}catch(e){}};
const atOf=(m,c,id,v)=>Math.max((m[c]||{})[id]||0,v?Date.parse(v.at||'')||1:0);
function mtSet(c,id,v){if(!BKC.some(z=>z[0]===c))return;const m=mtAll(),t=Date.now(),o=m[c]=m[c]||{};if(v&&v.at&&Math.abs(Date.parse(v.at)-t)<2000)delete o[id];else o[id]=t;mtPut(m)}
function mergeIn(j,back){
  const R=j._m||{},M=mtAll();let n=0;
  for(const [c] of BKC){const L=DB.all(c),J=j[c]||{},rm=R[c]||{},m=M[c]=M[c]||{};let ch=0;
    for(const id of new Set([...Object.keys(J),...Object.keys(rm)])){if(!/^[\w-]{1,80}$/.test(id))continue;const v=J[id],l=L[id];
      if(back){if(v&&!l){L[id]=v;m[id]=Date.now();ch++}continue}
      const t=atOf(R,c,id,v);if(t<=atOf(M,c,id,l))continue;
      if(v){L[id]=v;ch++}else if(l){delete L[id];ch++}
      if(rm[id])m[id]=rm[id];else delete m[id]}
    if(ch){DB.bulk(c,L);n+=ch}}
  mtPut(M);return n}
const bkDue=()=>{if(!tUrl())return;bkS({due:1});clearTimeout(bkT);bkT=setTimeout(bkSync,4000)};
async function bkLoad(back){const r=await fetch(tUrl(),{method:'POST',body:'{"op":"load"}'}),o=await r.json();if(!o.ok||!Array.isArray(o.copies))throw 0;const me=bkS().dev;let n=0,own=0;for(const c of o.copies){if(c.prev&&!back)continue;const j=JSON.parse(c.data);if(j._d&&j._d===me)own=1;n+=mergeIn(j,back)}if(back&&n)bkS({due:1});return {n,own}}
function bkData(){const m=mtAll(),old=Date.now()-180*864e5,o={_d:bkS().dev,_m:m};let count=0;for(const [c] of BKC){o[c]=DB.all(c);count+=Object.keys(o[c]).length;for(const id in m[c]||{})if(!o[c][id]&&m[c][id]<old)delete m[c][id]}return {o,count:count+Object.values(m).reduce((a,x)=>a+Object.keys(x).length,0)}}
async function bkSync(){
  if(!OUT||!DB||!tUrl()||bkB||navigator.onLine===false)return;bkB=1;let ok=0;
  try{
    let s=bkS();if(!s.dev)s=bkS({dev:Date.now().toString(36)+Math.random().toString(36).slice(2,8)});
    const {n,own}=await bkLoad();bkP=Date.now();if(!s.linked||s.v!==2||!own)bkS({linked:1,v:2,due:1});
    if(n){toast(s.linked?'وصل جديد من متصفحك الآخر':'وصلت محفوظاتك إلى هذا المتصفح');if(!s.linked)route(true)}
    const {o:data,count}=bkData();
    if(bkS().due&&count){bkS({due:0});const r=await fetch(tUrl(),{method:'POST',body:JSON.stringify({op:'save',dev:bkS().dev,count,data:JSON.stringify(data)})}),o=await r.json();if(!o.ok)throw o.big?1:0}
    bkS({at:Date.now()});bkE='';ok=1;
  }catch(e){bkS({due:1});bkE=e===1?'محفوظاتك أكبر من سعة المزامنة.':'تعذّرت آخر مزامنة. سأعيد المحاولة عند فتح الموقع.'}
  bkB=0;if(ok&&bkS().due&&bkData().count){clearTimeout(bkT);bkT=setTimeout(bkSync,4000)}
  const b=$('bks');if(b)b.innerHTML=bkBox();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-bkP>6e4)bkSync()});
const bkBox=()=>{const s=bkS();return !OUT?'':!tUrl()?'<p class="mt">محفوظاتك في هذا المتصفح وحده. لتصل إلى متصفحاتك الأخرى: افتح هذه الصفحة في متصفح مربوط، واضغط «انسخ رابط الربط»، ثم افتح الرابط هنا.</p><div class="bts"><button type="button" class="btn" data-bkl>عندي رابط الجسر</button></div>':`<p class="mt">${bkE?esc(bkE)+' ':''}${s.at?'آخر مزامنة: '+esc(stamp(s.at))+'. تجري وحدها عند فتح الموقع وبعد كل تغيير.':'لم تجرِ مزامنة بعد.'}</p><div class="bts"><button type="button" class="lk" data-bkn>زامن الآن</button><button type="button" class="lk" data-bkc>انسخ رابط الربط</button><button type="button" class="lk" data-bkr>استعد من النسخ</button></div>`};
async function sendOut(b,m){
  if(!tUrl())return tAsk('',{id:b.dataset.id,m});
  b.dataset.w=1;toast('يرسلها إلى Things…');
  try{await tPost(m);b.setAttribute('aria-pressed',true);toast('أُرسلت إلى Things')}catch(e){delete b.dataset.w;toast(navigator.onLine===false?'لا اتصال بالإنترنت. لم تُرسل.':'تعذّر الإرسال إلى Things. أعد المحاولة.')}
}
function tSave(){
  const u=$('tlu').value.trim();if(!TRE.test(u)){$('tle').textContent='الرابط غير صحيح. يبدأ بـ script.google.com وينتهي بـ exec.';return}
  try{localStorage.setItem(TK,u)}catch(e){$('tle').textContent='المتصفح يمنع الحفظ في هذا الجهاز.';return}
  $('tl').close();const w=TW;TW=null;bkSync();if(!w){toast('رُبط الجسر');return}
  sendOut([...document.querySelectorAll('[data-th]')].find(z=>z.dataset.id===w.id)||{dataset:{id:w.id},setAttribute(){}},w.m)}
function tLink(){const k=/^#things=(.+)$/.exec(location.hash);if(!k)return;history.replaceState(null,'','#today');if(!OUT)return;let u='';try{u=decodeURIComponent(k[1])}catch(e){}if(TRE.test(u))tAsk(u)}
async function things(b){
  const s=SEEN[b.dataset.id];if(!s||b.dataset.w)return;const x=s.x,notes=[x.u,(x.d||'').slice(0,900),'من قراءاتي اليومية، '+long(s.ctx.date)].filter(Boolean).join('\n\n');
  if(OUT)return sendOut(b,{subject:x.t.slice(0,240),body:notes});
  if(!MCP||!TH){clip(x.t+'\n'+notes,'الإرسال غير متاح الآن، فنُسخت المادة');return}
  b.dataset.w=1;toast('يرسلها إلى Things…');
  try{await MCP.callTool('Gmail','send_message',{to:[TH],subject:x.t,body:notes},{cache:false});b.setAttribute('aria-pressed',true);toast('أُرسلت إلى Things')}
  catch(e){const c=e&&e.code;delete b.dataset.w;toast(c==='not_granted'||c==='consent_denied'?'لم يُسمح للصفحة باستعمال Gmail.':c==='needs_reauth'?'أعد ربط Gmail من إعدادات Claude.':'تعذّر الإرسال. أعد المحاولة.')}
}

/* التحديث */
async function fresh(say){
  try{const j=await get('data/index.json');
    if(j.updated!==IDX.updated||JSON.stringify(j.last)!==JSON.stringify(IDX.last)){IDX=j;for(const k in DAY)delete DAY[k];PQ=FW=mention=BD=null;route();toast('وصلت نشرات جديدة')}
    else if(say){toast('لا جديد بعد.');}
  }catch(e){if(say){toast('تعذّر التحديث. تأكد من الاتصال.');}}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&IDX&&tab()==='today')fresh()});

/* التنقل */
const H=()=>location.hash.slice(1);
const tab=()=>{const h=H();return /^(archive|reading|books|saved|evening|prompts|fawaid|ideas|research|money|papers|tools|diwan|taste)$/.test(h)?h:/^day-/.test(h)?'day':'today'};
function route(keep){
  const t=tab(),h=H(),ld=days().slice(-1)[0],hr=new Date().getHours();
  document.body.dataset.sky=hr>=5&&hr<16?'day':hr>=16&&hr<19?'eve':'night';
  let d='',id='';if(t==='day'){id=h.slice(4);d=id.slice(0,10)}
  const sv2=/^(saved|diwan)$/.test(t),mn=/^(ideas|money|taste|archive)$/.test(t);const td=/^(today|evening|prompts|fawaid|papers|research|tools)$/.test(t)||(t==='day'&&d===ld);
  for(const a of document.querySelectorAll('.bar a')){const on=a.dataset.t===t||(a.dataset.t==='today'&&td)||(a.dataset.t==='saved'&&sv2)||(a.dataset.t==='mine'&&(mn||t==='day'&&!td))||(a.dataset.t==='books'&&t==='reading');on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('seg').hidden=!td;for(const a of $('seg').children){const k=a.hash.slice(1);k===t||(k==='today'&&t==='day')||(k==='tools'&&/^(prompts|fawaid|evening)$/.test(t))||(k==='papers'&&t==='research')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  for(const [g,on] of [['seg2',sv2],['seg3',mn]]){$(g).hidden=!on;for(const a of $(g).children)a.hash.slice(1)===t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  if(t!=='today'&&t!=='day')$('pv').hidden=$('nx').hidden=true;
  hot();$('upt').textContent=ago().replace(/: \S+ /,': ');
  const pr=({archive,reading,books,saved,evening,prompts,fawaid,ideas,research,money,papers,tools,diwan,taste:mine}[t]||(()=>day(d,id.length>10?id:'')))();
  if(keep!==true)scrollTo(0,0);return pr;
}
tLink();$('tlx').onclick=()=>$('tl').close();$('tls').onclick=tSave;
addEventListener('hashchange',()=>{tLink();IDX&&(route(),direct())});
function direct(){const m=/^#read-(.+)$/.exec(location.hash);if(!m)return;let u='';try{u=decodeURIComponent(m[1])}catch(e){return}history.replaceState(null,'','#today');if(OUT&&rdOk(u))read(u)}
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s),now=()=>new Date().toISOString();let b;
  if(b=g('[data-go]')){if(b.dataset.go)location.hash=b.dataset.go;return}
  if(b=g('[data-j]')){const x=$('t-'+b.dataset.j);if(x)x.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  if(b=g('[data-row]')){const l=b.parentElement;l.className='op';l.innerHTML=ROW[b.dataset.row]();l.querySelector('h3 a')?.focus({preventScroll:true});return}
  if(b=g('[data-ge]')){const x=$(b.dataset.ge);if(x){x.open=true;x.scrollIntoView();x.firstElementChild.focus({preventScroll:true})}return}
  if(b=g('[data-bk]')){const x=document.querySelector(`[data-ge="${b.dataset.bk}"]`);if(x){x.scrollIntoView({block:'center'});x.focus({preventScroll:true})}return}
  if(b=g('[data-more]')){const c=b.previousElementSibling.classList.toggle('c');b.textContent=c?'اقرأ المزيد':'اختصر';b.setAttribute('aria-expanded',!c);return}
  if(b=g('[data-vote]')){const id=b.dataset.id,s=SEEN[id],v=+b.dataset.vote;if(s)write('votes',id,VOTE[id]?.v===v?null:{v,t:s.x.t,u:s.x.u||'',s:s.x.s||'',k:s.x.k||'',a:s.ctx.a,date:s.ctx.date,at:now()},VOTE).then(ok=>{TS=null;if(!ok)return;for(const a of document.querySelectorAll('.it'))if(a.dataset.i===id){a.querySelector('.dnr')?.remove();if(VOTE[id]?.v===-1)a.querySelector('.ac').insertAdjacentHTML('beforebegin',whyDn(id))}if(v<0&&VOTE[id])toast('لن يدخل ما يشبهها في المختارات')});return}
  if(b=g('[data-dnr]')){const id=b.dataset.id,o=VOTE[id];if(o)write('votes',id,{...o,r:o.r===b.dataset.dnr?'':b.dataset.dnr},VOTE).then(ok=>{TS=null;if(ok)for(const z of b.parentElement.querySelectorAll('[data-dnr]'))z.setAttribute('aria-pressed',VOTE[id].r===z.dataset.dnr)});return}
  if(b=g('[data-save]')){const id=b.dataset.id,s=SEEN[id];if(!s)return;const on=SAVED[id];const {_n,...x}=s.x;
    write('saved',id,on?null:{x,a:s.ctx.a,date:s.ctx.date,at:now()},SAVED).then(ok=>{if(ok){toast(on?'أُزيلت من محفوظاتك':'حُفظت');if(on&&tab()==='saved')slist()}});return}
  if(b=g('[data-th]'))return things(b);
  if(b=g('[data-act]'))return opts(b.dataset.id);
  if(e.target.closest('#actl')||e.target.id==='actx'||e.target.id==='act')$('act').close();
  if(b=g('[data-nt]')){toast('يحفظها في نوشن…');return toNotion(b)}
  if(b=g('[data-rdn]')){const id=b.dataset.rdn;if($('rd').open)$('rdx').click();return mark(id)}
  if(b=g('[data-read]')){const a=b.closest('.it');rdI=a?a.dataset.i:'';return read(b.dataset.read)}
  if(b=g('[data-ask]'))return ask(b.dataset.ask);
  if(b=g('[data-ak]')){askI=+b.dataset.ak;return askD()}
  if(b=g('[data-run]'))return run(b.dataset.run,b.dataset.with);
  if(b=g('[data-dw]'))return dwPick(b.dataset.id);
  if(b=g('[data-dwx]')){const id=b.dataset.dwx;if(b.dataset.y)write('verses',id,null,DIW).then(ok=>{if(ok){toast('حُذفت من ديوانك');diwan()}});else{b.dataset.y=1;b.textContent='تأكيد الحذف'}return}
  if(b=g('[data-dwc]')){const v=DIW[b.dataset.dwc];return clip(v.vs.map(l=>l.join(' ... ')).join('\n')+'\n\n'+[v.h,v.m].filter(Boolean).join('، '),'نُسخت الأبيات')}
  if(b=g('[data-unv]')){write('votes',b.dataset.unv,null,VOTE).then(ok=>{TS=null;if(ok)mine()});return}
  if(b=g('[data-unm]'))return pref('mute',muted().filter(m=>m!==b.dataset.unm));
  if(b=g('[data-cp]'))return clip(plain(SEEN[b.dataset.id].x),'نُسخت المادة');
  if(b=g('[data-sh]')){const x=SEEN[b.dataset.id].x,f=()=>clip(plain(x),'نُسخت المادة، فالصقها حيث تريد');if(navigator.share)navigator.share({title:x.t,text:x.t,url:x.u||undefined}).catch(e=>{if(e.name!=='AbortError')f()});else f();return}
  if(b=g('[data-copy]'))return clip(b.closest('.prw').querySelector('pre').textContent,'نُسخ البرومبت');
  if(b=g('[data-pre]')){const o=b.closest('.prw').querySelector('pre').classList.toggle('o');b.textContent=o?'اختصره':'اعرضه كاملًا';return}
  if(b=g('[data-re]')){$('up').classList.add('sp');fresh(true).finally(()=>setTimeout(()=>$('up').classList.remove('sp'),600));return}
  if(g('[data-exi]'))return clip(JSON.stringify({ideas:IDEAS}),'نُسخت أفكارك');
  if(g('[data-bkl]'))return tAsk();
  if(g('[data-bkn]')){bkS({due:1});toast('يزامن…');return bkSync().then(()=>toast(bkE||'تمت المزامنة'))}
  if(g('[data-bkc]'))return clip(location.origin+location.pathname+'#things='+encodeURIComponent(tUrl()),'نُسخ الرابط. افتحه في المتصفح الآخر، ولا تشاركه مع أحد.');
  if(g('[data-bkr]')){toast('يستعيد النسخ…');return bkLoad(1).then(({n})=>{bkSync();toast(n?'عاد من النسخ: '+n:'كلها موجودة هنا');slist()}).catch(()=>toast('تعذّرت الاستعادة. أعد المحاولة.'))}
  if(b=g('[data-exp]'))return clip(JSON.stringify({saved:SAVED,books:BOOKS,skip:SKIP,votes:VOTE,read:READ,ideas:IDEAS,verses:DIW,prefs:PREF}),'نُسخت محفوظاتك');
  if(b=g('[data-pk]')){pk=b.dataset.pk;pl=16;for(const x of document.querySelectorAll('[data-pk]'))x.setAttribute('aria-pressed',x===b);plist();return}
  if(g('[data-pl]')){pl+=30;plist();return}
  if(g('[data-fl]')){fl+=20;flist();return}
  if(g('[data-lim]')){lim+=30;results();return}
  if(b=g('button[data-ff]')){ff=b.dataset.ff;font();return}
  if(b=g('[data-book]')){const t=b.dataset.book,id=hash(norm(t)),on=BOOKS[id];if(!on)JUST[id]=1;write('books',id,on?null:{t,from:b.dataset.from,at:now()},BOOKS).then(ok=>ok&&toast(on?'أُزيل من كتب المعرض':'أُضيف إلى أول كتب المعرض'));return}
  if(b=g('[data-skip]')){const t=b.dataset.skip;write('skip',hash(norm(t)),{t,at:now()},SKIP).then(ok=>ok&&toast('لن يظهر في الترشيحات'));return}
  if(b=g('[data-uns]')){write('skip',b.dataset.uns,null,SKIP);return}
  if(b=g('[data-fnd]')){const id=b.dataset.fnd,k=BOOKS[id];if(!k)return;JUST[id]=1;const {no,...z}=k,go2=()=>{delete OPT[id];lookup(id,k.t).then(again);again()};no?write('books',id,z,BOOKS).then(go2):go2();return}
  if(b=g('[data-pick]')){const id=b.dataset.pick,o=OPT[id]&&OPT[id].o[+b.dataset.n];if(o&&BOOKS[id])write('books',id,{...BOOKS[id],i:o},BOOKS);return}
  if(b=g('[data-nob]')){const id=b.dataset.nob,{i,...z}=BOOKS[id];write('books',id,{...z,no:1},BOOKS);return}
  if(b=g('[data-edb]')){EDT=b.dataset.edb;books();return}
  if(g('[data-edx]')){EDT='';books();return}
  if(b=g('[data-itb]')){itb=b.dataset.itb;ideas();return}
  if(b=g('[data-iev]'))return rate(b.dataset.iev);
  if(b=g('[data-idl]')){const id=b.dataset.idl,x=IDEAS[id];if(b.dataset.y)write('ideas',id,null,IDEAS).then(ok=>ok&&toast('حُذفت الفكرة'));else{b.dataset.y=1;b.textContent='تأكيد الحذف'}return}
  if(b=g('[data-rk]')){rk=b.dataset.rk;research();return}
  if(b=g('[data-mm]')){mo=addM(mo,+b.dataset.mm);money();return}
  if(g('[data-mre]'))return loadM(mo,true);
  if(b=g('[data-delb]')){write('books',b.dataset.delb,null,BOOKS);return}
  if(b=g('[data-fa]')){fa=b.dataset.fa;lim=30;archive();return}
  if((b=g('[data-k]'))&&DB){LAST={k:b.dataset.k,at:now()};DB.collection('state').doc('last').set(LAST).catch(()=>{})}
});
document.addEventListener('change',async e=>{
  if(e.target.dataset&&e.target.dataset.sub)return pref('subs',[...document.querySelectorAll('[data-sub]:checked')].map(i=>i.dataset.sub));
  const iq=e.target.dataset&&e.target.dataset.ist;if(iq&&IDEAS[iq])return write('ideas',iq,{...IDEAS[iq],st:e.target.value},IDEAS);
  const id=e.target.dataset&&e.target.dataset.done;if(id&&BOOKS[id])return write('books',id,{...BOOKS[id],done:e.target.checked},BOOKS);
  if(e.target.id!=='imp'||!e.target.value)return;
  let j;try{j=JSON.parse(e.target.value)}catch(x){toast('النص غير مكتمل. انسخه مرة أخرى.');return}e.target.value='';let n=0;
  n=await mergeIn(j);
  toast(n?'أُضيف '+n:'كلها موجودة هنا');slist();
});
document.addEventListener('submit',e=>{e.preventDefault();const F=e.target,at=new Date().toISOString();
  if(document.activeElement)document.activeElement.blur();
  if(F.id==='addm'){const v=$('mt').value.trim();if(!v)return;if(![...tk(v)].length)return toast('اكتب كلمة أطول قليلًا');return pref('mute',[...new Set([...muted(),v.slice(0,60)])])}
  if(F.id==='addb'){const i=$('bt'),t=i.value.trim();if(!t)return;i.value='';const id=hash(norm(t));if(BOOKS[id])return toast('الكتاب في قائمتك');JUST[id]=1;write('books',id,{t,at},BOOKS).then(ok=>{if(!ok&&$('bt'))$('bt').value=t});return}
  if(F.dataset.edf){const id=F.dataset.edf,b=BOOKS[id],d=new FormData(F);EDT='';if(b)write('books',id,{...b,i:{...(b.i||{t:b.t}),a:String(d.get('a')).trim(),p:String(d.get('p')).trim()}},BOOKS);return}
  if(F.id==='addi'){const v=$('it').value.trim();if(!v)return;const [t,...d]=v.split('\n');idraft='';$('it').value='';write('ideas',hash(at+v),{t:t.slice(0,300),d:d.join('\n').trim(),at,st:'new'},IDEAS).then(ok=>{if(ok)toast('سُجلت الفكرة');else{idraft=v;ideas()}});return}
});
let qt;document.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='it')idraft=v;if(e.target.id==='q'){q=v;lim=30;clearTimeout(qt);qt=setTimeout(results,250)}if(e.target.id==='sq'){sq=v;slist()}if(e.target.id==='vq'){vq=v;dlist()}if(e.target.id==='pq'){pq=v;pl=16;clearTimeout(qt);qt=setTimeout(()=>plist(),200)}});
document.addEventListener('toggle',()=>requestAnimationFrame(fit),true);

/* الخط */
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const FS=[.88,1,1.12,1.25,1.4,1.6];let fi=Math.max(0,FS.indexOf(Number(ls('qiraat-fs')||1))),ff=ls('qiraat-ff')||'';if(!/^(shz|nsk)$/.test(ff))ff='';
const fs=()=>{document.documentElement.style.setProperty('--z',FS[fi]);$('fsDn').disabled=!fi;$('fsUp').disabled=fi===FS.length-1;ls('qiraat-fs',FS[fi]);requestAnimationFrame(fit)};
const font=()=>{document.documentElement.dataset.ff=ff;for(const b of document.querySelectorAll('button[data-ff]'))b.setAttribute('aria-pressed',b.dataset.ff===ff);ls('qiraat-ff',ff);requestAnimationFrame(fit)};
/* المظهر: تلقائي حسب الجهاز، أو اختيار ثابت */
const root=document.documentElement,sys=ls('qiraat-tm')?'':root.dataset.theme||'',mq=matchMedia('(prefers-color-scheme:dark)');
let tm=ls('qiraat-tm')||'';
const isDark=()=>(root.dataset.theme||(mq.matches?'dark':'light'))==='dark';
const theme=()=>{const h=tm||sys;if(h)root.dataset.theme=h;else delete root.dataset.theme;
  $('th').classList.toggle('dk',isDark());$('th').setAttribute('aria-label',isDark()?'الوضع الفاتح':'الوضع الداكن');for(const b of document.querySelectorAll('[data-tm]'))b.setAttribute('aria-pressed',b.dataset.tm===tm)};
const setT=v=>{tm=v;ls('qiraat-tm',v);theme()};
$('th').onclick=()=>setT(isDark()?'light':'dark');for(const b of document.querySelectorAll('[data-tm]'))b.onclick=()=>setT(b.dataset.tm);
mq.addEventListener('change',theme);theme();
$('fsUp').onclick=()=>{if(fi<FS.length-1){fi++;fs()}};$('fsDn').onclick=()=>{if(fi){fi--;fs()}};fs();font();
$('aa').onclick=()=>$('sheet').showModal();$('shut').onclick=()=>$('sheet').close();$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))$('sheet').close()});
const slow=setTimeout(()=>{if(!IDX&&$('load'))$('load').textContent='تأخر التحميل. تأكد من الاتصال ثم أعد فتح الموقع.'},10000);
Promise.all([get('data/flags.json').then(l=>{for(const f of l)FLAG[mk(f.u)]=f.t}),get('data/poems.json').then(o=>{for(const u in o)POEM[mk(u)]=o[u]})].map(p=>p.catch(()=>{}))).then(()=>get('data/index.json')).then(j=>{clearTimeout(slow);IDX=j;route();direct();initDb().then(()=>bkSync())}).catch(()=>{clearTimeout(slow);if($('load'))$('load').textContent='تعذّر فتح النشرات. أعد فتح الموقع بعد لحظات.'});
}
