/* قراءاتي اليومية */
{
const $=i=>document.getElementById(i),app=$('app');
const OUT=!(self.claude&&claude.use);            // خارج Claude (GitHub Pages)
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u||'')?u:'';
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
const AG={'claude-am':['موجز Claude الصباحي','Claude صباحًا'],muse:['موجز Muse','Muse'],instinct:['موجز Instinct','Instinct'],'claude-pm':['نشرة Claude المسائية','Claude مساءً'],grok:['نشرة تويتر من Grok','Grok'],hermes:['نشرة Hermes التجريبية','Hermes'],early:['الموجز الصباحي الأول','الموجز الأول'],podcast:['حلقات البودكاست','بودكاست'],evening:['قراءات المساء','قراءات المساء'],fawaid:['الفوائد','الفوائد'],prompts:['البرومبتات','البرومبتات'],digest:['الموجز','الموجز']};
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
const mk=u=>{const k=key(u);if(!k)return '';const p=new URL(u).searchParams.get('page');return p?k+'#'+p:k};
const hash=s=>{let a=5381,b=52711;for(const c of s){const n=c.codePointAt(0);a=(a*33^n)>>>0;b=(b*31+n)>>>0}return a.toString(36)+b.toString(36)};
const dr=t=>{t=String(t||'');return (t.match(/[\u0600-\u06FF]/g)||[]).length*2>=(t.match(/[A-Za-z]/g)||[]).length?'rtl':'ltr'};
const iid=x=>hash(x.u?key(x.u)+'|'+x.t:x.t);
const base=i=>i.slice(11).replace(/-(first|noon|trial|reads)$/,'');
let IDX=null,DB=null,dbOn=false,MCP=null,TH='';
const DAY={},SAVED={},BOOKS={},SKIP={},IDEAS={},RES={},EXP={},BUD={},READ={},NOT={},VOTE={},SEEN={},FLAG={},POEM={};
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
const IC={bk:'M12 6.500C9.500 4.800 6 4.500 3 5v13.500c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500V5c-3-.5-6.500-.2-9 1.500zM12 6.500V20M6 9.300l3 .4M6 12.800l3 .4M18 9.300l-3 .4M18 12.800l-3 .4',rd:'M1.500 13l4 4L14 8.500M10 16l1 1L21.500 6.500',up:'M7 11v9H3.500v-9zM7 11l4-8c1.600 0 2.600 1.100 2.400 2.700L13 9h5.500c1.300 0 2.200 1.200 1.900 2.400l-1.700 7c-.2.900-1 1.600-2 1.600H7',dn:'M17 13V4h3.500v9zM17 13l-4 8c-1.600 0-2.600-1.100-2.400-2.700L11 15H5.500c-1.300 0-2.200-1.200-1.900-2.400l1.700-7C5.500 4.700 6.300 4 7.300 4H17',sv:'M6 3h12v18l-6-4.500L6 21z',cp:'M9 9h11v11H9zM5 15H4V4h11v1',sh:'M12 15V3M8 6.500L12 3l4 3.500M5 12v8h14v-8',th:'M4 4h16v16H4zM8 12.300l2.800 2.800L16 9.500',
ai:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',dev:'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',sci:'M9 3h6M10 3v6L4.500 19c-.6 1 .2 2 1.300 2h12.400c1.100 0 1.900-1 1.300-2L14 9V3M7.500 15h9',soc:'M3 21h18M5 21V10M10 21V10M14 21V10M19 21V10M3 10l9-6 9 6z',cul:'M12 6C9.500 4.300 6 4 3 4.500v14c3-.5 6.500-.2 9 1.500 2.500-1.700 6-2 9-1.500v-14c-3-.5-6.500-.2-9 1.500zM12 6v14',her:'M4 21V11a8 8 0 0116 0v10zM9 21v-6a3 3 0 016 0v6M12 3V1',poe:'M20 3C11 4 6 9 5 19M5 19l-1 2M20 3c0 8-5 12-13 12M9 11h6',spo:'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8l4 3-1.500 4.500h-5L8 11zM12 8V3M16 11l4.700-1.500M14.500 15.500l3 4M9.500 15.500l-3 4M8 11L3.300 9.500',lib:'M6 3h12v18l-6-4.500L6 21z',pod:'M12 3a3.500 3.500 0 013.500 3.500v5a3.500 3.500 0 01-7 0v-5A3.500 3.500 0 0112 3zM5 11.500a7 7 0 0014 0M12 18.500V22',nxt:'M4 5h16v16H4zM4 10h16M8 2.500V7M16 2.500V7',top:'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.300L12 17.100l-5.600 3.100 1.200-6.300L3 9.600l6.300-.8z'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* تمت القراءة: تنتقل المادة إلى آخر القائمة */
const isR=(x,ids)=>!!READ[iid(x)]||!!(ids&&[...ids].some(i=>READ[i]));
const RZ=/^(today|day|evening|prompts|fawaid)$/;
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
const acts=id=>`<div class="ac">${bt('data-vote="1"',id,'up','أعجبني',VOTE[id]?.v===1)}${bt('data-vote="-1"',id,'dn','لم يعجبني',VOTE[id]?.v===-1)}${bt('data-save',id,'sv','احفظ',SAVED[id])}${bt('data-th',id,'th','أرسل إلى Things',undefined,'<span>Things</span>')}<button type="button" class="cl" data-ask="${id}" aria-label="انقله إلى Claude" title="انقله إلى Claude">${sv(LG.claude[0])}</button>${bt('data-cp',id,'cp','انسخ')}${bt('data-sh',id,'sh','شارك')}</div>`;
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
  let h=`<article class="it ${cls}" data-i="${id}"><div class="sr">${w?`<a href="${esc(u)}" target="_blank" rel="noopener">${w[1]}<span dir="auto">${esc(w[0])}</span></a>`:'<span></span>'}<span class="by">${A.map(a=>{const n=esc((AG[base(a)]||[a])[0]);return `<a href="#day-${esc(a)}" title="${n}" aria-label="${n}">${ag(base(a))}</a>`}).join('')||(ctx.show&&!/prompts|digest/.test(ctx.a)?ag(ctx.a):'')}${u&&!x.po&&!x.pr?rdBtn(u):''}<button type="button" class="rdn" data-rdn="${id}" aria-pressed="${!!READ[id]}" aria-label="تمت القراءة" title="تمت القراءة">${ic('rd')}</button></span></div>`;
  h+=`<h3 dir="${dr(x.t)}">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x.h||x.t)}</a>`:esc(x.h||x.t)}</h3>`;
  const m=[ctx.show?long(ctx.date):'',x.v?'عبر '+x.v:'',x.m].filter(Boolean).map(t=>`<bdi>${esc(t)}</bdi>`);
  if(m.length)h+=`<p class="mt">${m.join(' · ')}</p>`;
  if(x.vs)h+=`<div class="po">${x.vs.map(v=>`<div>${v.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`).join('')}</div>`;
  if(x.vl)h+=`<div class="po">${x.vl.map(v=>`<div><span>${esc(v)}</span></div>`).join('')}</div>`;
  if(x.d&&x.po)h+=`<div class="n"><b>الشرح</b>${esc(x.d)}</div>`;
  else if(x.d)h+=`<div class="d${lg?' c':''}" dir="${dr(x.d)}">${esc(x.d)}</div>${lg?'<button type="button" class="mo" data-more>اقرأ المزيد</button>':''}`;
  if(x.g)h+=`<div class="n"><b>معاني الكلمات</b>${esc(x.g)}</div>`;
  h+=ntBtn(id,x0,ctx);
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
    if(g){g.in.add(s.id);g.ids.add(iid(x));if(len(x)>len(g.x)*1.2){g.x=x;g.s=s}}else{g={x,s,w,k:x.k||'cul',in:new Set([s.id]),ids:new Set([iid(x)])};o.push(g)}
    if(k&&!by[k])by[k]=g}
  return o}
/* الذوق: ما يشبه مواد 👎 يتأخر ولا يظهر في «الأبرز»، ولا يُخفى */
const COM=/^(x\.com|twitter\.com|github\.com|youtube\.com)$/;let TS=null;
function taste(){
  if(TS)return TS;const V=Object.values(VOTE),net={s:{},h:{},k:{}},add=(o,k,v)=>{if(k)o[k]=(o[k]||0)+v};
  for(const v of V){add(net.s,v.s,v.v);const h=host(v.u);if(h&&!COM.test(h))add(net.h,h,v.v);add(net.k,v.k,v.v)}
  return TS={dn:V.filter(v=>v.v<0).map(v=>tk(v.t)),up:V.filter(v=>v.v>0).map(v=>tk(v.t)),net}}
const sh=(a,b)=>{let n=0;for(const w of a)if(w.length>3&&b.has(w))n++;return n};
function liking(x){const T=taste(),w=tk(x.t);let p=0;
  for(const d of T.dn){const n=sh(w,d);if(n>=2)p-=n}for(const u of T.up)if(sh(w,u)>=2)p+=1;
  if((T.net.s[x.s]||0)<=-2)p-=2;if((T.net.h[host(x.u)]||0)<=-2)p-=2;return p}
/* تبويب العدد: التقويم في رأس العدد، والمباريات في جدول واحد آخره */
const FB=/×|مباراة|مباريات|مواجهة|مواجهتي|مواجهتَي|الدوري|دوري أبطال/;
function fixt(t,d){
  const m=/^\s*([^×]{2,30}?)\s*×\s*(.+)$/.exec(t);if(!m)return null;
  const b=m[2].split(/\s*(?:—|–|\(|،|:|\d|\s-\s|\s(?:غد|الليلة|اليوم|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت))/)[0].trim(),c=/(\d{1,2}):(\d{2})\s*(م|ص)/.exec(t);if(!b||!c)return null;
  const x=new RegExp('(\\d{1,2})\\s+('+MN.join('|')+')(?:\\s+(\\d{4}))?').exec(t),w=D(d);let D0;
  if(x){const mo=MN.indexOf(x[2]);D0=new Date(+x[3]||w.getFullYear()+(mo<w.getMonth()-6?1:0),mo,+x[1])}else{D0=new Date(w);if(/غد/.test(t))D0.setDate(D0.getDate()+1)}
  D0.setHours(+c[1]%12+(c[3]==='م'?12:0),+c[2]);
  const P=[...t.matchAll(/\(([^)]*)\)/g)].map(z=>z[1]),tv=P.find(z=>/bein|ssc|mbc|شاهد|قناة|starz|ثمانية|dazn/i.test(z))||'';
  return {h:m[1].replace(/^نتيجة\s+/,'').trim(),a:b,at:D0,tv:tv.replace(/SPORTS\s*/i,'')}}
function desk(LL,live){
  const A=[],F={};
  const L=LL.map(({s,i})=>({s,i:{...i,items:i.items.flatMap(x=>{
    if(x.k==='alm'||/^التقويم (الزراعي|الشعبي)$/.test(x.s||'')){A.push({x,s});return []}
    if(x.k!=='nxt'||!FB.test(x.t))return [x];
    const f=fixt(x.t,s.date);if(f){const k=[norm(f.h),norm(f.a)].sort().join('|')+iso(f.at);if(!F[k]||!F[k].tv&&f.tv)F[k]={...f,u:x.u||(F[k]||{}).u}}
    if(f&&!/:\s*\S{3}/.test(x.t.replace(/\d:\d/g,''))||/^(بقية )?مباريات/.test(x.t))return [];
    return [{...x,k:'spo'}]})}}));
  const fx=Object.values(F).filter(f=>!live||f.at>Date.now()-2*36e5).sort((a,b)=>a.at-b.at);
  const al=A.sort((a,b)=>b.s.date.localeCompare(a.s.date));
  return {L,al:al.filter(z=>z.s.date===al[0].s.date),fx}}
const almanac=A=>{if(!A.length)return '';const m=A.find(z=>/زراعي/.test(z.x.s))||A[0];return `<details class="alm"><summary><span>${ic('nxt')}</span><b>التقويم الزراعي</b><em>${esc(m.x.t)}</em></summary>${A.map(z=>`<p>${esc(z.x.d||z.x.t)}${safe(z.x.u)?` <a href="${esc(z.x.u)}" target="_blank" rel="noopener">المصدر</a>`:''}</p>`).join('')}</details>`};
const fxCard=F=>{if(!F.length)return '';let d='';return `<article class="it fx"><h3>المباريات القادمة</h3><p class="mt">بتوقيت السعودية</p>${F.map(f=>{const q=iso(f.at),n=q!==d;d=q;return `${n?`<h4>${esc(long(q))}</h4>`:''}<div><time>${((f.at.getHours()%12)||12)+':'+String(f.at.getMinutes()).padStart(2,'0')}</time><span>${esc(f.h)} × ${esc(f.a)}</span><small dir="auto">${esc(f.tv)}</small></div>`}).join('')}</article>`};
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
  app.innerHTML=`<div class="band" style="--f:var(--${s.a})"><div class="w"><h2>${ag(s.a)}${esc((AG[s.a]||[s.a])[0])}${s.e&&EDN[s.e]?': '+EDN[s.e]:''}</h2><small>${s.at.startsWith(s.date)?clock(s.at)+' · ':''}${cnt(s.n)}</small>${it.length>1?`<ul>${it.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:it.length?`<p>${esc(it[0])}</p>`:''}</div></div><div class="w">${groups(i.items.filter(x=>!isR(x)),x=>item(x,{a:s.a,date:s.date}))}<a class="go" href="#day-${d}"><b>كل مواد هذا اليوم حسب الموضوع</b></a>${zone(i.items.filter(x=>isR(x)).map(x=>item(x,{a:s.a,date:s.date})))}</div>`;
}
async function auto(d,t){
  const all=days(),k=all.indexOf(d);let ss=ofDay(d),old=[];
  if(k===all.length-1&&k)old=ofDay(all[k-1]).filter(s=>PM(s.a)&&s.a!=='podcast'&&!ss.some(z=>z.a===s.a));
  const LL=await Promise.all(ss.concat(old).map(async s=>({s,i:await issue(s)})));if(t!==tok)return;
  const DK=desk(LL.filter(z=>z.s.e!=='first'&&!/evening|fawaid/.test(z.s.a)),k===all.length-1),MA=merge(DK.L),M=MA.filter(z=>!isR(z.x,z.ids)),MR=MA.filter(z=>isR(z.x,z.ids)),nb=z=>new Set([...z.in].map(base)).size;for(const z of MA)z.lk=liking(z.x);const low=M.filter(z=>z.lk<0).length,kn=taste().net.k;
  const top=M.filter(z=>z.lk>=0&&nb(z)>1&&!/nxt|spo|pod/.test(z.k)).sort((a,b)=>nb(b)-nb(a)||len(b.x)-len(a.x)).slice(0,3);
  for(const z of M)if(z.lk>=0&&top.length<3&&!top.includes(z)&&/أهم 3|الصفحة الأولى/.test(z.x.s)&&z.k!=='spo'&&!top.some(y=>y.s.a===z.s.a))top.push(z);
  const G=Object.keys(TP).map(k=>[k,M.filter(z=>!top.includes(z)&&z.k===k&&(k!=='nxt'||ss.includes(z.s))).sort((a,b)=>(a.lk<0)-(b.lk<0)||nb(b)-nb(a)||b.lk-a.lk)]).filter(g=>g[1].length||(g[0]==='spo'&&DK.fx.length)).sort((a,b)=>((kn[a[0]]||0)<=-3)-((kn[b[0]]||0)<=-3));
  const f=(z,c)=>item(z.x,{a:z.s.a,date:z.s.date},[...z.in],c),cut=innerWidth<760?4:6;
  app.innerHTML=`<div class="chips"><nav aria-label="موضوعات اليوم">${(top.length?[['top','الأبرز']]:[]).concat(G.map(g=>[g[0],TP[g[0]]])).map(([k,n])=>`<button type="button" data-j="${k}">${ic(k)}${esc(n)}</button>`).join('')}</nav></div><div class="w">${almanac(DK.al)}${top.length?sec('top','الأبرز')+`<div class="g tops">${top.map((z,i)=>f(z,i?'':'big')).join('')}</div>`:''}
  ${G.map(([k,g])=>{more[k]=()=>g.slice(cut).map(z=>f(z)).join('');return sec(k,TP[k],g.length)+`<div class="g">${k==='spo'?fxCard(DK.fx):''}${g.slice(0,cut).map(z=>f(z)).join('')}${g.length>cut?`<button type="button" class="rest" data-rest="${k}">اعرض الباقي (${g.length-cut})</button>`:''}</div>`}).join('')}${M.length?'':'<p class="msg">قرأت كل مواد هذا اليوم.</p>'}${low?`<p class="mt" style="margin-top:24px">${low===1?'تأخرت مادة واحدة تشبه':low===2?'تأخرت مادتان تشبهان':'تأخرت '+cnt(low)+' تشبه'} ما لم يعجبك.</p>`:''}${zone(MR.map(z=>f(z)))}</div>`+status();
}

