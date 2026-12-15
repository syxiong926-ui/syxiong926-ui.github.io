const oldHomeRoutes = {"resume":"experience.html","spatial":"environment.html","craft":"handmade.html","social":"social.html","work":"environment.html","atomm":"handmade.html#atomm","personal":"handmade.html#personal","project-mao-life":"environment.html#project-mao-life","project-qile-park":"environment.html#project-qile-park","project-low-carbon-courtyard":"environment.html#project-low-carbon-courtyard","project-family-courtyard":"environment.html#project-family-courtyard","project-paper-lamp":"handmade.html#project-paper-lamp","project-paper-stage":"handmade.html#project-paper-stage","project-paper-bookmarks":"handmade.html#project-paper-bookmarks","project-wood-lamp":"handmade.html#project-wood-lamp","project-wood-phone-stand":"handmade.html#project-wood-phone-stand","project-rotating-lantern":"handmade.html#project-rotating-lantern","project-acrylic-display-box":"handmade.html#project-acrylic-display-box","project-leathercraft":"handmade.html#project-leathercraft"};
if(document.body.classList.contains('portfolio-home')){
  const target=oldHomeRoutes[location.hash.slice(1)];
  if(typeof target==='string')location.replace(target);
}
const tv = document.querySelector('.television');
if(tv){
const screen = tv.querySelector('.tv-screen');
const power = tv.querySelector('.power');
const tune = tv.querySelector('.tune');
const view = document.querySelector('#tv-view');
const status = document.querySelector('#tv-status');
const link = document.querySelector('#tv-link');
const next = document.querySelector('#tv-next');
const channels = [
  ['cactus-layered-paper-cover.webp','仙人掌多层纸雕','projects/desert-box.html'],
  ['tv-living-front.webp','ATO 复古电视圣诞摆件','projects/ato-tv.html'],
  ['tv-living-open.webp','打开后的微缩圣诞屋','projects/ato-tv.html'],
  ['craft-spot-stage.webp','纸雕便签舞台','projects/paper-stage.html'],
  ['craft-spot-light.webp','纸雕灯系列','projects/paper-lamp.html'],
];
let on = tv.dataset.power === 'on';
let channel = 0;
function renderTv(){
  const [image,title,url] = channels[channel];
  tv.dataset.power = on ? 'on' : 'off';
  screen.setAttribute('aria-pressed',String(on));
  screen.setAttribute('aria-label',on ? '关闭复古电视' : '打开复古电视');
  power.setAttribute('aria-pressed',String(on));
  tune.disabled = !on;
  next.hidden = !on;
  link.hidden = !on;
  view.src = 'assets/'+image;
  view.alt = title;
  link.href = url;
  link.textContent = title+' ↗';
  status.textContent = on ? '频道 '+String(channel+1).padStart(2,'0') : '点击电视开机';
}
function toggleTv(){on=!on;if(!on)channel=0;renderTv();}
screen.addEventListener('click',toggleTv);
power.addEventListener('click',toggleTv);
tune.addEventListener('click',()=>{channel=(channel+1)%channels.length;renderTv();});
next.addEventListener('click',()=>tune.click());
renderTv();
}
const tabs = [...document.querySelectorAll('[role=tab]')];
function selectTab(next,focus=false){
  for(const tab of tabs){
    const selected = tab===next;
    tab.setAttribute('aria-selected',String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  }
  if(focus)next.focus();
}
for(const [i,tab] of tabs.entries()){
  tab.addEventListener('click',()=>selectTab(tab));
  tab.addEventListener('keydown',event=>{
    const key=event.key;
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(key))return;
    event.preventDefault();
    const index=key==='Home'?0:key==='End'?tabs.length-1:(i+(key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;
    selectTab(tabs[index],true);
  });
}
function selectHash(){
  if(!tabs.length)return;
  if(location.hash==='#atomm')selectTab(tabs[1]);
  if(location.hash==='#personal'||location.hash.startsWith('#project-'))selectTab(tabs[0]);
}
window.addEventListener('hashchange',selectHash);
selectHash();
document.querySelector('#print-resume')?.addEventListener('click',()=>{
  document.body.classList.add('print-resume');
  window.print();
});
window.addEventListener('afterprint',()=>document.body.classList.remove('print-resume'));
