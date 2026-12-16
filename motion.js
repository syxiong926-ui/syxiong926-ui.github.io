{
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
const page = document.body;
const d = document.querySelector('#command-panel');
const input = d.querySelector('input');
const out = d.querySelector('.command-status');
const opener = document.querySelector('.hotkey');
const routes = {
  home:'index.html', career:'experience.html', space:'environment.html', craft:'handmade.html', social:'social.html',
  首页:'index.html', 工作经历:'experience.html', 环境设计作品:'environment.html', 手工作品:'handmade.html', 内容运营:'social.html'
};
const tones = {bw:'mono',negative:'invert',reset:'',灰度:'mono',反色:'invert',重置:''};
function command(value) {
  const key = value.trim().toLowerCase();
  if(Object.hasOwn(routes,key)){
    d.close();
    window.location.assign(routes[key]);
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
function shouldPlayIntro(){
  try {
    if(sessionStorage.getItem('studio-intro-playing'))return false;
    sessionStorage.setItem('studio-intro-playing','1');
    return true;
  } catch { return false; }
}
if(page.classList.contains('portfolio-home') && matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce.matches && !location.hash && shouldPlayIntro()){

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
if(tv){
  const snow = tv.querySelector('.tv-snow');
  const ctx = snow.getContext('2d', {alpha:false});
  const {width, height} = snow;
  const frame = ctx?.createImageData(width, height);
  const duration = 460;
  let animation;

  function stopSnow(){
    cancelAnimationFrame(animation);
    snow.hidden = true;
  }

  function playSnow(){
    stopSnow();
    tv.classList.remove('is-switching');
    if(!ctx || reduce.matches || tv.dataset.power !== 'on') return;
    const start = performance.now();
    const offset = Math.random() * height;
    function draw(now){
      const t = Math.max(0, (now - start) / duration);
      if(t >= 1) return stopSnow();
      // A rolling sync band and a few unstable scan lines over fine analogue grain.
      const band = (offset + t * height * 1.35) % height;
      let i = 0;
      for(let y = 0; y < height; y++){
        const distance = Math.abs(y - band);
        const roll = Math.max(0, 1 - Math.min(distance, height - distance) / 21);
        const streak = Math.random() < .035 ? Math.random() * 95 - 45 : 0;
        const bias = (y % 2 ? -10 : 5) + streak - 66 * roll + (Math.random() - .5) * 28;
        for(let x = 0; x < width; x++){
          const value = 14 + Math.random() * 225 + bias;
          frame.data[i++] = value;
          frame.data[i++] = value;
          frame.data[i++] = value;
          frame.data[i++] = 255;
        }
      }
      ctx.putImageData(frame, 0, 0);
      snow.style.opacity = Math.min(1, (1 - t) / .46);
      animation = requestAnimationFrame(draw);
    }
    snow.hidden = false;
    draw(start);
  }

  // The caption button forwards its click to this same dial.
  tv.querySelector('.tune').addEventListener('click', playSnow);
  tv.querySelector('.power').addEventListener('click',()=>{
    stopSnow();
    if(!reduce.matches) tv.classList.add('is-switching');
  });
  tv.querySelector('.tv-image-wrap').addEventListener('animationend',()=>tv.classList.remove('is-switching'));
  reduce.addEventListener('change', stopSnow);
  window.addEventListener('pagehide', stopSnow);
}

}