/* قراءات المساء */
async function evening(){
  const t=++tok;$('h').textContent='قراءات المساء';app.innerHTML='<div class="w msg">يفتح القراءات…</div>';
  try{
    const ss=IDX.issues.filter(s=>s.a==='evening'||s.e==='reads').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
    const E=await Promise.all(ss.map(async s=>({s,i:await issue(s)})));if(t!==tok)return;
    app.innerHTML=`<div class="w">${E.map(({s,i})=>{const L=i.items.filter(x=>!isR(x));return L.length?`<h2 class="tp">${esc(long(s.date))}</h2>${groups(L,x=>item(x,{a:s.a,date:s.date}))}`:''}).join('')}<a class="go" href="https://falmalki.github.io/daily-brief/Evening_Readings/" target="_blank" rel="noopener"><b>الصفحة الأصلية على GitHub</b></a>${zone(E.flatMap(({s,i})=>i.items.filter(x=>isR(x)).map(x=>item(x,{a:s.a,date:s.date}))))}</div>`;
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
  tok++;$('h').textContent='أقرأ الآن';const l=LAST&&KS.find(k=>k[1]===LAST.k);
  app.innerHTML=`<div class="w">${l?`<a class="go" data-k="${l[1]}" href="${U+l[1]}" target="_blank" rel="noopener"><b>أكمل: ${l[0]}</b><span>آخر كشكول فتحته من هنا</span></a>`:''}${[0,6].map(o=>`<div class="shelf">${KS.slice(o,o+6).map(k=>`<a data-k="${k[1]}" style="--f:var(--${k[2]});height:${k[3]}px" href="${U+k[1]}" target="_blank" rel="noopener">${k[0]}</a>`).join('')}</div>`).join('')}<h2 class="tp">الأبحاث</h2>${go(U+'8LNgm3CPDGPda6iZajnFTh','قارئ أبحاث الاحتراق','الأبحاث الجديدة وتظليلاتك وملاحظاتك')}</div>`;
}

/* انقل الموضوع إلى Claude: بحث أعمق أو عمل عليه */
const HOME='https://claude.ai/artifact/QzFGSYDhmPuvyTwrKaMwnf',ASK={};let askT='';
const askBtn=(id,t,b,cls='btn')=>{ASK[id]={t,b};return `<button type="button" class="${cls} cl" data-ask="${id}" aria-label="انقله إلى Claude">${sv(LG.claude[0])}<span>انقله إلى Claude</span></button>`};
const askP=k=>{const n=$('askn').value.trim();return (k==='d'?'ابحث في هذا الموضوع بعمق. ارجع إلى المصدر الأصلي إن وُجد، وقارنه بمصادر أخرى، وقل لي ما الثابت فيه وما المختلف عليه. لا تخمّن ما لا تعرفه.':'أريد أن نعمل على هذا الموضوع معًا. اقترح خطة قصيرة أولًا، وانتظر موافقتي قبل التنفيذ. اسألني عما ينقصك ولا تخمّن.')+(n?'\n\nما أريده تحديدًا: '+n:'')+'\n\n'+askT};
const cut=(s,n)=>{while(encodeURIComponent(s).length>n)s=s.slice(0,Math.floor(s.length*.93));return s};
const askL=()=>{for(const k of 'dw')$('ask'+k).href='https://claude.ai/new?q='+encodeURIComponent(cut(askP(k),6000))};
function ask(id){const a=ASK[id],s=SEEN[id];if(!a&&!s)return;askT=a?a.t+(a.b?'\n'+a.b:''):plain(s.x);$('askt').textContent=a?a.t:s.x.t;$('askn').value='';askL();$('ask').showModal()}
{let w=0;const t=$('tt'),f=()=>{w=0;t.hidden=scrollY<700};addEventListener('scroll',()=>{if(!w)w=requestAnimationFrame(f)},{passive:true});t.onclick=()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
$('askn').oninput=askL;$('askx').onclick=()=>$('ask').close();
for(const k of 'dw')$('ask'+k).addEventListener('click',()=>{clip(askP(k),'نُسخ الطلب أيضًا. إن فُتح Claude فارغًا فالصقه.');setTimeout(()=>$('ask').close(),300)});
let SMP;const smp=async()=>{if(OUT)return null;if(SMP===undefined)SMP=await Promise.race([claude.use('sample').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),20000))]);return SMP};
const smpErr=e=>toast(e&&e.code==='rate_limited'?'بلغت حد الاستخدام الآن. حاول لاحقًا.':e&&e.code==='not_granted'?'لم يُسمح للصفحة بسؤال Claude.':'تعذّر الوصول إلى Claude. أعد المحاولة.');

