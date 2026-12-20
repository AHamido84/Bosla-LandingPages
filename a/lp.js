/* بوصلة الإنسان — shared motion + tracking for landing pages */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const shot=location.hash==='#shot';
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const CFG=window.BH_CFG={
  site:'https://www.bawsalat-alinsansa.com',
  whatsapp:'https://wa.me/966590555525',
  linkedin:'https://www.linkedin.com/in/khaled-alghamdi-46329a1b1',instagram:'https://www.instagram.com/khalidghamdi_sa',x:'https://x.com/kkgg07',tiktok:'https://www.tiktok.com/@kkgg_07',snapchat:'https://snapchat.com/t/vo88jW9f',
  ...(window.BH_CFG||{})};
if(shot){$$('img[loading=lazy]').forEach(i=>i.loading='eager');document.documentElement.style.scrollBehavior='auto';const c=$('#cur');if(c)c.style.display='none'}

/* links from config */
$$('[data-link]').forEach(a=>{const u=CFG[a.dataset.link];if(u)a.href=u;else a.style.display='none'});
$$('[data-site]').forEach(a=>a.href=CFG.site+(a.dataset.site||'/'));
const cy=$('#cy');if(cy)cy.textContent=new Date().getFullYear();

/* ===== tracking (same keys as the main site) ===== */
window.dataLayer=window.dataLayer||[];
const track=window.bhTrack=(ev,p={})=>{try{window.va&&window.va('event',{name:ev,data:{location:p.location||'',page:location.pathname}});dataLayer.push({event:ev,...p});window.gtag&&gtag('event',ev,p);if(window.fbq&&ev==='form_submit_success')fbq('track','Lead',p)}catch(e){}};
const LS={get:k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const qs=new URLSearchParams(location.search),touch={};
['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid'].forEach(k=>{if(qs.get(k))touch[k]=qs.get(k)});
const now=Date.now();let first=LS.get('bh_first');
if(!first||now-first.ts>30*864e5){first={...touch,referrer:document.referrer||'',landing:location.pathname+location.search,ts:now};LS.set('bh_first',first)}
if(Object.keys(touch).length)LS.set('bh_last',{...touch,referrer:document.referrer||'',landing:location.pathname+location.search,ts:now});
window.bhTouch={first,last:LS.get('bh_last')||first};

/* CTA → register with path/role, keeping UTM */
$$('a[data-role]').forEach(a=>{const u=new URL('register.html',location.href.replace(/[^/]*$/,''));
  u.searchParams.set('role',a.dataset.role);if(a.dataset.path)u.searchParams.set('path',a.dataset.path);
  u.searchParams.set('from',document.body.dataset.lp||location.pathname.replace(/^\//,'').replace(/\.html$/,'')||'home');
  Object.entries(touch).forEach(([k,v])=>u.searchParams.set(k,v));
  a.href=u.pathname+u.search;
  a.addEventListener('click',()=>track('cta_click',{cta_text:a.textContent.trim(),role:a.dataset.role,location:a.closest('section,header,.mbar')?.id||''}))});
$$('a[href*="wa.me/"]').forEach(a=>a.addEventListener('click',()=>track('whatsapp_click',{location:location.pathname})));

/* ===== split words for headings ===== */
$$('[data-split]').forEach(h=>{const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t))f.append(t);else{const s=document.createElement('span');s.className='w';s.textContent=t;f.append(s)}});c.replaceWith(f)}else if(c.nodeType===1&&!c.matches('svg'))walk(c)})};walk(h);
  h.classList.add('split','rvs');h.querySelectorAll('.w').forEach((w,i)=>w.style.transitionDelay=(i*.06)+'s')});

