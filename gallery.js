{
  const grid = document.querySelector('#gallery-grid');
  const cards = [...grid.querySelectorAll('.gallery-card')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const toolbar = document.querySelector('.gallery-toolbar');
  const progressBar = document.querySelector('.gallery-progress');
  const total = document.querySelector('#gallery-total');
  const nav = document.querySelector('.mast');
  const orbit = document.querySelector('.gallery-orbit');
  const stage = orbit.querySelector('.gallery-orbit-stage');
  const orbitItems = orbit.querySelector('.gallery-orbit-items');
  const orbitControls = orbit.querySelector('.gallery-orbit-controls');
  const orbitCount = orbit.querySelector('output');
  const orbitFeature = orbit.querySelector('.gallery-orbit-feature');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Map();
  let active;
  let progressFrame = 0;
  let navHeight = 0;
  let selection = 0;
  let displayedDistance = 0;
  let lastOrbitFrame = 0;
  let focusMove = null;
  let selectedIndex = -1;
  const introAngle = Math.PI * 2;
  let turnDistance = 1080;
  let introDistance = turnDistance + 250;
  let stepDistance = 230;
  const exitDistance = 150;
  const focusDuration = 760;
  let wheelReadyAt = 0;
  let wheelTravel = 0;
  const orbitButtons = [...orbitControls.querySelectorAll('button')];

  const previews = cards
    .filter(card => card.hasAttribute('data-featured'))
    .sort((a, b) => Number(a.dataset.featured) - Number(b.dataset.featured))
    .map(card => {
      const original = card.querySelector('.gallery-link');
      const link = document.createElement('a');
      const name = document.createElement('span');
      link.className = 'gallery-orbit-item';
      link.href = original.href;
      link.style.setProperty('--orbit-mat', getComputedStyle(card).getPropertyValue('--mat'));
      name.textContent = original.getAttribute('aria-label');
      const photo = card.querySelector('.gallery-photo').cloneNode();
      photo.removeAttribute('class');
      photo.removeAttribute('fetchpriority');
      link.append(photo, name);
      return link;
    });
  orbitItems.append(...previews);
  orbit.classList.add('is-ready');
  orbitControls.hidden = false;

  function ease(value) {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  }

  function updateOrbit(bounds, time) {
    const count = previews.length;
    const finalDistance = introDistance + (count - 1) * stepDistance;
    const targetDistance = Math.max(0, Math.min(finalDistance, navHeight - bounds.top));
    if (bounds.bottom < 0 || bounds.top > window.innerHeight) {
      displayedDistance = targetDistance;
      lastOrbitFrame = 0;
      focusMove = null;
      return;
    }

    // Give an intentional step enough time to see both images move together.
    if (focusMove && (reducedMotion.matches || Math.abs(focusMove.to - targetDistance) > 2)) focusMove = null;
    if (focusMove) {
      focusMove.startedAt ??= time;
      const progress = ease((time - focusMove.startedAt) / focusDuration);
      displayedDistance = focusMove.from + (targetDistance - focusMove.from) * progress;
      if (progress === 1) focusMove = null;
    } else {
      const elapsed = lastOrbitFrame ? Math.min(34, time - lastOrbitFrame) : 16;
      const delta = targetDistance - displayedDistance;
      const maxAdvance = elapsed * 1.65;
      const advance = delta * (1 - Math.exp(-elapsed / 95));
      displayedDistance = reducedMotion.matches || Math.abs(delta) < .6
        ? targetDistance
        : displayedDistance + Math.max(-maxAdvance, Math.min(maxAdvance, advance));
    }
    const moving = displayedDistance !== targetDistance;
    lastOrbitFrame = moving ? time : 0;

    const trackStep = Math.max(0, Math.min(count - 1, (displayedDistance - introDistance) / stepDistance));
    const displayedStep = reducedMotion.matches ? selection : trackStep;
    const turnProgress = Math.min(1, displayedDistance / turnDistance);
    const introTurn = reducedMotion.matches ? 0 : introAngle * ease(turnProgress);
    const zoom = reducedMotion.matches ? 0 : ease((displayedDistance - turnDistance) / (introDistance - turnDistance));
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const radiusX = Math.min(width * .35, 350);
    const radiusY = Math.min(height * .31, 228);
    const baseSize = previews[0].offsetWidth;
    const focusSize = Math.min(width * .88, height * .76, 760);
    const focusSweep = Math.min(focusSize * .74, width * .39);
    const active = Math.round(displayedStep);
    const titleVisibility = 1 - ease(Math.abs(displayedStep - active) * 2);
    stage.style.setProperty('--orbit-zoom', zoom);
    stage.style.setProperty('--orbit-caption-opacity', zoom * titleVisibility);
    orbit.classList.toggle('is-zoomed', zoom > .05);
    if (active !== selectedIndex) {
      previews[selectedIndex]?.classList.remove('is-current');
      previews[active].classList.add('is-current');
      orbitFeature.textContent = previews[active].textContent;
      orbitCount.value = (active + 1) + ' / ' + count;
      orbitButtons[0].disabled = active === 0;
      orbitButtons[1].disabled = active === count - 1;
      selectedIndex = active;
    }
    previews.forEach((link, index) => {
      const relative = ((index - displayedStep + count / 2) % count + count) % count - count / 2;
      const angle = relative * Math.PI * 2 / count - Math.PI * .09 + introTurn;
      const neighbor = Math.min(1, Math.abs(relative));
      const focusX = Math.sign(relative) * neighbor ** 1.35 * focusSweep;
      const focusY = relative * height * .46;
      const size = focusSize * (1 - .62 * neighbor);
      const opacity = 1 - zoom * ease((Math.abs(relative) - 1) / .9);
      link.style.setProperty('--x', (Math.cos(angle) * radiusX * (1 - zoom) + focusX * zoom) + 'px');
      link.style.setProperty('--y', (Math.sin(angle) * radiusY * (1 - zoom) + focusY * zoom) + 'px');
      link.style.setProperty('--orbit-scale', 1 + zoom * (size / baseSize - 1));
      link.style.setProperty('--orbit-opacity', opacity);
      link.inert = opacity < .08;
    });
    if (moving) queueProgress();
  }

  function moveToPreview(index) {
    const bounded = Math.max(0, Math.min(previews.length - 1, index));
    if (reducedMotion.matches) {
      selection = bounded;
      queueProgress();
      return;
    }
    if (focusMove) return;
    const start = window.scrollY + orbit.getBoundingClientRect().top - navHeight;
    const destination = introDistance + bounded * stepDistance;
    if (displayedDistance >= introDistance - 2 && Math.abs(destination - displayedDistance) > 2) {
      focusMove = {from: displayedDistance, to: destination, startedAt: null};
    }
    window.scrollTo({top: start + destination, behavior: 'instant'});
    queueProgress();
  }

  for (const button of orbitButtons) {
    button.addEventListener('click', () => {
      moveToPreview(selectedIndex + Number(button.dataset.orbitStep));
    });
  }

  function scrollPreview(event) {
    if (reducedMotion.matches || event.ctrlKey || event.defaultPrevented
      || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
    const distance = navHeight - orbit.getBoundingClientRect().top;
    const finalDistance = introDistance + (previews.length - 1) * stepDistance;
    const isEntering = delta > 0 && distance < introDistance - 2 && distance + delta >= introDistance;
    const isReturning = delta < 0 && distance > finalDistance && distance <= finalDistance + exitDistance
      && distance + delta <= finalDistance;
    const isFocused = distance >= introDistance - 2 && distance <= finalDistance + 2;
    if (!isEntering && !isReturning && !isFocused) return;
    if (!event.cancelable) return;
    const time = performance.now();
    if (focusMove || time < wheelReadyAt || (isFocused && Math.abs(displayedDistance - distance) > stepDistance * .15)) {
      event.preventDefault();
      return;
    }
    const index = Math.round((distance - introDistance) / stepDistance);
    if (isFocused && !isEntering && !isReturning
      && ((index <= 0 && delta < 0) || (index >= previews.length - 1 && delta > 0))) {
      wheelTravel = 0;
      return;
    }
    event.preventDefault();
    if (Math.sign(wheelTravel) !== Math.sign(delta)) wheelTravel = 0;
    wheelTravel += delta;
    if (Math.abs(wheelTravel) < 32 && !isEntering && !isReturning) return;
    wheelTravel = 0;
    wheelReadyAt = time + 410;
    moveToPreview(isEntering ? 0 : isReturning ? previews.length - 1 : index + Math.sign(delta));
  }

  window.addEventListener('wheel', scrollPreview, {passive: false});
  const reveal = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const {isIntersecting, target} of entries) {
      if (!isIntersecting || target.hidden) continue;
      reveal.unobserve(target);
      if (reducedMotion.matches) continue;
      const animation = target.querySelector('.gallery-image').animate([
        {opacity: .25, transform: 'translateY(24px)', clipPath: 'inset(8% 0 0 round 8px)'},
        {opacity: 1, transform: 'none', clipPath: 'inset(0 round 8px)'}
      ], {
        duration: 620,
        delay: Number(target.dataset.revealDelay),
        easing: 'cubic-bezier(.18,.72,.22,1)',
        fill: 'backwards'
      });
      animations.set(target, animation);
      animation.addEventListener('finish', () => animations.delete(target), {once: true});
    }
  }, {threshold: .09}) : null;

  function updateProgress(time) {
    progressFrame = 0;
    updateOrbit(orbit.getBoundingClientRect(), time);
    const scrollable = Math.max(1, grid.scrollWidth - grid.clientWidth);
    const fraction = Math.max(0, Math.min(1, grid.scrollLeft / scrollable));
    progressBar.style.setProperty('--gallery-progress', fraction);
  }

  function queueProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  function updateToolbarOffset() {
    navHeight = getComputedStyle(nav).position === 'static' ? 0 : nav.getBoundingClientRect().height;
    toolbar.closest('.work-gallery').style.setProperty('--gallery-nav-offset', navHeight + 'px');
    turnDistance = Math.max(1080, Math.round(stage.clientHeight * 1.4));
    introDistance = turnDistance + Math.max(300, Math.round(stage.clientHeight * .46));
    stepDistance = Math.max(180, Math.min(320, Math.round(stage.clientHeight * .33)));
    orbit.style.setProperty('--orbit-travel', introDistance + (previews.length - 1) * stepDistance + exitDistance + 'px');
    queueProgress();
  }

  function selectFilter(key, syncUrl = false) {
    const option = filters.find(button => button.dataset.filter === key);
    if (!option || active === key) return;
    active = key;
    resetRailHover();
    grid.scrollLeft = 0;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button === option)));

    let count = 0;
    for (const card of cards) {
      reveal?.unobserve(card);
      animations.get(card)?.cancel();
      animations.delete(card);
      const show = key === 'all' || card.dataset.collection === key;
      card.hidden = !show;
      if (!show) continue;
      card.dataset.revealDelay = String((count % 2) * 85);
      if (!reducedMotion.matches) reveal?.observe(card);
      count++;
    }
    total.textContent = count;
    updateRailControls();
    queueProgress();

    if (syncUrl) {
      const url = new URL(location.href);
      url.hash = '';
      if (key === 'all') url.searchParams.delete('view');
      else url.searchParams.set('view', key);
      history.replaceState(null, '', url);
    }
  }

  function applyUrlFilter() {
    const hash = location.hash.slice(1);
    const query = new URLSearchParams(location.search).get('view');
    const key = hash === 'atomm' ? 'atomm' : hash === 'personal' || hash.startsWith('project-') ? 'personal' : query;
    selectFilter(filters.some(button => button.dataset.filter === key) ? key : 'all');
  }

  for (const option of filters) {
    option.addEventListener('click', () => selectFilter(option.dataset.filter, true));
  }
  window.addEventListener('hashchange', applyUrlFilter);
  window.addEventListener('scroll', queueProgress, {passive: true});
  window.addEventListener('resize', updateToolbarOffset);
  reducedMotion.addEventListener('change', () => {
    for (const animation of animations.values()) animation.cancel();
    animations.clear();
    queueProgress();
  });
  const reduce = reducedMotion;
  const previous=document.querySelector('[data-rail-step="-1"]');
  const following=document.querySelector('[data-rail-step="1"]');
  const hoverInput=window.matchMedia('(hover: hover) and (pointer: fine)');
  const pointerLabel=document.createElement('span');
  pointerLabel.className='gallery-pointer-label';
  pointerLabel.setAttribute('aria-hidden','true');
  pointerLabel.hidden=true;
  grid.parentElement.append(pointerLabel);

  let expandedCard=null;
  let pointer=null;
  let frame=0;
  let lastFrame=0;
  let railPosition=0;
  let layoutSettledAt=0;
  const railResponseMs=330;
  const railMaxPixelsPerMs=.85;

  function expandCard(card){
    if(expandedCard===card)return;
    expandedCard?.classList.remove('is-expanded');
    expandedCard=card;
    expandedCard?.classList.add('is-expanded');
    layoutSettledAt=performance.now()+640;
    if(card)pointerLabel.textContent=card.querySelector('h2').textContent.trim();
  }
  function keyboardCard(){
    return grid.querySelector('.gallery-link:focus-visible')?.closest('.gallery-card')??null;
  }
  function stopRail(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    lastFrame=0;
  }
  function resetRailHover(){
    pointer=null;
    stopRail();
    grid.classList.remove('is-pointer-active');
    pointerLabel.hidden=true;
    expandCard(null);
  }
  function followPointer(target){
    const card=target?.closest('.gallery-card');
    if(card)expandCard(card);
    pointerLabel.hidden=!expandedCard;
    if(!expandedCard)return;
    const right=document.documentElement.clientWidth-8;
    const x=Math.max(8,Math.min(pointer.x+14,right-pointerLabel.offsetWidth));
    const bottom=window.innerHeight-8;
    const y=pointer.y+16+pointerLabel.offsetHeight>bottom
      ? Math.max(8,pointer.y-12-pointerLabel.offsetHeight)
      : pointer.y+16;
    pointerLabel.style.transform=`translate(${x}px,${y}px)`;
  }
  function panRail(time){
    frame=0;
    const bounds=grid.getBoundingClientRect();
    if(pointer.y<bounds.top||pointer.y>=bounds.top+grid.clientHeight){
      resetRailHover();
      return;
    }
    const progress=Math.max(0,Math.min(1,(pointer.x-bounds.left)/grid.clientWidth));
    const max=grid.scrollWidth-grid.clientWidth;
    const destination=progress*max;
    const elapsed=lastFrame?Math.min(34,time-lastFrame):16;
    lastFrame=time;
    railPosition=Math.min(railPosition,max);
    const easedStep=(destination-railPosition)*(1-Math.exp(-elapsed/railResponseMs));
    const maxStep=elapsed*railMaxPixelsPerMs;
    railPosition+=Math.max(-maxStep,Math.min(maxStep,easedStep));
    if(Math.abs(destination-railPosition)<1)railPosition=destination;
    grid.scrollLeft=railPosition;
    followPointer(document.elementFromPoint(pointer.x,pointer.y));
    if(railPosition!==destination||time<layoutSettledAt)frame=requestAnimationFrame(panRail);
    else lastFrame=0;
  }
  function trackPointer(event){
    if(event.pointerType!=='mouse'||!hoverInput.matches||reduce.matches)return;
    const bounds=grid.getBoundingClientRect();
    if(event.buttons||event.clientY>=bounds.top+grid.clientHeight){resetRailHover();return;}
    const movedHorizontally=pointer&&event.clientX!==pointer.x;
    pointer={x:event.clientX,y:event.clientY};
    grid.classList.add('is-pointer-active');
    followPointer(event.target);
    if(!frame&&movedHorizontally){
      railPosition=grid.scrollLeft;
      frame=requestAnimationFrame(panRail);
    }
  }
  grid.addEventListener('pointerenter',trackPointer);
  grid.addEventListener('pointermove',trackPointer);
  grid.addEventListener('pointerleave',()=>{
    resetRailHover();
    if(!reduce.matches)expandCard(keyboardCard());
  });
  grid.addEventListener('pointerdown',stopRail);
  grid.addEventListener('focusin',()=>{
    if(!reduce.matches&&!pointer)expandCard(keyboardCard());
  });
  grid.addEventListener('focusout',()=>{
    if(!pointer)expandCard(null);
  });
  window.addEventListener('blur',resetRailHover);
  hoverInput.addEventListener('change',resetRailHover);
  reduce.addEventListener('change',resetRailHover);

  function updateRailControls(){
    previous.disabled=grid.scrollLeft<=2;
    following.disabled=grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-2;
  }
  function moveRail(direction){
    grid.scrollBy({left:direction*Math.max(160,grid.clientWidth*.76),behavior:reduce.matches?'instant':'smooth'});
  }
  previous.addEventListener('click',()=>moveRail(-1));
  following.addEventListener('click',()=>moveRail(1));
  grid.addEventListener('scroll',updateRailControls,{passive:true});
  window.addEventListener('resize',updateRailControls);
  grid.addEventListener("scroll", queueProgress, {passive: true});

  updateToolbarOffset();
  applyUrlFilter();
  if (location.hash.startsWith('#project-')) {
    requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }
}