/* حفظ الفوائد في نوشن: قاعدة «الفوائد» */
const FDS='44465b44-7182-816a-be5e-000bb06b1c7e',FDB='https://app.notion.com/p/44465b447182813295e7f82b5f1358d3';
const faida=(x0,ctx)=>/^(her|poe|cul)$/.test(x0.k||'')||isP(x0)||ctx.a==='fawaid'||ctx.show;
const fRow=(x0,ctx)=>{const x=norma(x0),v=(x.vs||[]).map(l=>l.join(' ... ')).concat(x.vl||[]).join('\n'),t=(v||x.d||x.q||'').trim(),p={'الفائدة':x0.t.slice(0,300),'النوع':v?'شعر':ctx.a==='fawaid'||x0.k==='her'?'فائدة':x0.k==='cul'?'ثقافة وكتب':'أخرى','النشرة':(AG[ctx.a]||[''])[0],'date:تاريخ النشرة:start':ctx.date,'date:تاريخ النشرة:is_datetime':0},c=[];
  if(t)p['النص']=t.slice(0,1900);if(v&&(x.d||x.g))p['الشرح']=[x.d,x.g&&'معاني الكلمات: '+x.g].filter(Boolean).join('\n').slice(0,1900);if(x.h||x.m)p['القائل أو الكتاب']=String(x.h||x.m).slice(0,300);if(safe(x0.u))p['المصدر']=x0.u;return p};
