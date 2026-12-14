(() => {
  const routes = new Set(['/', '/experience', '/environment', '/handmade', '/social']);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const storageKey = 'portfolio-next-page';
  function routePath(url) {
    return url.pathname.replace(/\.html$/,'').replace(/\/index$/,'/').replace(/\/$/,'') || '/';
  }
  let arrivalTime;
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    sessionStorage.removeItem(storageKey);
    if (!reduce.matches && stored?.path === routePath(new URL(location.href)) &&
        Date.now() - stored.time < 15000) {
      arrivalTime = stored.time;
      root.dataset.routeTurn = 'arrive';
    }
  } catch {}
  let departing = false;
  function showWait() {
    const panel = document.createElement('div');
    panel.className = 'route-wait';
    panel.innerHTML = '<span class="route-wait-status" role="status">加载中<span class="route-wait-dots" aria-hidden="true"><i></i><i></i><i></i></span></span>';
    document.body.append(panel);
    return panel;
  }
  function exitTo(url) {
    if(departing)return;
    departing=true;
    const startedAt=Date.now();
    showWait();
    window.setTimeout(()=>{
      try {
        sessionStorage.setItem(storageKey,JSON.stringify({path:routePath(url),time:startedAt}));
      } catch {}
      location.assign(url.href);
    },145);
  }
  function navigate(target) {
    const url = new URL(target,location.href);
    const path = routePath(url);
    if(reduce.matches || url.origin!==location.origin || !routes.has(path) || url.hash ||
       path===routePath(new URL(location.href))) {
      location.assign(url.href);
      return;
    }
    exitTo(url);
  }
  window.portfolioNavigate = navigate;
  document.addEventListener('DOMContentLoaded',()=>{
    if(arrivalTime){
      const panel=showWait();
      delete root.dataset.routeTurn;
      const hold=Math.max(80,360-(Date.now()-arrivalTime));
      window.setTimeout(()=>{
        panel.classList.add('is-leaving');
        window.setTimeout(()=>panel.remove(),240);
      },hold);
    }
    document.querySelector('.mast')?.addEventListener('click',event=>{
      const link=event.target.closest('a[href]');
      if(!link || event.defaultPrevented || event.button!==0 || event.metaKey ||
         event.ctrlKey || event.shiftKey || event.altKey || link.target) return;
      const url=new URL(link.href);
      const path=routePath(url);
      if(reduce.matches || url.origin!==location.origin || !routes.has(path) || url.hash ||
         path===routePath(new URL(location.href)))return;
      event.preventDefault();
      exitTo(url);
    });
  });
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    departing=false;
    delete root.dataset.routeTurn;
    document.querySelector('.route-wait')?.remove();
  });
})();

