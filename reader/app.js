/* قراءاتي اليومية */
{
const $=i=>document.getElementById(i),app=$('app');
const OUT=!(self.claude&&claude.use);            // خارج Claude (GitHub Pages)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u||'')?u:'';
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const AG={'claude-am':['موجز Claude الصباحي','Claude صباحًا'],muse:['موجز Muse','Muse'],instinct:['موجز Instinct','Instinct'],'claude-pm':['نشرة Claude المسائية','Claude مساءً'],grok:['نشرة تويتر من Grok','Grok'],hermes:['نشرة Hermes التجريبية','Hermes'],early:['الموجز الصباحي الأول','الموجز الأول'],podcast:['حلقات البودكاست','بودكاست'],evening:['قراءات المساء','قراءات المساء'],fawaid:['الفوائد','الفوائد'],prompts:['البرومبتات','البرومبتات'],digest:['الموجز','الموجز']};
const EDN={noon:'طبعة الظهيرة',trial:'طبعة تجريبية موسعة',reads:'قراءات المساء',first:'النسخة الأولى'};
const TP={ai:'الذكاء الاصطناعي',dev:'البرمجة والأدوات',sci:'الرياضيات والعلوم',soc:'المجتمع والاقتصاد',cul:'الثقافة والكتب',her:'التراث والدين',poe:'شعر',spo:'كرة القدم',lib:'من محفوظاتك في X',pod:'البودكاست',nxt:'مواعيد ومتابعة'};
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
const mk=u=>{const k=key(u);if(!k)return '';const p=new URL(u).searchParams.get('page');return p?k+'#'+p:k};
const hash=s=>{let a=5381,b=52711;for(const c of s){const n=c.codePointAt(0);a=(a*33^n)>>>0;b=(b*31+n)>>>0}return a.toString(36)+b.toString(36)};
const dr=t=>{t=String(t||'');return (t.match(/[\u0600-\u06FF]/g)||[]).length*2>=(t.match(/[A-Za-z]/g)||[]).length?'rtl':'ltr'};
const iid=x=>hash(x.u?key(x.u)+'|'+x.t:x.t);
const base=i=>i.slice(11).replace(/-(first|noon|trial|reads)$/,'');
let IDX=null,DB=null,dbOn=false,MCP=null,TH='';
const DAY={},SAVED={},BOOKS={},VOTE={},SEEN={},FLAG={},POEM={};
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
const AB={muse:'M',instinct:'I',hermes:'H',early:'1',podcast:'♪',fawaid:'ف',evening:'م',prompts:'&gt;_'};
const ag=a=>`<i class="ag" style="--b:var(--${a})">${/^claude/.test(a)&&LG.claude?sv(LG.claude[0]):a==='grok'&&LG.x?sv(LG.x[0]):`<b>${AB[a]||'؟'}</b>`}</i>`;
const IC={up:'M7 11v9H3.500v-9zM7 11l4-8c1.600 0 2.600 1.100 2.400 2.700L13 9h5.500c1.300 0 2.200 1.200 1.900 2.400l-1.700 7c-.2.900-1 1.600-2 1.600H7',dn:'M17 13V4h3.500v9zM17 13l-4 8c-1.600 0-2.600-1.100-2.400-2.700L11 15H5.500c-1.300 0-2.200-1.200-1.900-2.400l1.700-7C5.500 4.700 6.300 4 7.300 4H17',sv:'M6 3h12v18l-6-4.500L6 21z',cp:'M9 9h11v11H9zM5 15H4V4h11v1',sh:'M12 15V3M8 6.500L12 3l4 3.500M5 12v8h14v-8',th:'M4 4h16v16H4zM8 12.300l2.800 2.800L16 9.500',
ai:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',dev:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',sci:'M9 3h6M10 3v6L4.500 19c-.6 1 .2 2 1.300 2h12.400c1.100 0 1.900-1 1.300-2L14 9V3M7.500 15h9',soc:'M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M3 10l9-6 9 6z',cul:'M12 6C9.500 4.300 6 4 3 4.500v14c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500v-14c-3-.5-6.500-.2-9 1.500zM12 6v14',her:'M4 21V11a8 8 0 0116 0v10zM9 21v-6a3 3 0 016 0v6M12 3V1',poe:'M20 3C11 4 6 9 5 19M5 19l-1 2M20 3c0 8-5 12-13 12M9 11h6',spo:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3M16 11l4.700-1.500M14.500 15.500l3 4M9.500 15.500l-3 4M8 11L3.300 9.500',lib:'M6 3h12v18l-6-4.500L6 21z',pod:'M12 3a3.500 3.500 0 013.500 3.500v5a3.500 3.500 0 01-7 0v-5A3.500 3.500 0 0112 3zM5 11.500a7 7 0 0014 0M12 18.500V22',nxt:'M4 5h16v16H4zM4 10h16M8 2.500V7M16 2.500V7',top:'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* مادة واحدة */
const bt=(a,id,k,n,on,x='')=>`<button type="button" ${a} data-id="${id}"${on===undefined?'':` aria-pressed="${!!on}"`} aria-label="${n}" title="${n}">${ic(k)}${x}</button>`;
const acts=id=>`<div class="ac">${bt('data-vote="1"',id,'up','أعجبني',VOTE[id]?.v===1)}${bt('data-vote="-1"',id,'dn','لم يعجبني',VOTE[id]?.v===-1)}${bt('data-save',id,'sv','احفظ',SAVED[id])}${bt('data-th',id,'th','أرسل إلى Things',undefined,'<span>Things</span>')}${bt('data-cp',id,'cp','انسخ')}${bt('data-sh',id,'sh','شارك')}</div>`;
const pre=p=>`<div class="prw"><pre>${esc(p)}</pre><button type="button" class="cp" data-copy>انسخ البرومبت</button><button type="button" class="mo" data-pre>اعرضه كاملًا</button></div>`;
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
  delete y.m;return y;
}
function item(x0,ctx,also,cls=''){
  const x=norma(x0),id=iid(x0),u=safe(x.u),w=u?src(u):null,lg=(x.d||'').length>260;SEEN[id]={x:x0,ctx};
  const A=(also||(ctx.id?[ctx.id]:[])).filter((a,i,l)=>l.findIndex(b=>base(b)===base(a))===i);
  let h=`<article class="it ${cls}"><div class="sr">${w?`<a href="${esc(u)}" target="_blank" rel="noopener">${w[1]}<span dir="auto">${esc(w[0])}</span></a>`:'<span></span>'}<span class="by">${A.map(a=>{const n=esc((AG[base(a)]||[a])[0]);return `<a href="#day-${esc(a)}" title="${n}" aria-label="${n}">${ag(base(a))}</a>`}).join('')||(ctx.show&&!/prompts|digest/.test(ctx.a)?ag(ctx.a):'')}</span></div>`;
  h+=`<h3 dir="${dr(x.t)}">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.h||x.t)}</a>`:esc(x.h||x.t)}</h3>`;
  const m=[ctx.show?long(ctx.date):'',x.v?'عبر '+x.v:'',x.m].filter(Boolean).map(t=>`<bdi>${esc(t)}</bdi>`);
  if(m.length)h+=`<p class="mt">${m.join(' · ')}</p>`;
  if(x.vs)h+=`<div class="po">${x.vs.map(v=>`<div>${v.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`).join('')}</div>`;
  if(x.vl)h+=`<div class="po">${x.vl.map(v=>`<div><span>${esc(v)}</span></div>`).join('')}</div>`;
  if(x.d&&x.po)h+=`<div class="n"><b>الشرح</b>${esc(x.d)}</div>`;
  else if(x.d)h+=`<div class="d${lg?' c':''}" dir="${dr(x.d)}">${esc(x.d)}</div>${lg?'<button type="button" class="mo" data-more>اقرأ المزيد</button>':''}`;
  if(x.g)h+=`<div class="n"><b>معاني الكلمات</b>${esc(x.g)}</div>`;
  if(x.pr)h+=pre(x.pr);
  if(x.q)h+=`<div class="q">${esc(x.q)}</div>`;
  if(x.tb&&Array.isArray(x.tb.rows))h+=`<div class="tw"><table><thead><tr>${(x.tb.head||[]).map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${x.tb.rows.map(r=>`<tr>${[].concat(r).map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const f=u&&FLAG[mk(u)];if(f)h+=`<p class="fl"><b>تنبيه:</b> ${esc(f)}</p>`;
  const ex=(x.bg?`<p>${esc(x.bg)}</p>`:'')+(x.c?`<p>${esc(x.c)}</p>`:'')+(x.x?`${x.c?'<b>الرأي المقابل</b>':''}<p>${esc(x.x)}</p>`:'')+(x.l?`<div class="ln">${x.l.filter(l=>safe(l[1])).map(l=>`<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</div>`:'');
  if(ex)h+=`<details class="ex"><summary>${x.bg?'عن الشاعر والأبيات':x.c?'تعليق المحرر':x.x?'الرأي المقابل':'روابط أخرى'}</summary>${ex}</details>`;
  if(x.b)h+=`<div class="bk"><div><span>كتاب ورد هنا</span><strong>${esc(x.b)}</strong></div>${bookBtn(x.b,ctx)}</div>`;
  return h+acts(id)+'</article>';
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
    if(g){g.in.add(s.id);if(len(x)>len(g.x)*1.2){g.x=x;g.s=s}}else{g={x,s,w,k:x.k||'cul',in:new Set([s.id])};o.push(g)}
    if(k&&!by[k])by[k]=g}
  return o}
const sec=(k,t,n)=>`<h2 class="tp" id="t-${k}"><i>${ic(k)}</i>${esc(t)}${n?`<small>${n}</small>`:''}</h2>`;
const fail='<div class="w msg">تعذّر فتح هذه الصفحة. أعد المحاولة بعد لحظات.</div>';
const WAIT=['claude-am','muse','instinct','claude-pm','grok','evening','fawaid','prompts'];
const ago=()=>'آخر تحديث: '+long(IDX.updated.slice(0,10))+'، '+clock(IDX.updated);
const status=()=>{const l=IDX.last||{},T=iso(new Date());return `<section class="stt w" id="stt"><h2>حالة النشرات</h2><p>${esc(ago())}</p><div>${WAIT.map(a=>{const t=l[a],k=t&&t.slice(0,10)===T,s=IDX.issues.filter(i=>i.a===a).slice(-1)[0];return `<a href="${s?'#day-'+s.id:'#prompts'}"${k?' class="on"':''}>${ag(a)}<span>${esc(AG[a][0])}</span><small>${!t?'لم تصل بعد':(k?'اليوم':long(t.slice(0,10)))+' '+clock(t)}</small></a>`}).join('')}</div><button type="button" class="rest" data-re>حدّث الآن</button></section>`};
function arrows(d){const all=days(),k=all.indexOf(d);for(const [b,z] of [['pv',all[k-1]],['nx',all[k+1]]]){$(b).hidden=k<0;$(b).disabled=!z;$(b).dataset.go=z?'#day-'+z:''}}
let tok=0,more={};
async function day(d,only){
  const t=++tok,all=days();if(!all.includes(d))d=all[all.length-1];
  $('h').textContent=long(d);arrows(d);more={};
  try{return only&&IDX.issues.some(s=>s.id===only)?await one(d,only,t):await auto(d,t)}catch(e){if(t===tok)app.innerHTML=fail}
}
const groups=(L,f)=>{let h='',c=null;for(const x of L){if(x.s!==c){if(c!==null)h+='</div>';c=x.s;h+=`<h3 class="sb">${esc(c)}</h3><div class="g">`}h+=f(x)}return h+(c!==null?'</div>':'')};
async function one(d,id,t){
  const s=IDX.issues.find(x=>x.id===id),i=await issue(s);if(t!==tok)return;const it=i.intro||[];
  app.innerHTML=`<div class="band" style="--f:var(--${s.a})"><div class="w"><h2>${ag(s.a)}${esc((AG[s.a]||[s.a])[0])}${s.e&&EDN[s.e]?': '+EDN[s.e]:''}</h2><small>${s.at.startsWith(s.date)?clock(s.at)+' · ':''}${cnt(s.n)}</small>${it.length>1?`<ul>${it.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:it.length?`<p>${esc(it[0])}</p>`:''}</div></div><div class="w">${groups(i.items,x=>item(x,{a:s.a,date:s.date}))}<a class="go" href="#day-${d}"><b>كل مواد هذا اليوم حسب الموضوع</b></a></div>`;
}
async function auto(d,t){
  const all=days(),k=all.indexOf(d);let ss=ofDay(d),old=[];
  if(k===all.length-1&&k)old=ofDay(all[k-1]).filter(s=>PM(s.a)&&s.a!=='podcast'&&!ss.some(z=>z.a===s.a));
  const LL=await Promise.all(ss.concat(old).map(async s=>({s,i:await issue(s)})));if(t!==tok)return;
  const M=merge(LL.filter(z=>z.s.e!=='first'&&!/evening|fawaid/.test(z.s.a))),nb=z=>new Set([...z.in].map(base)).size;
  const top=M.filter(z=>nb(z)>1&&!/nxt|spo|pod/.test(z.k)).sort((a,b)=>nb(b)-nb(a)||len(b.x)-len(a.x)).slice(0,3);
  for(const z of M)if(top.length<3&&!top.includes(z)&&/أهم 3|الصفحة الأولى/.test(z.x.s)&&z.k!=='spo'&&!top.some(y=>y.s.a===z.s.a))top.push(z);
  const G=Object.keys(TP).map(k=>[k,M.filter(z=>!top.includes(z)&&z.k===k&&(k!=='nxt'||ss.includes(z.s))).sort((a,b)=>nb(b)-nb(a))]).filter(g=>g[1].length);
  const f=(z,c)=>item(z.x,{a:z.s.a,date:z.s.date},[...z.in],c),cut=innerWidth<760?4:6;
  app.innerHTML=`<div class="chips"><nav aria-label="موضوعات اليوم">${(top.length?[['top','الأبرز']]:[]).concat(G.map(g=>[g[0],TP[g[0]]])).map(([k,n])=>`<button type="button" data-j="${k}">${ic(k)}${esc(n)}</button>`).join('')}</nav></div><div class="w">${top.length?sec('top','الأبرز')+`<div class="g tops">${top.map((z,i)=>f(z,i?'':'big')).join('')}</div>`:''}
  ${G.map(([k,g])=>{more[k]=()=>g.slice(cut).map(z=>f(z)).join('');return sec(k,TP[k],g.length)+`<div class="g">${g.slice(0,cut).map(z=>f(z)).join('')}${g.length>cut?`<button type="button" class="rest" data-rest="${k}">اعرض الباقي (${g.length-cut})</button>`:''}</div>`}).join('')}</div>`+status();
}

/* قراءات المساء */
async function evening(){
  const t=++tok;$('h').textContent='قراءات المساء';app.innerHTML='<div class="w msg">يفتح القراءات…</div>';
  try{
    const ss=IDX.issues.filter(s=>s.a==='evening'||s.e==='reads').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
    const E=await Promise.all(ss.map(async s=>({s,i:await issue(s)})));if(t!==tok)return;
    app.innerHTML=`<div class="w">${E.map(({s,i})=>`<h2 class="tp">${esc(long(s.date))}</h2>${groups(i.items,x=>item(x,{a:s.a,date:s.date}))}`).join('')}<a class="go" href="https://falmalki.github.io/daily-brief/Evening_Readings/" target="_blank" rel="noopener"><b>الصفحة الأصلية على GitHub</b></a></div>`;
  }catch(e){if(t===tok)app.innerHTML=fail}
}

/* البرومبتات */
const PK={'':'الكل',teach:'تدريس',res:'بحث ونشر',code:'برمجة وحساب',write:'كتابة',think:'تفكير وتعلّم',agent:'وكلاء وأتمتة',life:'حياة يومية'};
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
  const F=P.filter(x=>(!pk||x.k===pk)&&w.every(z=>(x._n=x._n||norm([x.t,x.d,x.p,x.c].join(' '))).includes(z)));
  let h='',c='';for(const x of F.slice(0,pl)){if(x.date!==c){if(c)h+='</div>';c=x.date;h+=`<h2 class="tp">${esc(long(c))}</h2><div class="g">`}h+=item(pi(x),{a:'prompts',date:x.date})}
  r.innerHTML=F.length?h+'</div>'+(F.length>pl?`<button type="button" class="rest" data-pl>اعرض المزيد (${F.length-pl})</button>`:''):'<p class="msg">لا نتيجة. جرّب كلمة أخرى أو اختر «الكل».</p>';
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
function flist(){const r=$('fw');if(!r)return;let h='',c='';for(const {x,s} of FW.slice(0,fl)){if(s.date!==c){if(c)h+='</div>';c=s.date;h+=`<h2 class="tp">${esc(long(c))}</h2><div class="g">`}h+=item(x,{a:s.a,date:s.date,id:s.id})}r.innerHTML=h+'</div>'+(FW.length>fl?`<button type="button" class="rest" data-fl>اعرض المزيد (${FW.length-fl})</button>`:'')}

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
  tok++;$('h').textContent='أقرأ الآن';const l=LAST&&KS.find(k=>k[1]===LAST.k);
  app.innerHTML=`<div class="w">${l?`<a class="go" data-k="${l[1]}" href="${U+l[1]}" target="_blank" rel="noopener"><b>أكمل: ${l[0]}</b><span>آخر كشكول فتحته من هنا</span></a>`:''}${[0,6].map(o=>`<div class="shelf">${KS.slice(o,o+6).map(k=>`<a data-k="${k[1]}" style="--f:var(--${k[2]});height:${k[3]}px" href="${U+k[1]}" target="_blank" rel="noopener">${k[0]}</a>`).join('')}</div>`).join('')}<h2 class="tp">الأبحاث</h2>${go(U+'8LNgm3CPDGPda6iZajnFTh','قارئ أبحاث الاحتراق','الأبحاث الجديدة وتظليلاتك وملاحظاتك')}</div>`;
}

/* كتبي */
let mention=null;
async function books(){
  const t=++tok;$('h').textContent='كتبي';
  const B=Object.entries(BOOKS).sort((a,b)=>String(b[1].at).localeCompare(a[1].at));
  app.innerHTML=`<div class="w"><form id="addb"><label class="lb" for="bt">أضف كتابًا تبحث عنه في المعرض</label><div class="add"><input class="srch" id="bt" autocomplete="off" placeholder="عنوان الكتاب"><button>أضف</button></div></form>${B.length?B.map(([id,b])=>`<div class="row${b.done?' done':''}"><input type="checkbox" id="c${esc(id)}" data-done="${esc(id)}" ${b.done?'checked':''}><div><label for="c${esc(id)}"><b>${esc(b.t)}</b></label>${b.from?`<div class="mt">${esc(b.from)}</div>`:''}</div><button type="button" class="x" data-delb="${esc(id)}">إزالة</button></div>`).join('')+'<p class="mt">ضع علامة على الكتاب إذا اشتريته.</p>':'<p class="msg" style="padding:18px 0">القائمة فارغة. اختر مما ورد في نشراتك بالأسفل، أو اكتب عنوانًا.</p>'}
  <h2 class="tp">صفحاتك الأخرى</h2>${go(U+'4NENYiY7bCDGtUTYcsz7np','مكتبتي','ما تملكه، وإضافة الكتب بالصورة')}${go(U+'EFj1tqsEPdWdYEGQfmCPaC','قائمة معرض القاهرة','الأسعار والقاعات')}${go(U+'SLGRBpAL5hhaZiRU45WFUJ','برنامج القاهرة','من 20 إلى 29 يناير')}
  <h2 class="tp">كتب وردت في نشراتك</h2><div id="ment"><p class="msg">يجمعها من كل الأعداد…</p></div></div>`;
  if(!mention){const m={};for(const x of months()){let o;try{o=await month(x)}catch(e){continue}for(const s of IDX.issues.filter(i=>i.date.startsWith(x)).reverse())for(const z of o[s.id].items)if(z.b){const k=norm(z.b);if(!m[k])m[k]={b:z.b,s,z}}}mention=Object.values(m).sort((a,b)=>b.s.date.localeCompare(a.s.date))}
  if(t!==tok||!$('ment'))return;
  $('ment').innerHTML=`<p class="mt">${mention.length} عنوانًا، استُخرجت آليًا وقد يقع فيها خطأ.</p>`+mention.map(({b,s,z})=>`<div class="row"><div><b>${esc(b)}</b><div class="mt">${safe(z.u)?`<a href="${esc(z.u)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(z.t)}</a> · `:''}${esc(AG[s.a][1])}، ${esc(long(s.date))}</div></div>${bookBtn(b,{a:s.a,date:s.date})}</div>`).join('');
}

/* محفوظاتي */
let sq='';
function saved(){
  tok++;$('h').textContent='محفوظاتي';
  app.innerHTML=`<div class="w"><label class="lb" for="sq">ابحث في محفوظاتك</label><input class="srch" id="sq" type="search" placeholder="كلمة تتذكرها" value="${esc(sq)}"><div id="sl"></div><h2 class="tp">انقل محفوظاتك إلى نسخة أخرى</h2><p class="mt">انسخها من هنا، ثم افتح النسخة الأخرى والصقها في هذا المكان نفسه.</p><div class="add"><button type="button" data-exp>انسخ</button><input class="srch" id="imp" aria-label="الصق المحفوظات" placeholder="الصقها هنا" autocomplete="off"></div></div>`;slist();
}
function slist(){
  const r=$('sl');if(!r)return;const k=norm(sq.trim());
  const S=Object.values(SAVED).filter(s=>!k||norm(JSON.stringify(s.x)).includes(k)).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
  r.innerHTML=S.length?`<div class="g" style="margin-top:18px">${S.map(s=>item(s.x,{a:s.a,date:s.date,show:1})).join('')}</div>`:`<p class="msg">${k?'لا نتيجة. جرّب كلمة أخرى.':!dbOn?'جارٍ فتح محفوظاتك…':'لا محفوظات بعد. اضغط علامة الحفظ تحت أي مادة.'}</p>`;
}

/* الحفظ: قاعدة الصفحة داخل Claude، وذاكرة المتصفح خارجه */
function LS(){
  const K=c=>'qiraat-'+c,rd=c=>{try{return JSON.parse(localStorage.getItem(K(c))||'{}')}catch(e){return {}}},W={};
  const snap=c=>({docs:Object.entries(rd(c)).map(([id,v])=>({id,data:()=>v}))}),wr=(c,o)=>{localStorage.setItem(K(c),JSON.stringify(o));(W[c]||[]).forEach(f=>f(snap(c)))};
  return {collection:c=>({onSnapshot:f=>{(W[c]=W[c]||[]).push(f);f(snap(c))},doc:id=>({get:async()=>({exists:id in rd(c),data:()=>rd(c)[id]}),set:async v=>{const o=rd(c);o[id]=v;wr(c,o)},delete:async()=>{const o=rd(c);delete o[id];wr(c,o)}})})};
}
const busy={};
async function write(col,id,val,obj){
  if(!DB){toast('الحفظ غير متاح الآن. أعد فتح الموقع ثم حاول.');return false}
  if(busy[col+id])return false;busy[col+id]=1;const old=obj[id];
  if(val)obj[id]=val;else delete obj[id];marks();
  try{const r=DB.collection(col).doc(id);if(val)await r.set(val);else await r.delete();return true}
  catch(e){if(old)obj[id]=old;else delete obj[id];marks();toast('تعذّر الحفظ. أعد المحاولة.');return false}
  finally{busy[col+id]=0}
}
function marks(){
  for(const b of document.querySelectorAll('[data-save]'))b.setAttribute('aria-pressed',!!SAVED[b.dataset.id]);
  for(const b of document.querySelectorAll('[data-vote]'))b.setAttribute('aria-pressed',VOTE[b.dataset.id]?.v===+b.dataset.vote);
  for(const b of document.querySelectorAll('[data-book]')){const on=!!BOOKS[hash(norm(b.dataset.book))];b.setAttribute('aria-pressed',on);b.textContent=on?'في كتب المعرض':'أضفه لكتب المعرض'}
}
async function initDb(){
  if(OUT)DB=LS();else{claude.use('mcp').then(m=>MCP=m).catch(()=>{});try{DB=await claude.use('db')}catch(e){DB=null}}
  if(!DB){dbOn=true;slist();return}
  const sub=(c,o,f)=>DB.collection(c).onSnapshot(s=>{for(const k in o)delete o[k];for(const d of s.docs)o[d.id]=Object.assign({},d.data());f()},()=>{dbOn=true;toast('تعذّر فتح محفوظاتك الآن. أعد فتح الموقع بعد لحظات.');if(tab()==='saved')slist()});
  sub('saved',SAVED,()=>{dbOn=true;marks();if(tab()==='saved'&&document.activeElement!==$('sq'))slist()});
  sub('votes',VOTE,marks);
  sub('books',BOOKS,()=>{marks();if(tab()==='books'&&document.activeElement!==$('bt'))books()});
  try{const d=await DB.collection('settings').doc('things').get();if(d.exists)TH=String(d.data().email||'')}catch(e){}
  try{const d=await DB.collection('state').doc('last').get();if(d.exists){LAST=d.data();if(tab()==='reading')reading()}}catch(e){}
}
const plain=x1=>{const x=norma(x1);return [x.t,(x.vs||[]).map(v=>v.join(' ... ')).join('\n')||(x.vl||[]).join('\n'),x.d,x.g,x.pr,x.u].filter(Boolean).join('\n\n')};
async function clip(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();toast(ok?m:'تعذّر النسخ من هنا.')}}
async function things(b){
  const s=SEEN[b.dataset.id];if(!s||b.dataset.w)return;const x=s.x,notes=[x.u,(x.d||'').slice(0,900),'من قراءاتي اليومية، '+long(s.ctx.date)].filter(Boolean).join('\n\n');
  if(OUT){location.href='things:///add?title='+encodeURIComponent(x.t.slice(0,200))+'&notes='+encodeURIComponent(notes);return}
  if(!MCP||!TH){clip(x.t+'\n'+notes,'الإرسال غير متاح الآن، فنُسخت المادة');return}
  b.dataset.w=1;toast('يرسلها إلى Things…');
  try{await MCP.callTool('Gmail','send_message',{to:[TH],subject:x.t,body:notes},{cache:false});b.setAttribute('aria-pressed',true);toast('أُرسلت إلى Things')}
  catch(e){const c=e&&e.code;delete b.dataset.w;toast(c==='not_granted'||c==='consent_denied'?'لم يُسمح للصفحة باستعمال Gmail.':c==='needs_reauth'?'أعد ربط Gmail من إعدادات Claude.':'تعذّر الإرسال. أعد المحاولة.')}
}

/* التحديث */
async function fresh(say){
  try{const j=await get('data/index.json');
    if(j.updated!==IDX.updated||JSON.stringify(j.last)!==JSON.stringify(IDX.last)){IDX=j;for(const k in DAY)delete DAY[k];PQ=FW=mention=null;route();toast('وصلت نشرات جديدة')}
    else if(say){toast('لا جديد بعد.');}
  }catch(e){if(say){toast('تعذّر التحديث. تأكد من الاتصال.');}}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&IDX&&tab()==='today')fresh()});

/* التنقل */
const H=()=>location.hash.slice(1);
const tab=()=>{const h=H();return /^(archive|reading|books|saved|evening|prompts|fawaid)$/.test(h)?h:/^day-/.test(h)?'day':'today'};
function route(){
  const t=tab(),h=H(),ld=days().slice(-1)[0],hr=new Date().getHours();
  document.body.dataset.sky=hr>=5&&hr<16?'day':hr>=16&&hr<19?'eve':'night';
  let d='',id='';if(t==='day'){id=h.slice(4);d=id.slice(0,10)}
  const td=/^(today|evening|prompts|fawaid)$/.test(t)||(t==='day'&&d===ld);
  for(const a of document.querySelectorAll('.bar a')){const on=a.dataset.t===t||(a.dataset.t==='today'&&td)||(a.dataset.t==='archive'&&t==='day'&&!td);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('seg').hidden=!td;for(const a of $('seg').children){const k=a.hash.slice(1);k===t||(k==='today'&&t==='day')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  if(t!=='today'&&t!=='day')$('pv').hidden=$('nx').hidden=true;
  $('upt').textContent=ago();
  ({archive,reading,books,saved,evening,prompts,fawaid}[t]||(()=>day(d||ld,id.length>10?id:'')))();
  scrollTo(0,0);
}
addEventListener('hashchange',()=>IDX&&route());
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s),now=()=>new Date().toISOString();let b;
  if(b=g('[data-go]')){if(b.dataset.go)location.hash=b.dataset.go;return}
  if(b=g('[data-j]')){const x=$('t-'+b.dataset.j);if(x)x.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  if(b=g('[data-rest]')){b.outerHTML=more[b.dataset.rest]();return}
  if(b=g('[data-more]')){const c=b.previousElementSibling.classList.toggle('c');b.textContent=c?'اقرأ المزيد':'اختصر';return}
  if(b=g('[data-vote]')){const id=b.dataset.id,s=SEEN[id],v=+b.dataset.vote;if(s)write('votes',id,VOTE[id]?.v===v?null:{v,t:s.x.t,u:s.x.u||'',s:s.x.s||'',a:s.ctx.a,date:s.ctx.date,at:now()},VOTE);return}
  if(b=g('[data-save]')){const id=b.dataset.id,s=SEEN[id];if(!s)return;const on=SAVED[id];const {_n,...x}=s.x;
    write('saved',id,on?null:{x,a:s.ctx.a,date:s.ctx.date,at:now()},SAVED).then(ok=>{if(ok){toast(on?'أُزيلت من محفوظاتك':'حُفظت');if(on&&tab()==='saved')slist()}});return}
  if(b=g('[data-th]'))return things(b);
  if(b=g('[data-cp]'))return clip(plain(SEEN[b.dataset.id].x),'نُسخت المادة');
  if(b=g('[data-sh]')){const x=SEEN[b.dataset.id].x,f=()=>clip(plain(x),'نُسخت المادة، فالصقها حيث تريد');if(navigator.share)navigator.share({title:x.t,text:x.t,url:x.u||undefined}).catch(e=>{if(e.name!=='AbortError')f()});else f();return}
  if(b=g('[data-copy]'))return clip(b.closest('.prw').querySelector('pre').textContent,'نُسخ البرومبت');
  if(b=g('[data-pre]')){const o=b.closest('.prw').querySelector('pre').classList.toggle('o');b.textContent=o?'اختصره':'اعرضه كاملًا';return}
  if(b=g('[data-re]')){$('up').classList.add('sp');fresh(true).finally(()=>setTimeout(()=>$('up').classList.remove('sp'),600));return}
  if(b=g('[data-exp]'))return clip(JSON.stringify({saved:SAVED,books:BOOKS,votes:VOTE}),'نُسخت محفوظاتك');
  if(b=g('[data-pk]')){pk=b.dataset.pk;pl=16;for(const x of document.querySelectorAll('[data-pk]'))x.setAttribute('aria-pressed',x===b);plist();return}
  if(g('[data-pl]')){pl+=30;plist();return}
  if(g('[data-fl]')){fl+=20;flist();return}
  if(g('[data-lim]')){lim+=30;results();return}
  if(b=g('button[data-ff]')){ff=b.dataset.ff;font();return}
  if(b=g('[data-book]')){const t=b.dataset.book,id=hash(norm(t)),on=BOOKS[id];write('books',id,on?null:{t,from:b.dataset.from,at:now()},BOOKS).then(ok=>ok&&toast(on?'أُزيل من كتب المعرض':'أُضيف إلى كتب المعرض'));return}
  if(b=g('[data-delb]')){write('books',b.dataset.delb,null,BOOKS);return}
  if(b=g('[data-fa]')){fa=b.dataset.fa;lim=30;archive();return}
  if((b=g('[data-k]'))&&DB){LAST={k:b.dataset.k,at:now()};DB.collection('state').doc('last').set(LAST).catch(()=>{})}
});
document.addEventListener('change',async e=>{
  const id=e.target.dataset&&e.target.dataset.done;if(id&&BOOKS[id])return write('books',id,{...BOOKS[id],done:e.target.checked},BOOKS);
  if(e.target.id!=='imp'||!e.target.value)return;
  let j;try{j=JSON.parse(e.target.value)}catch(x){toast('النص غير مكتمل. انسخه مرة أخرى.');return}e.target.value='';let n=0;
  for(const [c,o] of [['saved',SAVED],['books',BOOKS],['votes',VOTE]])for(const id in j[c]||{})if(!o[id]&&/^[\w-]{1,80}$/.test(id)&&j[c][id]&&await write(c,id,j[c][id],o))n++;
  toast(n?'أُضيف '+n:'كلها موجودة هنا');slist();
});
document.addEventListener('submit',e=>{e.preventDefault();const i=$('bt'),t=i.value.trim();if(!t)return;i.value='';i.blur();write('books',hash(norm(t)),{t,at:new Date().toISOString()},BOOKS).then(ok=>{if(!ok&&$('bt'))$('bt').value=t})});
let qt;document.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='q'){q=v;lim=30;clearTimeout(qt);qt=setTimeout(results,250)}if(e.target.id==='sq'){sq=v;slist()}if(e.target.id==='pq'){pq=v;pl=16;clearTimeout(qt);qt=setTimeout(()=>plist(),200)}});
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
Promise.all([get('data/flags.json').then(l=>{for(const f of l)FLAG[mk(f.u)]=f.t}),get('data/poems.json').then(o=>{for(const u in o)POEM[mk(u)]=o[u]})].map(p=>p.catch(()=>{}))).then(()=>get('data/index.json')).then(j=>{clearTimeout(slow);IDX=j;route();initDb()}).catch(()=>{clearTimeout(slow);if($('load'))$('load').textContent='تعذّر فتح النشرات. أعد فتح الموقع بعد لحظات.'});
}