const ntBtn=(id,x0,ctx)=>{if(!faida(x0,ctx))return '';return `<span data-ntb="${id}">${ntIn(id)}</span>`};
const ntIn=id=>{const n=NOT[id];return n?`<a class="mo ra" href="${esc(safe(n.u)||FDB)}" target="_blank" rel="noopener">محفوظة في نوشن</a>`:`<button type="button" class="mo" data-nt="${id}">احفظها في نوشن</button>`};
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
    const s=sure(t,o);OPT[id]={o:s?[s]:o.slice(0,4)};   // لا يُعتمد شيء دون تأكيد صاحبه
  }catch(e){OPT[id]=e&&e.code?{o:[]}:{off:1}}
}
const again=()=>{if(tab()==='books'&&!/^(INPUT|TEXTAREA)$/.test((document.activeElement||{}).tagName||''))books()};
addEventListener('online',()=>{for(const k in OPT)if(OPT[k].off)delete OPT[k];again()});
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
  app.innerHTML=`<div class="w"><form id="addb"><label class="lb" for="bt">أضف كتابًا تبحث عنه في المعرض</label><div class="add"><input class="srch" id="bt" autocomplete="off" placeholder="عنوان الكتاب"><button>أضف</button></div></form>${B.length?B.map(bookRow).join('')+'<p class="mt">ضع علامة على الكتاب إذا اشتريته.</p>':'<p class="msg" style="padding:18px 0">القائمة فارغة. اختر مما ورد في نشراتك بالأسفل، أو اكتب عنوانًا.</p>'}
  <h2 class="tp">كتب وردت في نشراتك</h2><div id="ment"><p class="msg">يجمعها من كل الأعداد…</p></div>
  ${S.length?`<details class="ex"><summary>كتب تجاهلتها (${S.length})</summary>${S.map(([id,b])=>`<div class="row"><div>${esc(b.t)}</div><button type="button" class="x" data-uns="${esc(id)}">أعده</button></div>`).join('')}</details>`:''}
  <h2 class="tp">صفحاتك الأخرى</h2>${go(U+'4NENYiY7bCDGtUTYcsz7np','مكتبتي','ما تملكه، وإضافة الكتب بالصورة')}${go(U+'EFj1tqsEPdWdYEGQfmCPaC','قائمة معرض القاهرة','الأسعار والقاعات')}${go(U+'SLGRBpAL5hhaZiRU45WFUJ','برنامج القاهرة','من 20 إلى 29 يناير')}</div>`;
  if(dbOn||OUT)for(const [id,b] of B)if(!b.i&&!b.no&&!OPT[id])lookup(id,b.t).then(again);
  if(!BD)BD=await get('data/books.json').catch(()=>null);
  if(!mention){const m={};for(const x of months()){let o;try{o=await month(x)}catch(e){continue}for(const s of IDX.issues.filter(i=>i.date.startsWith(x)).reverse())for(const z of o[s.id].items)if(z.b){const k=norm(z.b);if(!m[k])m[k]={b:z.b,s,z}}}mention=Object.values(m).sort((a,b)=>b.s.date.localeCompare(a.s.date))}
  if(t!==tok||!$('ment'))return;
  const L=mention.filter(({b})=>{const id=hash(norm(b));return !BOOKS[id]&&!SKIP[id]});
  $('ment').innerHTML=L.length?`<p class="mt">${L.length} عنوانًا، استُخرجت آليًا وقد يقع فيها خطأ.</p>`+L.map(({b,s,z})=>{const i=sure(b,(BD&&BD[norm(b)]||{}).o);return `<div class="row cnd"><div><b>${esc(b)}</b>${i?`<p class="mt">قد يكون: ${bmeta(i)}</p>`:''}<p class="mt">${safe(z.u)?`<a href="${esc(z.u)}" target="_blank" rel="noopener" style="text-decoration:underline">${esc(z.t)}</a> · `:''}${esc(AG[s.a][1])}، ${esc(long(s.date))}</p><div class="bts">${bookBtn(b,{a:s.a,date:s.date})}<button type="button" class="lk" data-skip="${esc(b)}">تجاهل</button></div></div></div>`}).join(''):'<p class="msg">لا كتب جديدة في نشراتك.</p>';
}

