(function(){
var d=document,q=function(s,r){return(r||d).querySelector(s)},qa=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
// Events: no cookies, no IDs, nothing paid. Outbound links also carry UTM tags (Whop, Apify, GitHub) and mailto subjects carry [ref:...].
// Each event is queued in window.mvq and sent with navigator.sendBeacon to the free Cloudflare Worker minvaro-events
// (Workers KV counters; see work/web/analytics-events.md). Payload: {event, page, lang, meta}.
window.MV_EV_URL=window.MV_EV_URL||'https://minvaro-events.minvaro-global.workers.dev/e';
window.mvq=window.mvq||[];
function short(v){v=String(v||'');try{if(/^https?:/.test(v)){var u=new URL(v);return(u.hostname+u.pathname).slice(0,80)}}catch(x){}if(v.indexOf('mailto:')===0)return'mailto';return v.slice(0,80)}
// UTM passthrough (2026-12-29, scheme in work/social/utm.md): the landing URL's utm_source/medium/campaign are kept in
// sessionStorage for this visit only (no cookies, no IDs) and sent with every event; Whop links get the same utm_* so Whop
// records the source on checkout. Internal tags (utm_source=minvaro-site) are ignored.
var UTM='',LAND=0;try{var sp=new URLSearchParams(location.search),us=(sp.get('utm_source')||'').toLowerCase();
 if(us&&us!=='minvaro-site'){UTM=[us,sp.get('utm_medium')||'',sp.get('utm_campaign')||''].join('/').toLowerCase().slice(0,90);sessionStorage.setItem('mv_utm',UTM);LAND=1}
 else{UTM=sessionStorage.getItem('mv_utm')||''}}catch(x){}
function ev(n,v){var e={event:n,page:location.pathname,lang:(d.documentElement.lang||'en').toLowerCase(),meta:short(v),utm:UTM};window.mvq.push(e);
 if(window.MV_EV_URL&&navigator.sendBeacon){try{navigator.sendBeacon(window.MV_EV_URL,JSON.stringify(e))}catch(x){}}}
window.mvEv=ev;
if(LAND)ev('pageview','utm-landing');
if(UTM){var up=UTM.split('/');qa('a[href*="whop.com/"]').forEach(function(a){try{var u=new URL(a.href);u.searchParams.set('utm_source',up[0]);u.searchParams.set('utm_medium',up[1]||'');u.searchParams.set('utm_campaign',up[2]||'');a.href=u.toString()}catch(x){}})}
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-ev]');if(a)ev(a.getAttribute('data-ev'),a.getAttribute('href')||'')});
// Table filters
var tb=q('#sig tbody'),f={c:'',d:''};
function apply(){if(!tb)return;var n=0;qa('tr',tb).forEach(function(r){var ok=(!f.c||r.getAttribute('data-c')===f.c)&&(!f.d||(' '+r.getAttribute('data-d')+' ').indexOf(' '+f.d+' ')>-1);r.hidden=!ok;if(ok)n++});var em=q('#sig-empty');if(em)em.hidden=n>0}
qa('#flt .chip').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-f');f[k]=b.getAttribute('data-v');
 qa('#flt .chip[data-f="'+k+'"]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});apply();ev('table-filter',k+':'+(f[k]||'all'))})});
// Lazy refresh of the live table from preview-signals.json (only replaces rows when the file is newer than the page)
function refresh(){if(!tb||!window.fetch)return;fetch('/preview-signals.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null}).then(function(j){
 if(!j||!j.companies||j.generated_at===tb.getAttribute('data-g'))return;var cc={UK:'UK',Brazil:'BR',US:'US',Canada:'CA'},h='';
 j.companies.forEach(function(r){var m=r.department_mix,ds=Object.keys(m).filter(function(k){return m[k]>0}).join(' '),x=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  h+='<tr data-c="'+cc[r.country]+'" data-d="'+ds+'"><td><a href="'+x(r.website)+'" rel="noopener">'+x(r.company)+'</a><span class="emp">'+x(r.employees_estimate)+'</span></td><td><span class="tag">'+cc[r.country]+'</span></td><td class="n"><span class="vel">+'+r.new_roles_7d+' / 7d</span></td><td class="n mono">'+r.total_open+'</td><td class="n vel">'+r.growth_pct+'%</td><td class="mono">'+[m.Engineering,m.Sales,m.Product,m.Other].join(' / ')+'</td><td>'+x(r.ats)+'</td><td><a href="'+x(r.jobs_url)+'" rel="noopener" data-ev="jobs-board">'+x(tb.getAttribute('data-ol')||'Open')+'</a></td></tr>'});
 tb.innerHTML=h;tb.setAttribute('data-g',j.generated_at);apply()}).catch(function(){})}
if(tb){(window.requestIdleCallback||function(c){setTimeout(c,2000)})(refresh)}
// Tabs
var tabs=qa('[role=tab]');tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;q('#'+x.getAttribute('aria-controls')).hidden=!on});ev('deliverable-tab',t.id)})});
// Copy JSON
var cb=q('#copy-json');if(cb)cb.addEventListener('click',function(){var s=q('#json-pre').textContent,lab=cb.textContent,done=function(){cb.textContent=cb.getAttribute('data-ok');setTimeout(function(){cb.textContent=lab},1600)};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(done,function(){fb(s);done()})}else{fb(s);done()}});
function fb(s){var t=d.createElement('textarea');t.value=s;d.body.appendChild(t);t.select();try{d.execCommand('copy')}catch(x){}d.body.removeChild(t)}
var fmt=function(n,dg){return n.toLocaleString('en-US',{minimumFractionDigits:dg||0,maximumFractionDigits:dg||0})};
// ROI: one client pays value / (49*12) years; ratio = value*clients / 588
var rv=q('#roi-v'),rn=q('#roi-n');function roi(){if(!rv)return;var v=+rv.value,n=+rn.value;q('#roi-vo').textContent=fmt(v);q('#roi-no').textContent=n;q('#roi-x').textContent=fmt(v/588,1);q('#roi-n2').textContent=n;q('#roi-r').textContent=fmt(v*n/588,1)+'x'}
if(rv){rv.addEventListener('input',roi);rn.addEventListener('input',roi);rv.addEventListener('change',function(){ev('roi-calc','v')});roi()}
// Affiliate earnings: subscribers * price * 40%
var en=q('#ec-n'),ep=q('#ec-p');function earn(){if(!en)return;var m=+en.value*+ep.value*0.4;q('#ec-no').textContent=en.value;q('#ec-m').textContent='USD '+fmt(m);q('#ec-y').textContent='USD '+fmt(m*12)}
if(en){en.addEventListener('input',earn);ep.addEventListener('change',earn);en.addEventListener('change',function(){ev('earnings-calc','n')});earn()}
})();
