(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],box=$('#map'),app=$('#mapapp'),wrap=$('#pins'),small=matchMedia('(max-width:820px)'),off=()=>app.classList.contains('side')&&!small.matches?$('#mside').offsetWidth:0,art=$('#art'),D=JSON.parse($('#mapdata').textContent),[W,H]=D.size,card=$('#card');
const memo={},load=k=>{if(memo[k])return memo[k];try{return memo[k]=JSON.parse(localStorage.getItem('vcs-ticks-'+k))||{}}catch{return memo[k]={}}},save=(k,o)=>{memo[k]=o;try{localStorage.setItem('vcs-ticks-'+k,JSON.stringify(o))}catch{}};
let k=1,x=0,y=0,min=.3,raf=0;const MAX=9,pins=D.pins.map(p=>{const b=document.createElement('button');b.type='button';b.className='pin '+p.c;b.innerHTML=`<svg class="ic" aria-hidden="true"><use href="#i-${p.c.slice(2)}"/></svg>`;b.setAttribute('aria-label',p.n);b.title=p.n;b.onclick=()=>pick(p);wrap.append(b);return Object.assign(p,{b})}),
labs=D.labels.map(([n,lx,ly,t])=>{const s=document.createElement('span');s.className='lab t'+t;s.textContent=n;s.setAttribute('aria-hidden','true');wrap.append(s);return{s,x:lx,y:ly,t}});
const ids=p=>p.w?p.w.map(w=>p.id+'-'+w.toLowerCase()):[p.id],found=p=>p.k&&ids(p).every(i=>load(p.k)[i]);
// real in-game map pictures, only the ones on screen; 1 = zoomed out with thicker roads
const shots=$('#shots'),TS=D.tiles||{},tiles={};let tm=0;
const shoot=()=>{tm=0;const c=app.classList.contains('night')?'n':'d',bw=box.clientWidth,bh=box.clientHeight,lv=k<1.5?[1]:k*Math.min(devicePixelRatio||1,2)>2.6?[2,8]:[2];
 Object.values(tiles).forEach(i=>i.hidden=i.dataset.c!==c||(k>=1.5&&i.dataset.z==='1'&&!Object.values(tiles).some(j=>j.dataset.c===c&&j.dataset.z==='2'&&j.classList.contains('in')))||(k<1.5&&i.dataset.z!=='1'));
 lv.forEach(z=>{const s=1010/Math.max(z,2);((TS[c]||{})[z]||[]).forEach(([a,b])=>{const X=x+a*s*k,Y=y+b*s*k,id=c+z+'-'+a+'-'+b;if(tiles[id]||X>bw+80||Y>bh+80||X+s*k<-80||Y+s*k<-80)return;const i=new Image;i.alt='';i.draggable=false;i.dataset.c=c;i.dataset.z=z;i.decoding='sync';i.style.cssText=`left:${a*s}px;top:${b*s}px;width:${s}px;z-index:${z}`;i.onload=()=>{i.classList.add('in');tm||(tm=setTimeout(shoot,300))};i.onerror=()=>{i.remove();delete tiles[id]};i.src='assets/map/'+id+'.webp';tiles[id]=i;shots.append(i)})})};
const draw=()=>{raf=0;const bw=box.clientWidth,bh=box.clientHeight,mx=bw*.5,my=bh*.5;x=Math.min(mx,Math.max(bw-mx-W*k,x));y=Math.min(my,Math.max(bh-my-H*k,y));
 art.style.transform=`translate(${x}px,${y}px) scale(${k})`;shots.style.transform=art.style.transform;tm||(tm=setTimeout(shoot,90));box.classList.toggle('far',k<1.5);box.classList.toggle('near',k>=1.9);
 pins.forEach(p=>p.b.style.transform=`translate(${x+p.x*k}px,${y+p.y*k}px) translate(-50%,-50%)`);labs.forEach(l=>l.s.style.transform=`translate(${x+l.x*k}px,${y+l.y*k}px) translate(-50%,-50%)`)},
go=()=>{raf||(raf=requestAnimationFrame(draw))},zoom=(f,cx=(off()+box.clientWidth)/2,cy=box.clientHeight/2)=>{const n=Math.min(MAX,Math.max(min,k*f));x=cx-(cx-x)*n/k;y=cy-(cy-y)*n/k;k=n;go()},
centre=(px,py,n)=>{k=Math.min(MAX,Math.max(min,n));x=(off()+box.clientWidth)/2-px*k;y=box.clientHeight/2-py*k;go()},
fit=()=>{min=Math.min((box.clientWidth-off())/W,box.clientHeight/H)*.98;centre(W/2,H/2,min)};
// what is shown
const cats=$$('.mc'),groups=$$('[data-g]'),q=$('#mq'),hide=$('#mhide'),all=$('#mall'),cnt=$('#mcount'),on=b=>b.getAttribute('aria-pressed')==='true',set=(b,v)=>b.setAttribute('aria-pressed',v),mine=b=>$$('.mc',b.closest('.mg'));
const show=()=>{const sel=new Set(cats.filter(on).map(b=>b.dataset.c)),s=q.value.trim().toLowerCase();let n=0,last;pins.forEach(p=>{const f=found(p),ok=sel.has(p.c)&&(!s||(p.n+' '+p.l+' '+p.t).toLowerCase().includes(s))&&!(on(hide)&&f);p.b.hidden=!ok;p.b.classList.toggle('ok',!!f);if(ok){n++;last=p}});
 $$('[data-n]').forEach(e=>{const a=pins.filter(p=>p.c===e.dataset.n);e.textContent=(a[0]&&a[0].k?a.filter(found).length+'/':'')+a.length});groups.forEach(g=>set(g,mine(g).some(on)));all.textContent=cats.some(on)?'Hide all':'Show all';$$('.mr li button').forEach(b=>b.classList.toggle('ok',!!found(pins[b.dataset.i])));
 cnt.textContent=n?`Showing ${n} of ${pins.length}`:'Nothing matches';return n===1?last:null};
