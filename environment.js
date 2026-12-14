const spatialPage = document.querySelector('.spatial-page');

if (spatialPage && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('spatial-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .1 });

  spatialPage.classList.add('spatial-motion');
  for (const item of spatialPage.querySelectorAll('[data-spatial-reveal]')) observer.observe(item);
}

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

for (const frame of document.querySelectorAll('.spatial-image')) {
  let x = 50;
  let y = 50;
  let aimX = x;
  let aimY = y;
  let pendingFrame = 0;

  function paintFocus() {
    frame.style.setProperty('--spatial-focus-x', x + '%');
    frame.style.setProperty('--spatial-focus-y', y + '%');
  }

  function aimAtPointer(event) {
    const rect = frame.getBoundingClientRect();
    aimX = 100 * Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    aimY = 100 * Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
  }

  function followFocus() {
    x += (aimX - x) * .24;
    y += (aimY - y) * .24;
    if (Math.abs(aimX - x) + Math.abs(aimY - y) < .15) {
      x = aimX;
      y = aimY;
      pendingFrame = 0;
    } else {
      pendingFrame = requestAnimationFrame(followFocus);
    }
    paintFocus();
  }

  function leaveImage() {
    frame.classList.remove('spatial-inspecting');
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
  }

  frame.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || motionPreference.matches) return;
    aimAtPointer(event);
    x = aimX;
    y = aimY;
    paintFocus();
    frame.classList.add('spatial-inspecting');
  });
  frame.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !frame.classList.contains('spatial-inspecting')) return;
    aimAtPointer(event);
    if (!pendingFrame) pendingFrame = requestAnimationFrame(followFocus);
  });
  frame.addEventListener('pointerleave', leaveImage);
  frame.addEventListener('pointercancel', leaveImage);
  motionPreference.addEventListener('change', leaveImage);
}
