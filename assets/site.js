// Behaviour (v3): phone menu, header that hides on the way down, the phone's lock screen filling with the agents' work,
// statements lighting up while scrolling, the seven in one player, full films with sound on request. No storage, no tracking.
(()=>{
const d=document,root=d.documentElement,DE=root.lang==='de',RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IO='IntersectionObserver' in window;

// phone menu
const mb=d.querySelector('.mbtn'),mn=d.querySelector('.mnu');
if(mb&&mn){
 const shut=()=>{mn.classList.remove('on');mb.setAttribute('aria-expanded','false');mb.textContent=mb.dataset.open;root.classList.remove('lock')};
 window.__menuClose=shut;
 mb.addEventListener('click',()=>{const h=d.querySelector('.hd');if(h)root.style.setProperty('--mtop',Math.max(0,h.getBoundingClientRect().bottom)+'px');const on=mn.classList.toggle('on');mb.setAttribute('aria-expanded',on);mb.textContent=on?mb.dataset.close:mb.dataset.open;root.classList.toggle('lock',on)});
 mn.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
 addEventListener('resize',()=>{if(innerWidth>860)shut()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('on'))shut()});
}

// header: hairline once scrolled; hides on the way down, back on the way up
const hd=d.querySelector('.hd');let lastY=scrollY,tick=false;
const onScroll=()=>{tick=false;const y=scrollY;if(!hd)return;
 hd.classList.toggle('ln',y>8);
 if(!root.classList.contains('lock')){if(y>lastY+6&&y>240)hd.classList.add('up');else if(y<lastY-6||y<240)hd.classList.remove('up')}
 lastY=y;lights()};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
d.addEventListener('focusin',e=>{if(hd&&hd.contains(e.target))hd.classList.remove('up')});

// statements light up as they pass the upper middle of the screen
const lns=[...d.querySelectorAll('.ln')];
function lights(){if(!lns.length)return;const mark=innerHeight*.62;lns.forEach(l=>{const r=l.getBoundingClientRect();l.classList.toggle('on',r.top+r.height*.5<mark)})}
lights();

// the phone: the agents' work arrives one by one, newest on top, at most four on the screen
const ph=d.querySelector('.ph-n');
if(ph){const all=[...ph.children];let k=0,timer=null,vis=false;const MAX=3;
 const show=n=>{n.classList.remove('old','in');void n.offsetWidth;n.classList.add('on','in');ph.prepend(n);
  const on=[...ph.querySelectorAll('.nt.on')];on.slice(MAX).forEach(x=>x.classList.remove('on','in'))};
 const step=()=>{if(!vis)return;
  if(k<all.length){show(all[k]);k++;timer=setTimeout(step,k===1?700:2300)}
  else{timer=setTimeout(()=>{ph.querySelectorAll('.nt.on').forEach(x=>x.classList.add('old'));
   setTimeout(()=>{ph.querySelectorAll('.nt').forEach(x=>x.classList.remove('on','in','old'));k=0;step()},700)},3200)}};
 if(RM){all.slice(0,MAX).forEach(n=>n.classList.add('on'))}
 else if(IO){new IntersectionObserver(es=>es.forEach(e=>{vis=e.isIntersecting;clearTimeout(timer);if(vis)timer=setTimeout(step,k?1200:150)}),{threshold:.25}).observe(ph.closest('.ph'))}
 else all.slice(0,MAX).forEach(n=>n.classList.add('on'));
}

// films: a silent loop loads only when it comes near the screen, poster first; only one plays in the player
const loadPlay=v=>{if(!v.getAttribute('src'))v.src=v.dataset.src;if(!RM)v.play().catch(()=>{})};
const loops=[...d.querySelectorAll('.seven.one video[data-src]')];
if(IO){const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(v.closest('.sf.xp'))return;if(e.isIntersecting)loadPlay(v);else v.pause()}),{rootMargin:'20% 0px',threshold:.01});loops.forEach(v=>io.observe(v))}
else loops.forEach(v=>{v.src=v.dataset.src});

