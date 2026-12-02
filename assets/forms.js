// Enquiry form (inline, #fkontakt) and 15-minute call booking (dialog).
// Same backend and same payload shape as the portfolio site (see config.js): POST {type, lang, ans, rows, hp}.
// If the backend cannot be reached, the visitor's own email app opens with the answers (same as the portfolio).
// No cookies, no local storage, no tracking.
(()=>{
const d=document,DE=d.documentElement.lang==='de';
const MAIL='dretagro@gmail.com';
const S=DE?{
 book:'15-Minuten-Gespräch',sending:'Wird gesendet…',loc:'de-DE',
 noSlots:'Gerade sind keine Zeiten frei. Schreiben Sie stattdessen an '+MAIL+' oder nutzen Sie das Formular unten auf der Seite.',
 calFail:'Der Kalender konnte nicht geladen werden. Schreiben Sie an '+MAIL+' oder nutzen Sie das Formular unten auf der Seite.',
 loading:'Freie Zeiten werden geladen…',
 pick:'wählen Sie eine Zeit',about:'beschreiben Sie kurz, worum es geht',name:'geben Sie Ihren Namen an',email:'geben Sie eine gültige E-Mail an',please:'Bitte ',and:' und ',
 taken:'Diese Zeit wurde gerade vergeben. Bitte wählen Sie eine andere.',
 fail:'Das Senden hat nicht geklappt. Stattdessen öffnet sich Ihr E-Mail-Programm mit Ihren Angaben.',
 subjBook:'Gesprächsanfrage',subjProj:'Projektanfrage',thanks:'Danke, ',
 doneBook:(dd,t,e)=>`Ihr Gespräch ist gebucht: ${dd} um ${t} Uhr deutscher Zeit. Die Kalendereinladung ist unterwegs an ${e}.`,
 doneProj:e=>`Ihre Anfrage ist angekommen. Eine Kopie ist unterwegs an ${e}. Ich antworte innerhalb von zwei Werktagen mit Fragen, einem Plan und einem Preis.`,
 lTime:'Zeit',lTopic:'Thema',lName:'Name',lEmail:'E-Mail',lCompany:'Firma',lNeeds:'Bedarf',lAbout:'Beschreibung',german:' (deutsche Zeit)',
 back:'← Zurück',h:'Wählen Sie eine Zeit.',lede:'15 Minuten per Video. Alle Zeiten sind deutsche Zeit. Sie bekommen eine Kalendereinladung per E-Mail.',
 s1:'Zeit wählen',s2:'Worum geht es?',s2p:'Ein paar Worte (optional)',s3:'Wer sind Sie?',ph1:'Ihr Name',ph2:'Ihre E-Mail',ph3:'Firma (optional)',submit:'Gespräch buchen',
 fine:'Ihre Angaben gehen direkt an mich. ',priv:'Datenschutz',ok:'Zurück zur Seite',sent:'Gesendet',again:'Weitere Anfrage schreiben'
}:{
 book:'15-minute call',sending:'Sending…',loc:'en-GB',
 noSlots:'No free times right now. Email '+MAIL+' instead, or use the form at the bottom of the page.',
 calFail:'The calendar could not be loaded. Email '+MAIL+' or use the form at the bottom of the page.',
 loading:'Loading free times…',
 pick:'pick a time',about:'say briefly what it is about',name:'add your name',email:'add a valid email',please:'Please ',and:' and ',
 taken:'That time was just taken. Please pick another one.',
 fail:'Sending did not work. Your email app opens with your details instead.',
 subjBook:'Call request',subjProj:'Project request',thanks:'Thank you, ',
 doneBook:(dd,t,e)=>`Your call is booked for ${dd} at ${t} German time. The calendar invite is on its way to ${e}.`,
 doneProj:e=>`Your enquiry arrived. A copy is on its way to ${e}. I reply within two working days with questions, a plan and a price.`,
 lTime:'Time',lTopic:'Topic',lName:'Name',lEmail:'Email',lCompany:'Company',lNeeds:'Needs',lAbout:'About',german:' (German time)',
 back:'← Back',h:'Pick a time.',lede:'15 minutes by video. All times are German time. You get a calendar invite by email.',
 s1:'Pick a time',s2:'What is it about?',s2p:'A few words (optional)',s3:'Who are you?',ph1:'Your name',ph2:'Your email',ph3:'Company (optional)',submit:'Book the call',
 fine:'Your details go straight to me. ',priv:'Privacy',ok:'Back to the page',sent:'Sent',again:'Write another enquiry'
};
const API=new URLSearchParams(location.search).get('api')??window.PORTFOLIO_API;
const PRIV=(d.querySelector('link[rel=privacy-policy]')||{}).href||'#';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const fmtDay=x=>x.toLocaleDateString(S.loc,{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Berlin'});
const fmtT=x=>x.toLocaleTimeString(S.loc,{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Berlin'});
const val=(f,n)=>{const el=f.elements[n];return el?(el.value||'').trim():''};
const okMail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// ---- shared sender: same request as the portfolio site ----
async function post(type,ans,rows,hp){
 const r=await fetch(API,{method:'POST',body:JSON.stringify({type,lang:DE?'de':'en',ans,rows,hp})});return r.json()}
const mailto=(type,rows)=>{location.href='mailto:'+MAIL+'?subject='+encodeURIComponent(type==='book'?S.subjBook:S.subjProj)+'&body='+encodeURIComponent(rows.map(r=>r[0]+': '+r[1]).join('\n'))};
function mark(f,bad,err){f.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));
 bad.forEach(n=>{const el=f.elements[n];if(el&&el.setAttribute)el.setAttribute('aria-invalid','true')});
 const m=[];if(bad.includes('slot'))m.push(S.pick);if(bad.includes('name'))m.push(S.name);if(bad.includes('email'))m.push(S.email);if(bad.includes('about'))m.push(S.about);
 err.textContent=m.length?S.please+(m.length>1?m.slice(0,-1).join(', ')+S.and+m[m.length-1]:m[0])+'.':'';
 if(bad.length){const first=f.elements[bad[0]];if(first&&first.focus&&bad[0]!=='slot')first.focus()}}
function live(f){f.addEventListener('input',e=>{const t=e.target;if(t.getAttribute&&t.getAttribute('aria-invalid')){
 const n=t.name,v=(t.value||'').trim();if((n==='email'&&okMail(v))||(n!=='email'&&v))t.removeAttribute('aria-invalid')}
 if(!f.querySelector('[aria-invalid]')){const er=f.querySelector('.err');if(er)er.textContent=''}})}

// ---- inline enquiry form ----
const fk=d.getElementById('fkontakt');
if(fk){live(fk);
 fk.addEventListener('submit',async e=>{e.preventDefault();const err=fk.querySelector('.err');
  const name=val(fk,'name'),email=val(fk,'email'),about=val(fk,'about'),need=val(fk,'need'),company=val(fk,'company');
  const bad=[];if(!name)bad.push('name');if(!okMail(email))bad.push('email');if(!about)bad.push('about');
  mark(fk,bad,err);if(bad.length)return;
  const ans={name,email,company,phone:'',budget:'',need:need?[need]:[]};
  const rows=[[S.lNeeds,need],[S.lAbout,about],[S.lName,name],[S.lEmail,email],[S.lCompany,company]].filter(r=>r[1]);
  const btn=fk.querySelector('button[type=submit]'),t=btn.textContent;btn.disabled=true;btn.textContent=S.sending;
  try{const r=await post('project',ans,rows,val(fk,'hp'));
   if(r.ok){const box=fk.closest('.fbox')||fk.parentNode;fk.hidden=true;
    const dn=box.querySelector('.fdone');dn.querySelector('h3').textContent=S.thanks+name.split(' ')[0]+'.';dn.querySelector('p').textContent=S.doneProj(email);dn.hidden=false;dn.focus({preventScroll:true})}
   else{err.textContent=S.fail;mailto('project',rows)}}
  catch(_){err.textContent=S.fail;mailto('project',rows)}
  finally{btn.disabled=false;btn.textContent=t}});
 const again=d.querySelector('.fdone .again');if(again)again.addEventListener('click',()=>{const dn=again.closest('.fdone');dn.hidden=true;fk.reset();fk.hidden=false;fk.elements.name.focus()});
}

// ---- call booking dialog (built here so every page has it) ----
const A=d.createElement('div');A.className='ask';A.id='ask';A.setAttribute('role','dialog');A.setAttribute('aria-modal','true');A.setAttribute('aria-hidden','true');A.setAttribute('aria-label',S.book);
A.innerHTML=`<div class="abar"><div class="wrap"><button type="button" class="cb" id="aback">${S.back}</button><span class="at">${S.book}</span></div></div>
<div class="ain wrap"><form id="fcall" class="af" novalidate><h2>${S.h}</h2><p class="lede">${S.lede}</p>
<fieldset><legend>${S.s1}</legend><div class="slots" id="slots"><p class="wait">${S.loading}</p></div></fieldset>
<fieldset><legend>${S.s2}</legend><input name="topic" placeholder="${S.s2p}" aria-label="${S.s2}"></fieldset>
<fieldset><legend>${S.s3}</legend><div class="two"><input name="name" placeholder="${S.ph1}" autocomplete="name" aria-label="${S.ph1}"><input name="email" type="email" placeholder="${S.ph2}" autocomplete="email" aria-label="${S.ph2}"><input name="company" placeholder="${S.ph3}" autocomplete="organization" aria-label="${S.ph3}"></div></fieldset>
<input class="hp" name="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="send"><button type="submit" class="btn">${S.submit}</button><p class="err" aria-live="polite"></p><p class="fine">${S.fine}<a href="${esc(PRIV)}">${S.priv}</a></p></div></form>
<div class="done" id="adone" hidden tabindex="-1"><p class="eyb">${S.sent}</p><h2 id="adh"></h2><p class="lede" id="adp"></p><button type="button" class="btn" id="aok">${S.ok}</button></div></div>`;
d.body.appendChild(A);
const fc=A.querySelector('#fcall'),dn=A.querySelector('#adone');let slots=null,back=null;live(fc);
const bg=()=>[...d.body.children].filter(e=>e!==A&&e.tagName!=='SCRIPT');
function loadSlots(){if(slots)return;const box=A.querySelector('#slots');
 const fill=list=>{slots=list;if(!list.length){box.innerHTML='<p class="wait">'+S.noSlots+'</p>';return}
  const by={};list.slice(0,40).forEach(s=>{const x=new Date(s),k=fmtDay(x);(by[k]=by[k]||[]).push(s)});
  box.innerHTML=Object.entries(by).slice(0,5).map(([k,v])=>`<div class="day"><b>${esc(k)}</b><div class="opts">${v.map(s=>`<label class="opt"><input type="radio" name="slot" value="${esc(s)}"><span>${fmtT(new Date(s))}</span></label>`).join('')}</div></div>`).join('')};
 fetch(API+(API.includes('?')?'&':'?')+'a=slots').then(r=>r.json()).then(x=>fill(x.ok?x.slots:[])).catch(()=>{box.innerHTML='<p class="wait">'+S.calFail+'</p>'})}
function openAsk(){back=d.activeElement;bg().forEach(e=>e.inert=true);fc.hidden=false;dn.hidden=true;A.scrollTop=0;
 A.classList.add('on');A.setAttribute('aria-hidden','false');d.documentElement.classList.add('lock');loadSlots();
 setTimeout(()=>A.querySelector('#aback').focus({preventScroll:true}),30)}
function closeAsk(){if(!A.classList.contains('on'))return;A.classList.remove('on');A.setAttribute('aria-hidden','true');d.documentElement.classList.remove('lock');bg().forEach(e=>e.inert=false);if(back&&back.focus)back.focus({preventScroll:true})}
window.__ask=openAsk;
d.addEventListener('click',e=>{const b=e.target.closest('[data-ask]');if(b){e.preventDefault();const m=d.querySelector('.mnu.on');if(m&&window.__menuClose)window.__menuClose();openAsk()}});
A.querySelector('#aback').onclick=closeAsk;A.querySelector('#aok').onclick=closeAsk;
addEventListener('keydown',e=>{if(e.key==='Escape'&&A.classList.contains('on'))closeAsk()});
fc.addEventListener('submit',async e=>{e.preventDefault();const err=fc.querySelector('.err');
 const name=val(fc,'name'),email=val(fc,'email'),sl=(fc.querySelector('input[name=slot]:checked')||{}).value;
 const bad=[];if(!sl)bad.push('slot');if(!name)bad.push('name');if(!okMail(email))bad.push('email');mark(fc,bad,err);if(bad.length)return;
 const ans={name,email,company:val(fc,'company'),slot:sl,topic:val(fc,'topic')};
 const rows=[[S.lTime,fmtDay(new Date(sl))+', '+fmtT(new Date(sl))+S.german],[S.lTopic,ans.topic],[S.lName,name],[S.lEmail,email],[S.lCompany,ans.company]].filter(r=>r[1]);
 const btn=fc.querySelector('button[type=submit]'),t=btn.textContent;btn.disabled=true;btn.textContent=S.sending;
 try{const r=await post('book',ans,rows,val(fc,'hp'));
  if(r.ok){fc.hidden=true;dn.hidden=false;A.scrollTop=0;A.querySelector('#adh').textContent=S.thanks+name.split(' ')[0]+'.';A.querySelector('#adp').textContent=S.doneBook(fmtDay(new Date(sl)),fmtT(new Date(sl)),email);dn.focus({preventScroll:true})}
  else if(r.error==='taken'){slots=null;loadSlots();err.textContent=S.taken}else{err.textContent=S.fail;mailto('book',rows)}}
 catch(_){err.textContent=S.fail;mailto('book',rows)}
 finally{btn.disabled=false;btn.textContent=t}});
})();
