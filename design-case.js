(() => {
  const viewer = document.querySelector('.design-viewer');
  if (!viewer || typeof viewer.showModal !== 'function') return;
  const title = viewer.querySelector('#viewer-title');
  const image = viewer.querySelector('img');
  const canvas = viewer.querySelector('.design-viewer-scroll');
  const zoom = viewer.querySelector('[data-design-zoom]');
  let opener;

  function resetCanvas() {
    canvas.scrollLeft = 0;
    canvas.scrollTop = 0;
  }
  function setNative(enabled) {
    viewer.classList.toggle('is-native', enabled);
    zoom.setAttribute('aria-pressed', String(enabled));
    zoom.textContent = enabled ? '适应窗口' : '实际尺寸';
    resetCanvas();
  }
  for (const link of document.querySelectorAll('[data-design-image]')) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      const label = link.querySelector('img')?.alt ?? link.textContent.trim();
      title.textContent = label;
      image.alt = label;
      image.src = link.href;
      viewer.classList.toggle('is-paper', link.classList.contains('is-paper'));
      viewer.showModal();
      setNative(false);
    });
  }
  zoom.addEventListener('click', () => setNative(!viewer.classList.contains('is-native')));
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus({ preventScroll: true });
  });
})();
