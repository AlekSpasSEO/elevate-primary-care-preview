'use strict';
const $ = sel => document.querySelector(sel);
// An approved same-origin export can replace this dated snapshot. No third-party keys in the browser.
async function reviewSnapshot(){
  const response=await fetch('ratings.json',{cache:'no-cache',credentials:'omit'});
  if(!response.ok)return;
  const {checked,stars5to1}=await response.json();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(checked)||checked<'2026-12-16')return;
  const date=new Date(checked+'T12:00:00Z');
  if(!Number.isFinite(date.getTime()))return;
  const offices=['glendale','burbank','la-canada'].map(key=>{
    const values=stars5to1[key];
    if(values?.length!==5||!values.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid distribution');
    const count=values.reduce((a,b)=>a+b,0);
    if(!count)throw Error('No review sample');
    const points=values.reduce((s,x,i)=>s+x*(5-i),0);
    return {key,count,points};
  });
  let total=0,sum=0;
  for(const {key,count,points} of offices){
    const el=$('#office-'+key+' .score');
    el.querySelector('b').textContent=(points/count).toFixed(1);
    el.lastChild.textContent=' · '+count.toLocaleString('en-US')+' Google reviews ↗';
    total+=count;sum+=points;
  }
  $('[data-score]').textContent=(sum/total).toFixed(1)+' / 5';
  $('[data-count]').textContent=total.toLocaleString('en-US');
  $('#rating-date').textContent='Google ratings checked '+date.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})+'. The combined score weights each review equally.';
}
if(location.protocol==='https:'||location.protocol==='http:')reviewSnapshot().catch(()=>{ /* Keep the last verified snapshot. */ });
const $$ = sel => Array.from(document.querySelectorAll(sel));
const menu = $('#care-menu');
const nav = $('#nav');
const toggle = $('.toggle');
function setMenu(open){
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if(!open) menu.open = false;
}
toggle.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('#care-menu')) menu.open = false;
  if (!e.target.closest('header') || e.target.closest('nav a')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if(e.key !== 'Escape') return;
  if(menu.open) {menu.open=false;menu.querySelector('summary').focus()}
  else if(nav.classList.contains('open')){setMenu(false);toggle.focus()}
});
const voices = ['I felt comfortable and listened to.', 'The office and staff were great also.', 'Very personable and articulate.'];
let quoteIndex = 0;
$$('[data-change]').forEach(btn=>btn.onclick=()=>{
  quoteIndex=(quoteIndex+Number(btn.dataset.change)+voices.length)%voices.length;
  $('#quote').textContent='“'+voices[quoteIndex]+'”';
  $('#nQuote').textContent=(quoteIndex+1)+' / '+voices.length;
});
$$('[data-care]').forEach(control=>control.addEventListener('click',()=>{
  const scope=control.dataset.care;
  $$('.filters button').forEach(btn=>btn.setAttribute('aria-pressed',String(scope===btn.dataset.care)));
  $$('.service').forEach(item=>item.hidden=scope!=='all' && item.dataset.group!==scope);
  if(control.tagName==='A') document.querySelector('.filters [aria-pressed=true]').focus({preventScroll:true});
}));
const svc=$('#svc');
$$('.service').forEach(link=>link.addEventListener('click',e=>{
  if(!svc.showModal||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  e.preventDefault();
  $('#svc-name').textContent=link.querySelector('h3').textContent;
  $('#svc-info').textContent=link.querySelector('p').textContent+(link.href.endsWith('at-home-visits')?' Select Concierge plans include visits at home. Ask about your ZIP code before enrolling.':'');
  $('#svc-link').href=link.href;
  svc.showModal();
}));
$('.close').onclick=()=>svc.close();
svc.addEventListener('click', e=>{if(e.target===svc){const box=svc.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)svc.close()}});
