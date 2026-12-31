/* Add-to-calendar button and event attendance days. No reminders. */
const AT={ar:{add:'أضف لتقويمي',dl:'آخر موعد للتقديم',att:'أيام الحضور',on:'الحضور',note:'الحضور بعد التسجيل أو القبول',g:'تقويم Google',ics:'تقويم الآيفون أو Outlook',legend:'الخط الأزرق تحت اليوم يعني يوم حضور',attT:'حضور',dlT:'آخر موعد',unoff:'الموعد غير رسمي، تأكد من الرابط',close:'إغلاق',comma:'، '},
en:{add:'Add to my calendar',dl:'Application deadline',att:'Event days',on:'Event',note:'Attendance needs registration or acceptance',g:'Google Calendar',ics:'iPhone or Outlook calendar',legend:'A blue line under a day marks an event day',attT:'Attend',dlT:'Deadline',unoff:'Unofficial date, check the link',close:'Close',comma:', '}};
const evOf=v=>{const a=((v||'').match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/g)||[]).map(isoDate).filter(Boolean);return a.length&&a[a.length-1]>=a[0]?[a[0],a[a.length-1]]:null};
const evLive=x=>!!x.ev&&x.left>=0&&Date.parse(x.ev[1])>=today;
const rng=(s,e)=>{const f={day:'numeric',month:'long',year:'numeric'};if(s==e)return dfmt(s,f);const same=s.slice(0,7)==e.slice(0,7),a=dfmt(s,same?{day:'numeric'}:{day:'numeric',month:'long'}),b=dfmt(e,f);return lang=='en'?a+(same?'–':' – ')+b:'من '+a+' إلى '+b};
const evText=x=>evLive(x)?`<span>${AT[lang].on}: ${rng(x.ev[0],x.ev[1])}</span>`:'';
const CALI='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 21H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M16 3v4M8 3v4M4 11h16M16 19h6M19 16v6"/></svg>';
const addBtn=(x,i)=>x.left>=0&&(x.d||evLive(x))?`<button type="button" class="addc" data-add="${DATA.indexOf(x)}" aria-label="${AT[lang].add}" title="${AT[lang].add}">${i===true?CALI:'+ '+AT[lang].add}</button>`:'';
const evDays=()=>{const m={};if(st!='live')return m;DATA.filter(evLive).forEach(x=>{let t=Math.max(Date.parse(x.ev[0]),today);for(let i=0;i<40&&t<=Date.parse(x.ev[1]);i++,t+=864e5){const d=new Date(t).toISOString().slice(0,10);(m[d]=m[d]||[]).push(x)}});return m};
const evItem=x=>{const k=logoOf(x);return `<li><a href="${x.u}" target="_blank" rel="noopener">${k?`<img src="${k}" alt="">`:'<i></i>'}<span><strong><bdi dir="${dirOf(tr(x.n))}">${tr(x.n)}</bdi></strong><span><bdi dir="${dirOf(tr(x.o))}">${tr(x.o)}</bdi></span><small><span>${rng(x.ev[0],x.ev[1])}</span><span>${AT[lang].note}</span></small></span></a>${addBtn(x)}</li>`};
const dayList=(d,a,v)=>{if(!a&&!v)return `<p class="ce">${CT[lang].empty}</p>`;const A=AT[lang];let h=`<h4>${dfmt(d,{weekday:'long',day:'numeric',month:'long'})}<span>${a?nOpp(a.length):''}</span></h4>`;if(a)h+=(v?`<h5>${A.dl}</h5>`:'')+`<ol>${a.map(x=>item(x)).join('')}</ol>`;if(v)h+=`<h5 class="evh">${A.att}</h5><ol>${v.map(evItem).join('')}</ol>`;return h};
const legend=v=>Object.keys(v).some(d=>d.startsWith(cm))?`<p class="evl">${AT[lang].legend}</p>`:'';
const cellExtra=v=>v?`<span class="evn"><bdi>${tr(v[0].o)}</bdi></span>`:'';
const cellLabel=(a,v)=>[a.length?nOpp(a.length):'',v?AT[lang].att:''].filter(Boolean).join(AT[lang].comma);
const plain=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
const ymd=t=>new Date(t).toISOString().slice(0,10).replace(/-/g,'');
const utc=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
const calEvent=(x,k)=>{const A=AT[lang],url=plain(x.u),ev=k=='a';let s,e,timed=false;
if(ev){s=ymd(Date.parse(x.ev[0]));e=ymd(Date.parse(x.ev[1])+864e5)}else if(x.tm){const t=Date.parse(x.tm.replace(' ','T')+':00+03:00');timed=true;s=utc(t-36e5);e=utc(t)}else{s=ymd(Date.parse(x.d));e=ymd(Date.parse(x.d)+864e5)}
const city=x.ci&&!['عن بعد','غير محدد','عدة مدن'].includes(x.ci)?[x.ci,x.co].filter(Boolean).map(v=>plain(lang=='en'&&PLACE[v]||v)).join(A.comma):'';
return{s,e,timed,url,loc:ev?city:'',title:(ev?A.attT:A.dlT)+': '+plain(tr(x.n)),desc:[plain(tr(x.o)),ev?A.note:x.f?A.unoff:'',url].filter(Boolean).join(String.fromCharCode(10)),uid:k+'-'+(ev?x.ev[0]:x.d)+'-'+url.replace(/[^a-z0-9]/gi,'').slice(-40)+'@sauditalenthubs'}};
const gUrl=o=>'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(o.title)+'&dates='+o.s+'/'+o.e+'&details='+encodeURIComponent(o.desc)+(o.loc?'&location='+encodeURIComponent(o.loc):'');
const icsText=o=>{const CR=String.fromCharCode(13,10),f=v=>v.replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),kind=o.timed?'':';VALUE=DATE';
return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Saudi Talent Hubs//Calendar//AR','BEGIN:VEVENT','UID:'+o.uid,'DTSTAMP:'+utc(Date.now()),'DTSTART'+kind+':'+o.s,'DTEND'+kind+':'+o.e,'SUMMARY:'+f(o.title),'DESCRIPTION:'+f(o.desc),o.loc?'LOCATION:'+f(o.loc):'','URL:'+o.url,'END:VEVENT','END:VCALENDAR'].filter(Boolean).map(l=>l.match(/.{1,36}/gu).join(CR+' ')).join(CR)+CR};
const saveIcs=o=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([icsText(o)],{type:'text/calendar;charset=utf-8'}));a.download='saudi-talent-hubs.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3e4)};
let addX=null;
const openAdd=x=>{addX=x;const A=AT[lang],D=$('adlg'),sec=(k,h,when)=>`<section><h3>${h}</h3><p>${when}</p><div class="ab"><a href="${gUrl(calEvent(x,k)).replace(/&/g,'&amp;')}" target="_blank" rel="noopener">${A.g}</a><button type="button" data-ics="${k}">${A.ics}</button></div></section>`;
D.innerHTML=`<div class="cw"><div class="ch"><h2 id="atitle">${A.add}</h2><button type="button" class="cx" data-a="close" aria-label="${A.close}">×</button></div><p class="an"><strong><bdi dir="${dirOf(tr(x.n))}">${tr(x.n)}</bdi></strong><bdi dir="${dirOf(tr(x.o))}">${tr(x.o)}</bdi></p>${x.d?sec('d',A.dl,dfmt(x.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(x.tm?A.comma+L[lang].closes(clock(x.tm,L[lang])):'')):''}${evLive(x)?sec('a',A.att,rng(x.ev[0],x.ev[1])):''}</div>`;
D.showModal()};
document.body.insertAdjacentHTML('beforeend','<dialog id="adlg" class="cdlg adlg" aria-labelledby="atitle"></dialog>');
document.addEventListener('click',e=>{const t=e.target,b=t.closest('[data-add]');if(b)return openAdd(DATA[+b.dataset.add]);const D=$('adlg');if(t==D||t.closest('#adlg [data-a="close"]'))return D.close();const i=t.closest('#adlg [data-ics]');if(i)saveIcs(calEvent(addX,i.dataset.ics))});
document.head.insertAdjacentHTML('beforeend',`<style>
#results li{border-bottom:1px solid var(--line)}#results li>a{border-bottom:0;padding-bottom:.6rem}
.addc{display:inline-flex;align-items:center;min-height:2.75rem;margin:0 0 .75rem;margin-inline-start:5.25rem;padding:0 .9rem;border:1px solid var(--line);border-radius:999px;background:#fff;color:var(--brand);font:inherit;font-size:.875rem;font-weight:600;cursor:pointer}.addc:hover{background:var(--soft)}
@media(max-width:22rem){.addc{margin-inline-start:5rem}}.cdlg li .addc{margin-bottom:.5rem;margin-inline-start:3.25rem}
.cd.ev{box-shadow:inset 0 -4px 0 #17719f}.cd.ev:not(.u){background:#e9f3f9;border-color:#cfe3ef}.cd.ev[aria-pressed=true]{border-color:var(--brand)}.evn{color:#125b81;font-weight:600}
.evl{display:flex;align-items:center;gap:.4rem;margin-top:.5rem;color:var(--mut);font-size:.8125rem}.evl::before{content:"";width:1rem;height:4px;border-radius:2px;background:#17719f}
.cdlg h5{margin:.75rem 0 0;font-size:.9375rem;color:var(--brand)}.cdlg h5.evh{color:#125b81}
.cdlg.adlg{width:min(26rem,100% - 1rem)}.an{margin:.75rem 0;color:var(--mut)}.an strong{display:block;color:var(--ink);line-height:1.5}
.adlg section{margin-top:.75rem;padding-top:.75rem;border-top:1px solid var(--line)}.adlg h3{margin:0;font-size:1rem}.adlg section p{margin:.125rem 0 .6rem}
.ab{display:grid;gap:.5rem}.ab>*{display:flex;align-items:center;justify-content:center;min-height:2.75rem;padding:0 .75rem;border:1px solid var(--brand);border-radius:.75rem;background:#fff;color:var(--brand);font:inherit;font-weight:600;text-decoration:none;cursor:pointer}.ab>a{background:var(--brand);color:#fff}
</style>`);
