(()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],up=document.body.dataset.up;
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
// menu
const nav=$('#nav'),mb=$('#openMenu');mb.onclick=()=>mb.setAttribute('aria-expanded',nav.classList.toggle('open'));
// search
const box=$('#searchBox'),q=$('#q'),hits=$('#hits');
const open=()=>{box.showModal();q.focus();run()};$('#openSearch').onclick=open;$$('[data-search]').forEach(b=>b.onclick=open);
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();open()}});
box.addEventListener('click',e=>{if(e.target===box||e.target.closest('#hits a'))box.close()});
function run(){const ws=q.value.toLowerCase().split(/\s+/).filter(w=>w&&!/^(gta|vi|6|the|a|in|how|to|do|i)$/.test(w));hits.replaceChildren();
 if(!ws.length)return;
 const r=(window.SEARCH||[]).map(e=>{const t=e[0].toLowerCase(),all=(t+' '+e[1]+' '+e[3]).toLowerCase();return ws.every(w=>all.includes(w))?[ws.reduce((s,w)=>s+(t.startsWith(w)?4:t.includes(w)?3:1),0),e]:null}).filter(Boolean).sort((a,b)=>b[0]-a[0]).slice(0,12);
 if(!r.length){const p=document.createElement('p');p.textContent='Nothing matches. Try one word, like a place or a car name.';hits.append(p);return}
 r.forEach(([,e])=>{const a=document.createElement('a');a.href=up+e[2];[['b',e[0]],['i',e[1]],['span',e[3]]].forEach(([t,x])=>{const n=document.createElement(t);n.textContent=x;a.append(n)});hits.append(a)})}
q.oninput=run;$('form',box).onsubmit=e=>{if(e.submitter&&e.submitter.tagName==='BUTTON'&&document.activeElement===q){const a=$('a',hits);if(a){e.preventDefault();location.href=a.href;box.close()}}};
// filter + sort lists
$$('[data-list]').forEach(l=>{const items=$$('[data-f]:not(button)',l),inp=$('.filter',l),cnt=$('.count',l),ch=$$('.chips button',l),sel=$('.sort select',l);let f='';
 const go=()=>{const s=(inp?.value||'').toLowerCase();let n=0;items.forEach(i=>{const ok=(!f||i.dataset.f.includes(f))&&i.textContent.toLowerCase().includes(s);i.hidden=!ok;n+=ok&&!i.matches('.sub')});
  $$('.qa',l).forEach(g=>g.hidden=!$$('details',g).some(d=>!d.hidden));cnt.textContent=n?`Showing ${n} of ${items.filter(i=>!i.matches('.sub')).length}`:'Nothing matches. Clear the filter to see everything.'};
 inp&&(inp.oninput=go);ch.forEach(b=>b.onclick=()=>{f=b.dataset.f;ch.forEach(x=>x.setAttribute('aria-pressed',x===b));go()});
 sel&&(sel.onchange=()=>{const v=sel.value;[...items].sort((a,b)=>v==='speed'?b.dataset.speed-a.dataset.speed:v==='name'?a.dataset.name.localeCompare(b.dataset.name):0).forEach(i=>i.parentNode.append(i))});go()});
// PS5 / Xbox
const pads=$$('[data-pad]'),pad=v=>{document.body.classList.toggle('xbox',v==='xb');pads.forEach(b=>b.setAttribute('aria-pressed',b.dataset.pad===v));store.set('vcs-pad',v)};
if(pads.length){pads.forEach(b=>b.onclick=()=>pad(b.dataset.pad));pad(store.get('vcs-pad')||'ps')}
// tick-off lists
$$('[data-ticks]').forEach(l=>{const k='vcs-ticks-'+l.dataset.ticks;let sv={};try{sv=JSON.parse(store.get(k))||{}}catch{}
 const ins=$$('.ticks input',l),bar=$('progress',l),num=i=>i.type==='number'?Math.floor(Math.min(Math.max(+i.value||0,0),+i.dataset.t)):+i.checked;
 const upd=()=>{let n=0;const o={};ins.forEach(i=>{const v=num(i);n+=v;if(v)o[i.id]=v});$$('.tk',l).forEach(t=>t.classList.toggle('ok',$$('input',t).every(i=>num(i)==(i.dataset.t||1))));$('.tn',l).textContent=n;bar.value=n;store.set(k,JSON.stringify(o))};
 ins.forEach(i=>{if(i.type==='number'){i.value=sv[i.id]||0;i.oninput=upd;i.onblur=()=>i.value=num(i)}else{i.checked=!!sv[i.id];i.onchange=upd}});
 $('.hidef input',l).onchange=e=>l.classList.toggle('hideok',e.target.checked);
 $('.treset',l).onclick=()=>{if(confirm('Clear your ticks on this page?')){ins.forEach(i=>i.type==='number'?i.value=0:i.checked=false);upd()}};upd()});
// checklist
const form=$('#check');if(form){let sv={};try{sv=JSON.parse(store.get('vcs-check'))||{}}catch{}
 const ins=$$('input',form),val=i=>Math.min(Math.max(+i.value||0,0),+i.dataset.t);
 const upd=()=>{let s=0;ins.forEach(i=>{const r=val(i)/i.dataset.t;s+=r*i.dataset.w;i.parentNode.classList.toggle('ok',r===1);sv[i.id]=val(i)});const p=Math.floor(s+1e-6);$('#pct').textContent=p+'%';$('#bar').value=p;store.set('vcs-check',JSON.stringify(sv))};
 ins.forEach(i=>{i.value=sv[i.id]||0;i.oninput=upd;i.onblur=()=>i.value=val(i);$('button',i.parentNode).onclick=()=>{i.value=val(i)==i.dataset.t?0:i.dataset.t;upd()}});
 form.onsubmit=e=>e.preventDefault();$('#reset').onclick=()=>{if(confirm('Clear all your checklist progress?')){ins.forEach(i=>i.value=0);upd()}};upd()}
})();
