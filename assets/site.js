// Small behaviour only: phone menu, header that tucks away on the way down, films that load when visible,
// and the film player (click = the full film with sound, × = back to the silent loop). No storage, no tracking.
(()=>{
const d=document,root=d.documentElement,DE=root.lang==='de',RM=matchMedia('(prefers-reduced-motion:reduce)').matches;

// phone menu
const mb=d.querySelector('.mbtn'),mn=d.querySelector('.mnu');
if(mb&&mn){
 const shut=()=>{mn.classList.remove('on');mb.setAttribute('aria-expanded','false');mb.textContent=mb.dataset.open;root.classList.remove('lock')};
 window.__menuClose=shut;
 mb.addEventListener('click',()=>{const h=d.querySelector('.hd');if(h)root.style.setProperty('--mtop',Math.max(0,h.getBoundingClientRect().bottom)+'px');const on=mn.classList.toggle('on');mb.setAttribute('aria-expanded',on);mb.textContent=on?mb.dataset.close:mb.dataset.open;root.classList.toggle('lock',on)});
 mn.addEventListener('click',e=>{if(e.target.closest('a'))shut()});
 addEventListener('resize',()=>{if(innerWidth>900)shut()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&mn.classList.contains('on'))shut()});
}

// header tucks away on the way down and comes back on the way up
const hd=d.querySelector('.hd');let ly=scrollY,tick=0;
addEventListener('scroll',()=>{if(tick)return;tick=requestAnimationFrame(()=>{tick=0;const y=scrollY;
 if(hd){if(y>240&&y>ly+4&&!root.classList.contains('lock'))hd.classList.add('up');else if(y<ly-4||y<240)hd.classList.remove('up')}ly=y})},{passive:true});
// a link to a section brings the header back so it never covers a heading
addEventListener('hashchange',()=>hd&&hd.classList.remove('up'));

// films: the silent loop loads only when it comes near the screen, poster first
const loops=[...d.querySelectorAll('video[data-src]')];
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(v.closest('.film.xp'))return;
  if(e.isIntersecting){if(!v.getAttribute('src'))v.src=v.dataset.src;if(!RM)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'30% 0px 30% 0px',threshold:.01});
 loops.forEach(v=>io.observe(v));
}else loops.forEach(v=>{v.src=v.dataset.src});

// film player
const close=f=>{const v=f.querySelector('video');f.classList.remove('xp');const x=f.querySelector('.xpx');if(x)x.remove();
 if(v){v.pause();v.controls=false;v.muted=true;v.loop=true;v.src=v.dataset.src;if(!RM)v.play().catch(()=>{})}
 const b=f.querySelector('.play');if(b)b.focus({preventScroll:true})};
const open=f=>{if(f.classList.contains('xp'))return;d.querySelectorAll('.film.xp').forEach(close);
 const v=f.querySelector('video');f.classList.add('xp');
 const x=d.createElement('button');x.type='button';x.className='xpx';x.setAttribute('aria-label',DE?'Film schließen':'Close the film');x.textContent='×';f.appendChild(x);
 v.src=v.dataset.full;v.loop=false;v.controls=true;v.muted=false;v.currentTime=0;
 v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});
 v.addEventListener('ended',()=>close(f),{once:true});
 x.focus({preventScroll:true})};
d.addEventListener('click',e=>{
 const x=e.target.closest('.xpx');if(x){e.preventDefault();close(x.closest('.film'));return}
 const p=e.target.closest('.film .play');if(p){e.preventDefault();open(p.closest('.film'));return}
 // a click on the silent loop itself also starts the full film (as on the portfolio); once playing, the video's own controls take over
 const v=e.target.closest('.film:not(.xp) video');if(v){e.preventDefault();open(v.closest('.film'))}
});
addEventListener('keydown',e=>{if(e.key==='Escape')d.querySelectorAll('.film.xp').forEach(close)});
})();