cats.forEach(b=>b.onclick=()=>{set(b,!on(b));show()});groups.forEach(g=>g.onclick=()=>{const v=!on(g);mine(g).forEach(b=>set(b,v));show()});all.onclick=()=>{const v=!cats.some(on);cats.forEach(b=>set(b,v));show()};hide.onclick=()=>{set(hide,!on(hide));show()};
$$('.chev').forEach(c=>c.onclick=()=>{const u=c.nextElementSibling,v=u.hidden;u.hidden=!v;c.setAttribute('aria-expanded',v);if(v&&!u.children.length){pins.forEach((p,i)=>{if(p.c!==c.dataset.l)return;const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.i=i;b.textContent=(p.c==='c-watches'?p.l.split(' ').pop()+'. ':'')+p.n;b.onclick=()=>{set(cats.find(x=>x.dataset.c===p.c),true);show();if(small.matches)side(false);open([p],true)};l.append(b);u.append(l)});show()}});
q.oninput=()=>{if(q.value&&!cats.some(on))cats.forEach(b=>set(b,true));show()};q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const p=show()||pins.find(p=>!p.b.hidden);if(p&&q.value.trim())open([p],true)}};
const side=v=>{app.classList.toggle('side',v);$('#sopen').setAttribute('aria-expanded',v);$('#mside').inert=!v;min=Math.min((box.clientWidth-off())/W,box.clientHeight/H)*.98;k=Math.max(k,min);go()};$('#sclose').onclick=()=>{side(false);$('#sopen').focus()};$('#sopen').onclick=()=>{side(true);$('#sclose').focus()};
const day=v=>{app.classList.toggle('night',!v);$('#zday').textContent=v?'Day':'Night';shoot()};let isDay=true;$('#zday').onclick=()=>day(isDay=!isDay);
$('#zfull').onclick=()=>document.fullscreenElement?document.exitFullscreen():app.requestFullscreen&&app.requestFullscreen().catch(()=>{});
// card
const NEAR=[['c-spray',"Pay 'n' Spray"],['c-garage','Garage'],['c-spots','Robbery spot']],goto=p=>{set(cats.find(b=>b.dataset.c===p.c),true);if(on(hide)&&found(p))set(hide,false);if(q.value){q.value=''}show();open([p],true);$('#shut').focus()},
near=ps=>NEAR.map(([c,l])=>{let m,d=1e9;pins.forEach(p=>{if(p.c!==c||ps.includes(p))return;const e=Math.hypot(p.x-ps[0].x,p.y-ps[0].y);if(e<d){d=e;m=p}});return m&&[l,m]}).filter(Boolean),
focus=v=>wrap.classList.toggle('focus',v);
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
// our TikToks: the cover opens the video on TikTok (their player inside the box kept failing with "too many requests", 23 Dec 2026)
const tok=([id,t])=>{const w=el('div','tok'),b=el('a'),i=el('img'),s=el('span','',t);b.href='https://www.tiktok.com/@vicecityspots/video/'+id;b.target='_blank';b.rel='noopener';i.src='assets/img/tok/'+id+'.webp';i.alt='';i.width=72;i.height=96;s.append(el('small','','Watch on TikTok'));b.append(i,s);w.append(b);return w};
function open(ps,move){const seen=new Set;pins.forEach(p=>p.b.classList.toggle('on',ps.includes(p)));const body=$('div',card);body.replaceChildren();
 ps.forEach(p=>{const a=el('article');a.append(el('h2','',p.n),el('p','kind '+p.c,p.l+(p.b2?', '+p.b2:'')));if(p.code)a.append(el('span','plate',p.code));a.append(el('p','',p.t));if(p.z)a.append(el('p','rough',p.z));
  (p.v||[]).forEach(v=>{if(!seen.has(v[0])){seen.add(v[0]);a.append(tok(v))}});
  if(p.k){const r=el('p','got');(p.w||[/^c-(spots|watches|under|books|swaps|mural|flam)$/.test(p.c)?'Found it':'Done']).forEach((w,i)=>{const l=el('label'),c=el('input');c.type='checkbox';const id=ids(p)[i];c.checked=!!load(p.k)[id];c.onchange=()=>{const o=load(p.k);if(c.checked)o[id]=1;else delete o[id];save(p.k,o);show()};l.append(c,w);r.append(l)});a.append(r)}
  const h=el('a','','Open in the list');h.href=p.h;a.append(h);body.append(a)});
 const nr=near(ps),n=el('div','near');n.append(el('h3','','Nearest, in a straight line'));const u=el('ul');nr.forEach(([l,p])=>{const i=el('li'),b=el('button','',p.n.startsWith(l+', ')?p.n.slice(l.length+2):p.n);b.type='button';b.onclick=()=>goto(p);i.append(el('span','',l),b);u.append(i)});n.append(u);
 const f=el('div','cbtn'),sh=el('button','','Share this spot'),al=el('button','','Show all pins');sh.type=al.type='button';al.onclick=()=>{focus(false);al.hidden=true;$('#shut').focus()};
 sh.onclick=async()=>{const url=location.href.split('#')[0]+'#'+ps[0].id;try{await navigator.clipboard.writeText(url);sh.textContent='Link copied'}catch{const i=el('input');i.readOnly=true;i.value=url;i.setAttribute('aria-label','Link to this spot');sh.replaceWith(i);i.focus();i.select();return}setTimeout(()=>sh.textContent='Share this spot',2000)};
 sh.setAttribute('aria-live','polite');f.append(sh,al);body.append(f,n);pins.forEach(p=>p.b.classList.toggle('nr',nr.some(m=>m[1]===p)));focus(true);
 card.hidden=false;body.scrollTop=0;history.replaceState(null,'','#'+ps[0].id);if(move){centre(ps[0].x,ps[0].y,Math.max(k,3));if(small.matches)y-=box.clientHeight*.2}}