/* ===== reveal + counters ===== */
const count=el=>{const n=+el.dataset.n,t0=performance.now(),D=shot||reduce?0:2000;const f=t=>{const k=D?Math.min(1,(t-t0)/D):1;el.textContent=Math.round(n*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const show=el=>{el.classList.add('in');el.querySelectorAll('[data-n]').forEach(count);if(el.dataset.n)count(el)};
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){show(e.target);io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -5% 0px'}):null;
$$('.rv,.rvs,.pains li,.out,.portrait,[data-count]').forEach(el=>shot||!io?show(el):io.observe(el));

/* ===== compass dial (hero) ===== */
$$('.dial[data-ticks]').forEach(d=>{let h='<circle cx="300" cy="300" r="290" fill="none" stroke="#1D3B42" stroke-opacity=".14"/><circle cx="300" cy="300" r="236" fill="none" stroke="#B57A4A" stroke-opacity=".25"/>';
for(let i=0;i<120;i++){const a=i*3*Math.PI/180,L=i%10===0?20:i%5===0?12:6,r1=288,r2=r1-L;
h+=`<line x1="${300+r1*Math.sin(a)}" y1="${300-r1*Math.cos(a)}" x2="${300+r2*Math.sin(a)}" y2="${300-r2*Math.cos(a)}" stroke="${i%30===0?'#B57A4A':'#1D3B42'}" stroke-opacity="${i%10===0?.55:.22}" stroke-width="${i%10===0?2:1}"/>`;
if(i%10===0&&i%30!==0)h+=`<text x="${300+252*Math.sin(a)}" y="${300-252*Math.cos(a)+4}" text-anchor="middle" font-size="11" fill="#1D3B42" fill-opacity=".4" font-family="sans-serif">${i*3}</text>`}
[['ش',0],['ق',90],['ج',180],['غ',270]].forEach(([t,deg])=>{const a=deg*Math.PI/180;h+=`<text x="${300+252*Math.sin(a)}" y="${300-252*Math.cos(a)+6}" text-anchor="middle" font-size="18" font-weight="700" fill="#B57A4A">${t}</text>`});
d.innerHTML=h});

/* ===== birkman wheel ===== */
const w=$('#wheel');if(w&&window.BH_QUADS){const quads=window.BH_QUADS,cx=260,cy2=260,R=230,r=86,cols=['#1D3B42','#24555C','#2E6F6A','#163036'];
let h=`<circle cx="${cx}" cy="${cy2}" r="${R+18}" fill="none" stroke="#1D3B42" stroke-opacity=".1" stroke-dasharray="2 8"/>`;
quads.forEach((q,i)=>{const a0=(i*90-90+3)*Math.PI/180,a1=(i*90-3)*Math.PI/180,p=(a,rr)=>`${cx+rr*Math.cos(a)} ${cy2+rr*Math.sin(a)}`,mid=(i*90-45)*Math.PI/180,tx=cx+160*Math.cos(mid),ty=cy2+160*Math.sin(mid);
h+=`<g class="q" data-i="${i}" style="transform-origin:${cx}px ${cy2}px" tabindex="0" role="button" aria-label="${q[0]}"><path class="f" d="M${p(a0,r)} L${p(a0,R)} A${R} ${R} 0 0 1 ${p(a1,R)} L${p(a1,r)} A${r} ${r} 0 0 0 ${p(a0,r)}Z" fill="${cols[i]}"/><text x="${tx}" y="${ty+6}" text-anchor="middle">${q[0]}</text></g>`});
h+=`<circle cx="${cx}" cy="${cy2}" r="${r-10}" fill="#F8F8F2" stroke="#B57A4A" stroke-opacity=".5"/><g class="needle" id="needle"><path d="M${cx} ${cy2-66} L${cx+11} ${cy2} L${cx} ${cy2-8} L${cx-11} ${cy2}Z" fill="#B57A4A"/><path d="M${cx} ${cy2+66} L${cx-11} ${cy2} L${cx} ${cy2+8} L${cx+11} ${cy2}Z" fill="#1D3B42" fill-opacity=".35"/></g><circle cx="${cx}" cy="${cy2}" r="6" fill="#1D3B42"/>`;
w.innerHTML=h;const tabs=$('#qtabs');tabs.innerHTML=quads.map((q,i)=>`<button role="tab" data-i="${i}">${q[0]}</button>`).join('');
let cur=-1,auto;const stop=()=>{clearInterval(auto);auto=null};
const sel=i=>{if(i===cur)return;cur=i;$$('.q').forEach(g=>g.classList.toggle('sel',+g.dataset.i===i));
$$('#qtabs button').forEach(b=>{b.classList.toggle('sel',+b.dataset.i===i);b.setAttribute('aria-selected',+b.dataset.i===i)});
$('#needle').style.transform=`rotate(${i*90+45}deg)`;const b=$('#qbox');b.innerHTML=`<h3>${quads[i][0]}</h3><p>${quads[i][1]}</p>`;b.classList.remove('sw');void b.offsetWidth;b.classList.add('sw')};
$$('.q,#qtabs button').forEach(el=>{el.addEventListener('click',()=>{sel(+el.dataset.i);stop()});if(el.classList.contains('q'))el.addEventListener('mouseenter',()=>{sel(+el.dataset.i);stop()});el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sel(+el.dataset.i);stop()}})});
sel(0);if(!reduce&&!shot)auto=setInterval(()=>sel((cur+1)%4),3500)}

