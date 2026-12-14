{
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const page = document.body;
const d = document.querySelector('#command-panel');
const input = d.querySelector('input');
const out = d.querySelector('.command-status');
const opener = document.querySelector('.hotkey');
const routes = {
  home:'index.html', career:'experience.html', space:'environment.html', craft:'handmade.html', social:'social.html',
  首页:'index.html', 工作经历:'experience.html', 环境设计作品:'environment.html', 手工作品:'handmade.html', 个人账号运营:'social.html'
};
const tones = {bw:'mono',negative:'invert',reset:'',灰度:'mono',反色:'invert',重置:''};
function command(value) {
  const key = value.trim().toLowerCase();
  if(Object.hasOwn(routes,key)){
    d.close();
    (window.portfolioNavigate ?? (url=>window.location.assign(url)))(routes[key]);
    return;
  }
  if(Object.hasOwn(tones,key)){
    document.documentElement.dataset.catalogTone=tones[key];
    out.textContent=key==='reset'||key==='重置'?'已恢复原色。':'已切换画面效果。';
    input.value='';
    return;
  }
  if(key==='close'||key==='关闭'){d.close();return;}
  out.textContent=key?'没有这个命令，可以选下面的快捷项。':'请选择一个快捷项。';
}
function showCommands(){
  if(d.open)return;
  out.textContent='';
  input.value='';
  d.showModal();
  input.focus();
}
opener.addEventListener('click',showCommands);
d.addEventListener('close',()=>opener.focus({preventScroll:true}));
d.querySelector('form').addEventListener('submit',event=>{event.preventDefault();command(input.value);});
d.querySelector('.close-command').addEventListener('click',()=>d.close());
for(const button of d.querySelectorAll('[data-command]')){
  button.addEventListener('click',()=>command(button.dataset.command));
}
window.addEventListener('keydown',event=>{
  if(event.key!=='/'||event.metaKey||event.ctrlKey||event.altKey||event.target.matches('input,textarea,[contenteditable]'))return;
  event.preventDefault();
  showCommands();
});
if(page.classList.contains('portfolio-home') && !document.documentElement.dataset.routeTurn && !reduce.matches && !location.hash && !sessionStorage.getItem('studio-intro-playing')){
  sessionStorage.setItem('studio-intro-playing','1');
  const curtain=document.createElement('div');
  curtain.className='intro-curtain';
  curtain.setAttribute('aria-hidden','true');
  curtain.innerHTML='<span>熊诗昳 · 作品集</span>';
  page.prepend(curtain);
  page.classList.add('intro-playing');
  window.setTimeout(()=>curtain.remove(),760);
  window.setTimeout(()=>page.classList.remove('intro-playing'),1400);
}
if(!reduce.matches && 'IntersectionObserver' in window){
  const reveals=document.querySelectorAll('.section-head,.card,.resume-summary,.resume-list article,.social-results,.social-process article');
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -7% 0px',threshold:.08});
  for(const element of reveals){
    element.setAttribute('data-reveal','');
    if(element.getBoundingClientRect().top<innerHeight*.9 && element.getClientRects().length)element.classList.add('is-revealed');
    else observer.observe(element);
  }
  page.classList.add('motion-ready');
}
const tv=document.querySelector('.television');
const art=document.querySelector('.hero-art');
if(tv && art && !reduce.matches && matchMedia('(pointer:fine)').matches){
  art.addEventListener('pointermove',event=>{
    const bounds=art.getBoundingClientRect();
    tv.style.setProperty('--yaw',(((event.clientX-bounds.left)/bounds.width-.5)*21).toFixed(1)+'deg');
    tv.style.setProperty('--pitch',(((event.clientY-bounds.top)/bounds.height-.5)*-17).toFixed(1)+'deg');
  });
  art.addEventListener('pointerleave',()=>{
    tv.style.removeProperty('--yaw');
    tv.style.removeProperty('--pitch');
  });
}
let tuneTimer;
for(const manager of tv?.querySelectorAll('button') ?? []){
 manager.addEventListener('click',()=>{
    if(reduce.matches)return;
    tv.classList.remove('is-switching');
    cancelAnimationFrame(tuneTimer);
    tuneTimer=requestAnimationFrame(()=>tv.classList.add('is-switching'));
 });
}
tv?.querySelector('.tv-image-wrap').addEventListener('animationend',()=>tv.classList.remove('is-switching'));


}
