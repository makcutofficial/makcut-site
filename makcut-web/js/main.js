// js/main.js — ใช้ร่วมทุกหน้า

// Gate
(function(){
  if(sessionStorage.getItem('gate-ok')==='1'){
    const g=document.getElementById('gate');
    if(g) g.style.display='none';
  }
})();
function gateLogin(){
  const u=document.getElementById('g-user').value.trim();
  const p=document.getElementById('g-pass').value;
  const err=document.getElementById('gate-err');
  if(u==='987654321'&&p==='admin'){
    sessionStorage.setItem('gate-ok','1');
    const g=document.getElementById('gate');
    if(g) g.style.display='none';
    if(err) err.style.display='none';
  } else {
    if(err) err.style.display='block';
    const pi=document.getElementById('g-pass');
    if(pi){ pi.value=''; pi.focus(); }
  }
}

// Theme
(function(){
  const t=localStorage.getItem('theme');
  const btn=document.getElementById('theme-btn');
  if(t==='dark'){ document.body.classList.add('dark'); if(btn) btn.textContent='☀️'; }
})();
function toggleTheme(){
  const d=document.body.classList.toggle('dark');
  const btn=document.getElementById('theme-btn');
  if(btn) btn.textContent=d?'☀️':'🌙';
  localStorage.setItem('theme',d?'dark':'light');
}

// Lang
let lang=localStorage.getItem('lang')||'th';
function toggleLang(){
  lang=lang==='th'?'en':'th';
  localStorage.setItem('lang',lang);
  const isEN=lang==='en';
  const l=document.getElementById('lang-left');
  const r=document.getElementById('lang-right');
  if(l){ l.className=isEN?'lang-inactive':'lang-active'; }
  if(r){ r.className=isEN?'lang-active':'lang-inactive'; }
  showToast('info',isEN?'Switched to English':'เปลี่ยนเป็นภาษาไทย','');
}

// Toast
function showToast(type,title,msg,dur=4000){
  const icons={success:'✅',error:'❌',info:'ℹ️'};
  const tc=document.getElementById('toast-container');
  if(!tc) return;
  const t=document.createElement('div');
  t.className='toast '+type;
  t.innerHTML='<span class="toast-icon">'+( icons[type]||'💬')+'</span>'
    +'<div><div class="toast-title">'+title+'</div>'
    +(msg?'<div class="toast-msg">'+msg+'</div>':'')+'</div>';
  tc.appendChild(t);
  setTimeout(()=>{ t.classList.add('leaving'); setTimeout(()=>t.remove(),300); },dur);
}

// FAQ accordion
function toggleFaq(btn){
  const item=btn.closest('.faq-item');
  const isOpen=item.classList.contains('open');
  document.querySelectorAll('.faq-item.open').forEach(i=>{ i.classList.remove('open'); i.querySelector('.faq-q').setAttribute('aria-expanded','false'); });
  if(!isOpen){ item.classList.add('open'); btn.setAttribute('aria-expanded','true'); }
}

// Cookie
(function(){
  if(!localStorage.getItem('cookie-consent')){
    setTimeout(()=>{ const b=document.getElementById('cookie-banner'); if(b) b.classList.add('visible'); },1200);
  }
})();
function cookieChoice(accepted){
  localStorage.setItem('cookie-consent',accepted?'accepted':'declined');
  const b=document.getElementById('cookie-banner');
  if(b){ b.style.transform='translateY(100%)'; setTimeout(()=>b.style.display='none',400); }
}