/* ===== FAQ ===== */
$$('.fq button').forEach(b=>b.addEventListener('click',()=>{const f=b.parentElement,o=!f.classList.contains('open');$$('.fq').forEach(x=>{x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded','false')});if(o){f.classList.add('open');b.setAttribute('aria-expanded','true')}}));

/* ===== scroll ===== */
const hdr=$('header'),prog=$('#prog'),mbar=$('.mbar'),wa=$('.wa'),rails=$$('.track'),secs=$$('main section[id]');
const onScroll=()=>{const y=scrollY,H=document.documentElement.scrollHeight-innerHeight;
hdr&&hdr.classList.toggle('s',y>30);prog&&(prog.style.transform=`scaleX(${H>0?y/H:0})`);
mbar&&mbar.classList.toggle('show',y>innerHeight*.55&&y<H-300);wa&&wa.classList.toggle('show',y>innerHeight*.6);
rails.forEach(trk=>{const rail=trk.querySelector('.rail');if(!rail)return;const r=trk.getBoundingClientRect();let p=(innerHeight*.75-r.top)/(r.height+innerHeight*.15);if(shot)p=1;p=Math.max(0,Math.min(1,p));
rail.style.setProperty('--p',p);rail.querySelector('i').style.transform=matchMedia('(max-width:980px)').matches?`scaleY(${p})`:`scaleX(${p})`;
const st=trk.querySelectorAll('.step');st.forEach((s,i)=>s.classList.toggle('on',p>=i/(st.length-1)-.02))});
let act='';secs.forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)act=s.id});$$('.links a').forEach(a=>a.classList.toggle('act',a.getAttribute('href')==='#'+act));
$$('[data-par]').forEach(el=>{const r=el.getBoundingClientRect();el.style.transform=`translateY(${(r.top+r.height/2-innerHeight/2)*-(+el.dataset.par)}px)`})};
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

/* ===== pointer effects ===== */
const mark=$('#mark');if(mark&&!reduce)addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;mark.style.transform=`rotateY(${x*14}deg) rotateX(${-y*14}deg) translate(${x*-14}px,${y*-14}px)`});
$$('.tilt').forEach(c=>{c.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;c.style.transform=`perspective(900px) rotateY(${(x-.5)*10}deg) rotateX(${(.5-y)*10}deg) translateY(-6px)`;c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')});c.addEventListener('pointerleave',()=>c.style.transform='')});
const cur=$('#cur');if(cur&&!reduce&&matchMedia('(hover:hover)').matches){let x=0,y=0,tx=0,ty=0;addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;cur.classList.add('on')});
const loop=()=>{x+=(tx-x)*.18;y+=(ty-y)*.18;cur.style.left=x+'px';cur.style.top=y+'px';requestAnimationFrame(loop)};loop();
document.addEventListener('pointerover',e=>{cur.classList.toggle('big',!!e.target.closest('a,button,.q,label'))})}
$$('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.18}px,${(e.clientY-r.top-r.height/2)*.3}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});

/* ===== preloader ===== */
const pre=$('#pre');const start=()=>{document.body.classList.add('ready');pre&&pre.classList.add('go')};
if(!pre||shot||reduce){pre&&(pre.style.display='none');start()}else{let done=false;const go=()=>{if(!done){done=true;setTimeout(start,pre.dataset.fast?300:1100)}};addEventListener('load',go);setTimeout(go,2500)}
})();