/* أفكاري */
const IST={new:'جديدة',doing:'أعمل عليها',later:'مؤجلة',built:'نُفذت',drop:'تركتها'};let itb='new',ibusy='',idraft='';
const evl=v=>v?`<div class="ev"><b>${esc(v.v)}</b><p>${esc(v.why)}</p>${v.hard?`<p><strong>الصعوبة:</strong> ${esc(v.hard)}</p>`:''}${v.first?`<p><strong>أول خطوة:</strong> ${esc(v.first)}</p>`:''}</div>`:'';
function ideaCard([id,x]){const L=dr(x.t);return `<article class="it idea"><h3 dir="${L}">${esc(x.t)}</h3>${x.d?`<div class="d" dir="${dr(x.d)}">${esc(x.d)}</div>`:''}<div dir="${dr(x.ev&&x.ev.why||'')}">${dr(x.ev&&x.ev.why||'ا')==='ltr'?evl(x.ev).replace('الصعوبة:','Difficulty:').replace('أول خطوة:','First step:'):evl(x.ev)}</div><p class="mt">${esc(long(iso(new Date(x.at))))}${x.src?' · '+esc(x.src):''}</p><div class="bts"><label class="sl"><span class="vh">حالة الفكرة</span><select data-ist="${esc(id)}">${Object.entries(IST).map(([k,n])=>`<option value="${k}"${x.st===k?' selected':''}>${n}</option>`).join('')}</select></label>${askBtn('i-'+id,x.t,[x.d,x.ev&&('تقييم سابق: '+x.ev.v+'. '+x.ev.why)].filter(Boolean).join('\n'))}${OUT?'':`<button type="button" class="lk" data-iev="${esc(id)}"${ibusy===id?' disabled':''}>${ibusy===id?'يقيّمها…':x.ev?'أعد التقييم':'قيّمها'}</button>`}<button type="button" class="lk" data-idl="${esc(id)}">احذف</button></div></article>`}
function ideas(){
  if(OUT)itb='new';tok++;$('h').textContent='أفكاري';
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
  tok++;$('h').textContent='نشاطي البحثي';
  if(OUT&&!PF.r){PF.r=1;get('data/research.json').then(o=>{Object.assign(RES,o);PF.r=2}).catch(()=>{PF.r=0;toast('تعذّر فتح الملخص. تأكد من الاتصال.')}).finally(()=>{if(PF.r&&tab()==='research')research()})}
  const K=Object.keys(RES).sort().reverse(),r=RES[K.includes(rk)?rk:K[0]];
  const up=`https://claude.ai/new?q=${encodeURIComponent('حدّث صفحة «نشاطي البحثي» في '+HOME+'\nراجع محادثاتي معك خلال آخر 24 ساعة، ثم أضف مستندًا جديدًا إلى قاعدة الصفحة في مجموعة research، معرّفه تاريخ اليوم (YYYY-MM-DD)، وبنفس حقول أحدث مستند فيها. اكتب بنود البحث بالإنجليزية وبقية الأعمال بالعربية. اذكر ما تحقق فعلًا وما لم يُراجع، ولا تخمّن.\nثم أضف المستند نفسه إلى الملف reader/data/research.json في مستودع falmalki/daily-brief ليظهر في الموقع العام.')}`;
  app.innerHTML=`<div class="w">${r?`<p class="mt" style="padding-top:20px">من ${esc(stamp(r.from))} إلى ${esc(stamp(r.to))}</p>${K.length>1?`<div class="tabs">${K.slice(0,14).map(k=>`<button type="button" class="tab" data-rk="${esc(k)}" aria-pressed="${RES[k]===r}">${esc(long(k))}</button>`).join('')}</div>`:''}<div class="g" dir="ltr" style="margin-top:12px">${(r.items||[]).map((x,n)=>`<article class="it rs"><p class="stq">${esc(x.s)}</p><h3>${esc(x.t)}</h3><ul>${(x.d||[]).map(d=>`<li>${esc(d)}</li>`).join('')}</ul>${x.n?`<p class="nx"><b>Next:</b> ${esc(x.n)}</p>`:''}<div class="bts" dir="rtl">${safe(x.u)?`<a class="lk" href="${esc(x.u)}" target="_blank" rel="noopener">افتح المحادثة</a>`:''}${askBtn('r-'+n,x.t,(x.d||[]).join('\n')+(x.n?'\nNext: '+x.n:'')+(x.u?'\n'+x.u:''))}</div></article>`).join('')||'<p class="msg" dir="rtl">لا نشاط بحثي في هذه المدة.</p>'}</div>
  ${(r.ask||[]).length?`<h2 class="tp">ينتظر جوابك</h2><ul class="qs" dir="ltr">${r.ask.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}
  ${(r.other||[]).length?`<h2 class="tp">أعمال أخرى مع Claude</h2>${r.other.map(o=>`<a class="stl" href="${esc(safe(o.u)||HOME)}" target="_blank" rel="noopener"><b>${esc(o.t)}</b><span>${esc(o.d)}</span></a>`).join('')}`:''}`:`<p class="msg">${dbOn&&(!OUT||PF.r===2)?'لا ملخص بعد.':'جارٍ فتح الملخص…'}</p>`}
  <a class="ok" href="${up}" target="_blank" rel="noopener" style="margin-top:26px;display:grid;place-items:center">لخّص آخر 24 ساعة الآن</a><p class="mt" style="margin-top:8px">يفتح محادثة في Claude تراجع عملك وتكتب الملخص هنا.</p></div>`;
}

/* مصروفاتي: القراءة فقط من «سجل المصروفات» في نوشن */
const NDS='collection://43265b44-7182-8135-ae3e-000bf78a866c',M0='2026-12',mny=n=>Math.round(n).toLocaleString('en'),m2=n=>(+n).toLocaleString('en',{maximumFractionDigits:2});
const nowM=()=>iso(new Date()).slice(0,7),addM=(m,k)=>{const [y,x]=m.split('-').map(Number);return iso(new Date(y,x-1+k,1)).slice(0,7)};
let mo='',mf='',mq2='',ml=30,mload='',merr='',mtip='',mtipM='',mtry={};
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
function stats(m){
  const R=(EXP[m]||{}).rows||[],sp=spend(R),inc=sum(R.filter(r=>r.in&&r.k&&r.cu==='SAR')),tot=sum(sp),[y,x]=m.split('-').map(Number),E=new Date(y,x,0).getDate(),cur=m===nowM(),td=cur?new Date().getDate():E;
  const f=R.length?Math.min(...R.map(r=>+r.at.slice(8,10))):1,dn=Math.max(1,td-(m===M0?f-1:0)),avg=tot/dn;
  const g={};for(const r of sp){const k=r.at.slice(0,10)+'|'+norm(r.n)+'|'+r.a;(g[k]=g[k]||[]).push(r)}
  return {R,sp,inc,tot,E,cur,td,avg,exp:tot+avg*(E-td),dup:Object.values(g).map(z=>z.filter((r,i)=>z.some((q,j)=>j!==i&&Math.abs(new Date(r.at.replace(' ','T'))-new Date(q.at.replace(' ','T')))<=12e5&&(r.at.length>10||r.dp&&q.dp)))).filter(z=>z.length>1&&z[0].a>=10),cat:by(sp,r=>r.c)};
}
function money(){
  tok++;mo=mo||nowM();$('h').textContent='مصروفاتي';
  const m=mo,X=EXP[m],s=stats(m),B=BUD.budget||{},T=+B.total||0,C=B.cats||{},[y,x]=m.split('-').map(Number);
  if(OUT){if(!PF[m]){PF[m]=1;get('data/exp/'+m+'.json').then(o=>{EXP[m]=o}).catch(()=>{}).finally(()=>{PF[m]=2;if(tab()==='money')money()})}}
  else if(dbOn&&!mtry[m]&&!mload&&(!X||Date.now()-new Date(X.at)>6e5)&&(!X||m===nowM())){mtry[m]=1;setTimeout(()=>loadM(m))}
  const P=EXP[addM(m,-1)],pv=P?sum(spend(P.rows).filter(r=>!s.cur||+r.at.slice(8,10)<=s.td)):0;
  const day=Array(s.E).fill(0);for(const r of s.sp)day[+r.at.slice(8,10)-1]+=r.a;const mx=Math.max(...day,1),md=day.indexOf(Math.max(...day));
  const al=[];
  if(T&&s.tot>T)al.push(`تجاوزت ميزانية الشهر بمقدار ${mny(s.tot-T)} ر.س.`);else if(T&&s.cur&&s.exp>T)al.push(`بهذا المعدل ستتجاوز ميزانيتك بنحو ${mny(s.exp-T)} ر.س.`);
  for(const [c,v] of s.cat)if(+C[c]&&v.s>=C[c]*.8)al.push(v.s>C[c]?`${c}: تجاوزت حدّها بمقدار ${mny(v.s-C[c])} ر.س.`:`${c}: صرفت ${Math.round(v.s/C[c]*100)}% من حدّها.`);
  for(const z of s.dup.slice(0,3))al.push(`${z[0].n}: ${z.length===2?'عمليتان متقاربتان':z.length+' عمليات متقاربة'} بالمبلغ نفسه (${m2(z[0].a)} ر.س)، ${long(z[0].at.slice(0,10))}. تأكد أنها ليست مكررة.`);
  const pc=Math.min(100,T?s.tot/T*100:0),left=T-s.tot,rem=s.E-s.td+1,fx=s.R.filter(r=>r.cu!=='SAR').length;
  app.innerHTML=`<div class="w mny"><div class="mh"><button type="button" class="nv" data-mm="1" aria-label="الشهر التالي"${m>=nowM()?' disabled':''}>${sv('M9 5l7 7-7 7')}</button><h2>${MN[x-1]} ${y}</h2><button type="button" class="nv" data-mm="-1" aria-label="الشهر السابق"${m<=M0?' disabled':''}>${sv('M15 5l-7 7 7 7')}</button></div>
  <p class="mt syn">${mload?'يقرأ من نوشن…':merr?esc(merr)+(X?' تظهر آخر نسخة محفوظة.':''):''} ${X&&!mload?'آخر قراءة من نوشن: '+esc(stamp(X.at)):''} ${mload||OUT?'':'<button type="button" class="lk" data-mre>اقرأ الآن</button>'}</p>
  ${!X?`<p class="msg">${mload?'':(OUT?PF[m]===2:dbOn)?'لا بيانات لهذا الشهر بعد.':'جارٍ الفتح…'}</p>`:`
  <section class="tot"><span>صرفت هذا الشهر</span><strong>${mny(s.tot)} <small>ر.س</small></strong>${T?`<div class="pb" role="img" aria-label="${Math.round(s.tot/T*100)}% من الميزانية"><i style="width:${pc}%"${s.tot>T?' class="ov"':''}></i></div><p>${left>=0?`بقي ${mny(left)} من ${mny(T)}${s.cur?`، أي ${mny(left/rem)} في اليوم`:''}`:`${mny(-left)} فوق الميزانية (${mny(T)})`}</p>`:'<p>لم تحدد ميزانية لهذا الشهر.</p>'}${pv?`<p>${s.tot>=pv?'أكثر':'أقل'} من ${MN[(x+10)%12]}${s.cur?' حتى اليوم نفسه':''} بمقدار ${mny(Math.abs(s.tot-pv))} ر.س</p>`:''}</section>
  <dl class="kp"><div><dt>الوارد</dt><dd>${mny(s.inc)}</dd></div><div><dt>الوارد بعد الصرف</dt><dd dir="ltr">${mny(s.inc-s.tot)}</dd></div><div><dt>متوسط اليوم</dt><dd>${mny(s.avg)}</dd></div>${s.cur&&s.td>6&&s.td<s.E?`<div><dt>المتوقع آخر الشهر</dt><dd>${mny(s.exp)}</dd></div>`:`<div><dt>عدد العمليات</dt><dd>${s.sp.length}</dd></div>`}</dl>
  ${al.length?`<h2 class="tp">انتبه</h2><ul class="al">${al.map(a=>`<li>${esc(a)}</li>`).join('')}</ul>`:''}
  <h2 class="tp">أيام الشهر</h2><div class="dy" role="img" aria-label="أعلى يوم ${md+1} بمبلغ ${mny(mx)} ر.س">${day.map((v,i)=>`<i title="${i+1}: ${mny(v)} ر.س" style="height:${v?Math.max(3,v/mx*100):0}%"${i===md?' class="mxd"':''}></i>`).join('')}</div><div class="dx"><span>1</span><span>${Math.round(s.E/2)}</span><span>${s.E}</span></div><p class="mt">أعلى يوم: ${esc(long(m+'-'+String(md+1).padStart(2,'0')))}، ${mny(mx)} ر.س</p>
  <h2 class="tp">أين ذهبت؟</h2><div>${s.cat.map(([c,v])=>`<button type="button" class="ct" data-mf="${esc(c)}" aria-pressed="${mf===c}"><span><b>${esc(c)}</b><em>${mny(v.s)}${+C[c]?` من ${mny(C[c])}`:''} ر.س · ${Math.round(v.s/s.tot*100)}%</em></span><i><u style="width:${Math.max(1,v.s/s.cat[0][1].s*100)}%"${+C[c]&&v.s>C[c]?' class="ov"':''}></u></i></button>`).join('')}</div>
  <h2 class="tp">أكثر من دفعت لهم</h2><table class="tb">${by(s.sp,r=>r.n).slice(0,8).map(([n,v])=>`<tr><td dir="auto">${esc(n)}</td><td>${v.n===1?'مرة':v.n===2?'مرتان':v.n<11?v.n+' مرات':v.n+' مرة'}</td><td>${mny(v.s)}</td></tr>`).join('')}</table>
  ${OUT?'':`<details class="ex"><summary>حسب البنك أو البطاقة</summary><table class="tb">${by(s.sp,r=>r.b||'غير محدد').map(([n,v])=>`<tr><td>${esc(n)}</td><td>${v.n} عملية</td><td>${mny(v.s)}</td></tr>`).join('')}</table></details>`}
  <h2 class="tp">رأي Claude في الشهر</h2>${OUT?askBtn('mny','مصروفات '+MN[x-1]+' '+y,'حلّل أنماط الصرف ونبّهني إلى ما يستحق المراجعة. الأرقام بالريال: الصرف '+Math.round(s.tot)+'، الوارد '+Math.round(s.inc)+(T?'، الميزانية '+T:'')+'. الفئات: '+s.cat.map(([k,v])=>k+' '+Math.round(v.s)).join('، ')):`${mtip&&mtipM===m?`<div class="q" id="mtp">${esc(mtip)}</div>`:'<p class="mt">يقرأ المجاميع والفئات، ويدلك على ما يستحق المراجعة.</p>'}<button type="button" class="btn" data-mai style="margin-top:12px">${mtip&&mtipM===m?'اسأله مرة أخرى':'اسأل Claude'}</button>`}
  <h2 class="tp" id="t-tx">العمليات</h2><label class="lb" for="mq" style="margin-top:0">ابحث في العمليات</label><input class="srch" id="mq" type="search" placeholder="${OUT?'اسم المتجر أو الفئة':'اسم المتجر أو الفئة أو البنك'}" value="${esc(mq2)}"><div id="tx"></div>`}
  <h2 class="tp">الميزانية</h2><form id="bud"><label class="bf"><span>ميزانية الشهر كله</span><input class="srch" name="total" type="number" min="0" inputmode="numeric" value="${T||''}" placeholder="ر.س"></label><details class="ex"><summary>حدود الفئات</summary>${s.cat.map(([c])=>`<label class="bf"><span>${esc(c)}</span><input class="srch" type="number" min="0" inputmode="numeric" name="c:${esc(c)}" value="${+C[c]||''}" placeholder="بلا حد"></label>`).join('')}</details><button class="ok" id="bsv">احفظ الميزانية</button></form>
  <p class="mt" style="margin-top:22px">يُحسب ما علّمته «محسوب في الإنفاق» في نوشن، ولا تدخل التحويلات بين حساباتك.${fx?` لم تُجمع ${fx===1?'عملية واحدة':fx+' عمليات'} بعملة غير الريال.`:''} ${OUT?'هذه نسخة من نوشن، حُجبت فيها أسماء الأشخاص وأرقام الحسابات والبنوك. القراءة المباشرة في نسختك داخل Claude.':'الصفحة تقرأ من نوشن ولا تعدّل فيه.'}</p></div>`;
  txs();
}
function txs(){
  const r=$('tx');if(!r)return;const k=norm(mq2.trim()),L=((EXP[mo]||{}).rows||[]).filter(z=>(!mf||z.c===mf&&!z.in&&z.k)&&(!k||norm([z.n,z.c,z.b,z.a].join(' ')).includes(k)));let h=mf?`<p class="mt" style="margin-top:12px">${esc(mf)} فقط <button type="button" class="lk" data-mf="">اعرض الكل</button></p>`:'',d='';
  for(const z of L.slice(0,ml)){const q=z.at.slice(0,10);if(q!==d){d=q;h+=`<h3 class="sb">${esc(long(d))}</h3>`}h+=`<div class="txr${z.k?'':' off'}"><div><b dir="auto">${z.u?`<a href="${esc(z.u)}" target="_blank" rel="noopener">${esc(z.n)}</a>`:esc(z.n)}</b><span>${esc([z.c,z.b].filter(Boolean).join('، '))}</span></div><strong dir="ltr"${z.in?' class="in"':''}>${z.in?'+':''}${m2(z.a)}${z.cu!=='SAR'?' '+esc(z.cu):''}</strong></div>`}
  r.innerHTML=L.length?h+(L.length>ml?`<button type="button" class="rest" data-mlm style="margin-top:18px">اعرض المزيد (${L.length-ml})</button>`:''):h+'<p class="msg">لا عمليات بهذا البحث.</p>';
}
async function advise(b){
  const s=stats(mo),m=mo;b.disabled=true;b.textContent='يقرأ الشهر…';
  try{const c=await smp();if(!c){toast('Claude غير متاح في الصفحة الآن.');return}
    const r=await c('هذه مصروفات شهر '+m+' بالريال السعودي. اكتب بالعربية أربع ملاحظات قصيرة على الأكثر، كل واحدة في سطر، عن أنماط الصرف وما يستحق المراجعة. استعمل الأرقام المعطاة فقط ولا تخمّن سبب أي عملية. لا تقدّم نصيحة استثمارية، ولا تستعمل تنسيق ماركداون.\n'+JSON.stringify({اليوم:s.cur?s.td:'انتهى الشهر',أيام_الشهر:s.E,الصرف:Math.round(s.tot),الوارد:Math.round(s.inc),الميزانية:(BUD.budget||{}).total||'غير محددة',الفئات:s.cat.map(([k,v])=>[k,Math.round(v.s),v.n]),الأعلى:by(s.sp,z=>z.n).slice(0,12).map(([k,v])=>[k,Math.round(v.s),v.n])}));
    mtip=r.text;mtipM=m;
  }catch(e){smpErr(e)}finally{if(tab()==='money')money();const z=$('mtp');if(z)z.scrollIntoView({block:'center'})}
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
  let vi=0;sub('votes',VOTE,()=>{TS=null;marks();if(!vi++&&Object.values(VOTE).some(v=>v.v<0)&&/^(today|day)$/.test(tab()))stay()});let ri=0;sub('read',READ,()=>{for(const b of document.querySelectorAll('[data-rdn]'))b.setAttribute('aria-pressed',!!READ[b.dataset.rdn]);if(!ri++&&Object.keys(READ).length&&RZ.test(tab()))stay()});
  sub('books',BOOKS,()=>{marks();again()});sub('skip',SKIP,again);
  {const vw=(t,f)=>()=>{if(tab()===t&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||''))f()};
    sub('notion',NOT,()=>{for(const z of document.querySelectorAll('[data-ntb]'))if(NOT[z.dataset.ntb])z.innerHTML=ntIn(z.dataset.ntb)});sub('ideas',IDEAS,vw('ideas',ideas));sub('prefs',BUD,vw('money',money));if(!OUT){sub('research',RES,vw('research',research));sub('exp',EXP,vw('money',money));}}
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
    if(j.updated!==IDX.updated||JSON.stringify(j.last)!==JSON.stringify(IDX.last)){IDX=j;for(const k in DAY)delete DAY[k];PQ=FW=mention=BD=null;route();toast('وصلت نشرات جديدة')}
    else if(say){toast('لا جديد بعد.');}
  }catch(e){if(say){toast('تعذّر التحديث. تأكد من الاتصال.');}}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&IDX&&tab()==='today')fresh()});

/* التنقل */
const H=()=>location.hash.slice(1);
const tab=()=>{const h=H();return /^(archive|reading|books|saved|evening|prompts|fawaid|ideas|research|money)$/.test(h)?h:/^day-/.test(h)?'day':'today'};
function route(keep){
  const t=tab(),h=H(),ld=days().slice(-1)[0],hr=new Date().getHours();
  document.body.dataset.sky=hr>=5&&hr<16?'day':hr>=16&&hr<19?'eve':'night';
  let d='',id='';if(t==='day'){id=h.slice(4);d=id.slice(0,10)}
  const mn=/^(ideas|research|money|reading)$/.test(t);const td=/^(today|evening|prompts|fawaid)$/.test(t)||(t==='day'&&d===ld);
  for(const a of document.querySelectorAll('.bar a')){const on=a.dataset.t===t||(a.dataset.t==='today'&&td)||(a.dataset.t==='archive'&&t==='day'&&!td)||(a.dataset.t==='mine'&&mn);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('seg').hidden=!td;for(const a of $('seg').children){const k=a.hash.slice(1);k===t||(k==='today'&&t==='day')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('seg2').hidden=!mn;for(const a of $('seg2').children)a.hash.slice(1)===t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
  if(t!=='today'&&t!=='day')$('pv').hidden=$('nx').hidden=true;
  $('upt').textContent=ago().replace(/: \S+ /,': ');
  const pr=({archive,reading,books,saved,evening,prompts,fawaid,ideas,research,money}[t]||(()=>day(d||ld,id.length>10?id:'')))();
  if(keep!==true)scrollTo(0,0);return pr;
}
addEventListener('hashchange',()=>IDX&&(route(),direct()));
function direct(){const m=/^#read-(.+)$/.exec(location.hash);if(!m)return;let u='';try{u=decodeURIComponent(m[1])}catch(e){return}history.replaceState(null,'','#today');if(OUT&&rdOk(u))read(u)}
document.addEventListener('click',e=>{
  const g=s=>e.target.closest(s),now=()=>new Date().toISOString();let b;
  if(b=g('[data-go]')){if(b.dataset.go)location.hash=b.dataset.go;return}
  if(b=g('[data-j]')){const x=$('t-'+b.dataset.j);if(x)x.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});return}
  if(b=g('[data-rest]')){b.outerHTML=more[b.dataset.rest]();return}
  if(b=g('[data-more]')){const c=b.previousElementSibling.classList.toggle('c');b.textContent=c?'اقرأ المزيد':'اختصر';return}
  if(b=g('[data-vote]')){const id=b.dataset.id,s=SEEN[id],v=+b.dataset.vote;if(s)write('votes',id,VOTE[id]?.v===v?null:{v,t:s.x.t,u:s.x.u||'',s:s.x.s||'',k:s.x.k||'',a:s.ctx.a,date:s.ctx.date,at:now()},VOTE).then(ok=>{TS=null;if(ok&&v<0&&VOTE[id])toast('سيتأخر ما يشبهها في المرات القادمة')});return}
  if(b=g('[data-save]')){const id=b.dataset.id,s=SEEN[id];if(!s)return;const on=SAVED[id];const {_n,...x}=s.x;
    write('saved',id,on?null:{x,a:s.ctx.a,date:s.ctx.date,at:now()},SAVED).then(ok=>{if(ok){toast(on?'أُزيلت من محفوظاتك':'حُفظت');if(on&&tab()==='saved')slist()}});return}
  if(b=g('[data-th]'))return things(b);
  if(b=g('[data-nt]'))return toNotion(b);
  if(b=g('[data-rdn]')){const id=b.dataset.rdn;if($('rd').open)$('rdx').click();return mark(id)}
  if(b=g('[data-read]')){const a=b.closest('.it');rdI=a?a.dataset.i:'';return read(b.dataset.read)}
  if(b=g('[data-ask]'))return ask(b.dataset.ask);
  if(b=g('[data-cp]'))return clip(plain(SEEN[b.dataset.id].x),'نُسخت المادة');
  if(b=g('[data-sh]')){const x=SEEN[b.dataset.id].x,f=()=>clip(plain(x),'نُسخت المادة، فالصقها حيث تريد');if(navigator.share)navigator.share({title:x.t,text:x.t,url:x.u||undefined}).catch(e=>{if(e.name!=='AbortError')f()});else f();return}
  if(b=g('[data-copy]'))return clip(b.closest('.prw').querySelector('pre').textContent,'نُسخ البرومبت');
  if(b=g('[data-pre]')){const o=b.closest('.prw').querySelector('pre').classList.toggle('o');b.textContent=o?'اختصره':'اعرضه كاملًا';return}
  if(b=g('[data-re]')){$('up').classList.add('sp');fresh(true).finally(()=>setTimeout(()=>$('up').classList.remove('sp'),600));return}
  if(g('[data-exi]'))return clip(JSON.stringify({ideas:IDEAS}),'نُسخت أفكارك');
  if(b=g('[data-exp]'))return clip(JSON.stringify({saved:SAVED,books:BOOKS,skip:SKIP,votes:VOTE,read:READ,ideas:IDEAS}),'نُسخت محفوظاتك');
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
  if(b=g('[data-mm]')){mo=addM(mo,+b.dataset.mm);mf='';ml=30;money();return}
  if(g('[data-mre]'))return loadM(mo,true);
  if(b=g('[data-mf]')){mf=mf===b.dataset.mf?'':b.dataset.mf;ml=30;for(const c of document.querySelectorAll('.ct'))c.setAttribute('aria-pressed',c.dataset.mf===mf);txs();if(mf)$('t-tx').scrollIntoView();return}
  if(g('[data-mlm]')){ml+=40;txs();return}
  if(b=g('[data-mai]'))return advise(b);
  if(b=g('[data-delb]')){write('books',b.dataset.delb,null,BOOKS);return}
  if(b=g('[data-fa]')){fa=b.dataset.fa;lim=30;archive();return}
  if((b=g('[data-k]'))&&DB){LAST={k:b.dataset.k,at:now()};DB.collection('state').doc('last').set(LAST).catch(()=>{})}
});
document.addEventListener('change',async e=>{
  const iq=e.target.dataset&&e.target.dataset.ist;if(iq&&IDEAS[iq])return write('ideas',iq,{...IDEAS[iq],st:e.target.value},IDEAS);
  const id=e.target.dataset&&e.target.dataset.done;if(id&&BOOKS[id])return write('books',id,{...BOOKS[id],done:e.target.checked},BOOKS);
  if(e.target.id!=='imp'||!e.target.value)return;
  let j;try{j=JSON.parse(e.target.value)}catch(x){toast('النص غير مكتمل. انسخه مرة أخرى.');return}e.target.value='';let n=0;
  for(const [c,o] of [['saved',SAVED],['books',BOOKS],['skip',SKIP],['votes',VOTE],['read',READ],['ideas',IDEAS]])for(const id in j[c]||{})if(!o[id]&&/^[\w-]{1,80}$/.test(id)&&j[c][id]&&await write(c,id,j[c][id],o))n++;
  toast(n?'أُضيف '+n:'كلها موجودة هنا');slist();
});
document.addEventListener('submit',e=>{e.preventDefault();const F=e.target,at=new Date().toISOString();
  if(document.activeElement)document.activeElement.blur();
  if(F.id==='addb'){const i=$('bt'),t=i.value.trim();if(!t)return;i.value='';const id=hash(norm(t));if(BOOKS[id])return toast('الكتاب في قائمتك');JUST[id]=1;write('books',id,{t,at},BOOKS).then(ok=>{if(!ok&&$('bt'))$('bt').value=t});return}
  if(F.dataset.edf){const id=F.dataset.edf,b=BOOKS[id],d=new FormData(F);EDT='';if(b)write('books',id,{...b,i:{...(b.i||{t:b.t}),a:String(d.get('a')).trim(),p:String(d.get('p')).trim()}},BOOKS);return}
  if(F.id==='addi'){const v=$('it').value.trim();if(!v)return;const [t,...d]=v.split('\n');idraft='';$('it').value='';write('ideas',hash(at+v),{t:t.slice(0,300),d:d.join('\n').trim(),at,st:'new'},IDEAS).then(ok=>{if(ok)toast('سُجلت الفكرة');else{idraft=v;ideas()}});return}
  if(F.id==='bud'){const d=new FormData(F),c={};for(const [k,v] of d)if(k.startsWith('c:')&&+v>0)c[k.slice(2)]=+v;write('prefs','budget',{total:+d.get('total')||0,cats:{...Object.fromEntries(Object.entries((BUD.budget||{}).cats||{}).filter(([k])=>!d.has('c:'+k))),...c},at},BUD).then(ok=>ok&&toast('حُفظت الميزانية'))}
});
let qt;document.addEventListener('input',e=>{const v=e.target.value;if(e.target.id==='it')idraft=v;if(e.target.id==='mq'){mq2=v;ml=30;clearTimeout(qt);qt=setTimeout(txs,200)}if(e.target.id==='q'){q=v;lim=30;clearTimeout(qt);qt=setTimeout(results,250)}if(e.target.id==='sq'){sq=v;slist()}if(e.target.id==='pq'){pq=v;pl=16;clearTimeout(qt);qt=setTimeout(()=>plist(),200)}});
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
Promise.all([get('data/flags.json').then(l=>{for(const f of l)FLAG[mk(f.u)]=f.t}),get('data/poems.json').then(o=>{for(const u in o)POEM[mk(u)]=o[u]})].map(p=>p.catch(()=>{}))).then(()=>get('data/index.json')).then(j=>{clearTimeout(slow);IDX=j;route();direct();initDb()}).catch(()=>{clearTimeout(slow);if($('load'))$('load').textContent='تعذّر فتح النشرات. أعد فتح الموقع بعد لحظات.'});
}