function pick(p){const n=pins.filter(o=>!o.b.hidden&&Math.hypot(o.x-p.x,o.y-p.y)*k<13),r=Math.max(...n.map(o=>Math.hypot(o.x-p.x,o.y-p.y)));if(n.length>1&&r*MAX>=13&&k<MAX*.95)centre(p.x,p.y,Math.min(MAX,Math.max(k*2.2,1.5)));else open([p,...n.filter(o=>o!==p)])}
const shut=()=>{card.hidden=true;focus(false);pins.forEach(p=>p.b.classList.remove('on'));history.replaceState(null,'',location.pathname)};$('#shut').onclick=shut;
// moving around
const pt=new Map();let drag=0;const loc=e=>{const r=box.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
box.addEventListener('pointerdown',e=>{if(e.target.closest('.zoom,#card'))return;pt.set(e.pointerId,loc(e));drag=0});
addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const a=pt.get(e.pointerId),b=loc(e);if(pt.size===2){const o=[...pt].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(b[0]-o[0],b[1]-o[1]);x+=(b[0]-a[0])/2;y+=(b[1]-a[1])/2;d0&&zoom(d1/d0,(b[0]+o[0])/2,(b[1]+o[1])/2);drag=9}else{x+=b[0]-a[0];y+=b[1]-a[1];drag+=Math.hypot(b[0]-a[0],b[1]-a[1]);go()}pt.set(e.pointerId,b)});
['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>pt.delete(e.pointerId)));
box.addEventListener('click',e=>{if(drag>6){e.stopPropagation();e.preventDefault();drag=0}},true);
box.addEventListener('wheel',e=>{if(e.target.closest('#card'))return;e.preventDefault();zoom(Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)),...loc(e))},{passive:false});
box.addEventListener('dblclick',e=>{if(!e.target.closest('button,#card'))zoom(1.8,...loc(e))});
box.addEventListener('keydown',e=>{if(e.target!==box)return;const s=70,m={ArrowLeft:[s,0],ArrowRight:[-s,0],ArrowUp:[0,s],ArrowDown:[0,-s]}[e.key];if(m){x+=m[0];y+=m[1];go()}else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4);else return;e.preventDefault()});
addEventListener('storage',()=>{for(const i in memo)delete memo[i];show()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)shut()});
$('#zin').onclick=()=>zoom(1.6);$('#zout').onclick=()=>zoom(1/1.6);$('#zall').onclick=fit;
const jump=()=>{const p=pins.find(p=>'#'+p.id===location.hash);if(p){const b=cats.find(b=>b.dataset.c===p.c);set(b,true);show();open([p],true);return}const c=cats.find(b=>'#'+b.dataset.c===location.hash);if(c){if(!card.hidden)shut();cats.forEach(b=>set(b,b===c));show();const a=pins.filter(p=>p.c===c.dataset.c),X=a.map(p=>p.x),Y=a.map(p=>p.y),x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);centre((x0+x1)/2,(y0+y1)/2,Math.min((box.clientWidth-off()-70)/Math.max(x1-x0,60),(box.clientHeight-90)/Math.max(y1-y0,60)))}};
let lw=0;new ResizeObserver(()=>{const w=box.clientWidth;if(!lw)return;if(w!==lw){lw=w;min=Math.min((w-off())/W,box.clientHeight/H)*.98;k=Math.max(k,min);go()}}).observe(box);
side(!small.matches);fit();lw=box.clientWidth;show();jump();addEventListener('hashchange',jump)})();