// the seven: tabs switch the pane; when a film ends the next one starts
const pl=d.querySelector('.pl');
if(pl){const tabs=[...pl.querySelectorAll('.tb')],panes=[...pl.querySelectorAll('.pn')];let cur=0,seen=false;
 const vid=i=>panes[i].querySelector('video');
 const prog=i=>panes[i].querySelector('.prog i');
 const pick=(i,focus)=>{if(i===cur&&!panes[i].hidden)return;closeFull(panes[cur].querySelector('.sf'));
  vid(cur).pause();tabs[cur].setAttribute('aria-selected','false');tabs[cur].tabIndex=-1;panes[cur].hidden=true;
  cur=i;tabs[i].setAttribute('aria-selected','true');tabs[i].tabIndex=0;panes[i].hidden=false;panes[i].classList.remove('sw');void panes[i].offsetWidth;panes[i].classList.add('sw');
  if(focus)tabs[i].focus();if(tabs[i].scrollIntoView&&innerWidth<=980)tabs[i].scrollIntoView({block:'nearest',inline:'center',behavior:RM?'auto':'smooth'});
  const v=vid(i);v.currentTime=0;if(seen)loadPlay(v)};
 tabs.forEach((t,i)=>{t.tabIndex=i?-1:0;t.addEventListener('click',()=>pick(i));
  t.addEventListener('keydown',e=>{const n=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(n){e.preventDefault();pick((cur+n+tabs.length)%tabs.length,true)}})});
 panes.forEach((p,i)=>{const v=vid(i),bar=prog(i);
  v.addEventListener('timeupdate',()=>{if(bar&&v.duration&&!p.querySelector('.sf.xp'))bar.style.width=(v.currentTime/v.duration*100)+'%'});
  v.addEventListener('ended',()=>{if(p.querySelector('.sf.xp'))return;if(!p.hidden)pick((i+1)%panes.length)})});
 if(IO){new IntersectionObserver(es=>es.forEach(e=>{seen=e.isIntersecting;const v=vid(cur);if(seen){if(!v.closest('.sf.xp'))loadPlay(v)}else v.pause()}),{threshold:.2}).observe(pl.querySelector('.pns'))}
 else{seen=true;loadPlay(vid(0))}
}

// full film with sound, in place; × or Esc goes back to the silent loop
function closeFull(sf){if(!sf||!sf.classList.contains('xp'))return;const v=sf.querySelector('video');sf.classList.remove('xp');
 const x=sf.querySelector('.xpx');if(x)x.remove();v.pause();v.controls=false;v.muted=true;v.src=v.dataset.src;
 if(!RM)v.play().catch(()=>{})}
function openFull(sf){if(sf.classList.contains('xp'))return;d.querySelectorAll('.sf.xp').forEach(closeFull);
 const v=sf.querySelector('video');sf.classList.add('xp');
 const x=d.createElement('button');x.type='button';x.className='xpx';x.setAttribute('aria-label',DE?'Film schließen':'Close the film');x.textContent='×';sf.appendChild(x);
 v.src=v.dataset.full;v.controls=true;v.muted=false;v.currentTime=0;
 v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
 v.addEventListener('ended',()=>closeFull(sf),{once:true});x.focus({preventScroll:true})}
d.addEventListener('click',e=>{
 const x=e.target.closest('.xpx');if(x){e.preventDefault();closeFull(x.closest('.sf'));return}
 const b=e.target.closest('[data-full]');if(b){e.preventDefault();const sf=b.closest('.pn').querySelector('.sf');openFull(sf);sf.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});return}
 const v=e.target.closest('.sf:not(.xp) video');if(v){e.preventDefault();openFull(v.closest('.sf'))}
});
addEventListener('keydown',e=>{if(e.key==='Escape')d.querySelectorAll('.sf.xp').forEach(closeFull)});
})();
