(() => {
  const slides = [...document.querySelectorAll('[data-account-slide]')];
  const controls = document.querySelector('[data-account-select]');
  const next = document.querySelector('[data-account-next]');
  const status = document.querySelector('[data-account-status]');
  const buttons = [...controls.querySelectorAll('button')];
  let current = 0;

  function show(index, animate = false) {
    for (const [i, slide] of slides.entries()) {
      slide.hidden = i !== index;
      slide.classList.toggle('is-changing', animate && i === index);
      buttons[i].setAttribute('aria-pressed', String(i === index));
    }
    current = index;
    if (animate) status.textContent = slides[index].querySelector('h3').textContent;
  }

  next.addEventListener('click', () => show((current + 1) % slides.length, true));
  for (const [i, button] of buttons.entries()) {
    button.addEventListener('click', () => {
      if (current !== i) show(i, true);
    });
  }
  show(0);
  next.hidden = false;
  controls.hidden = false;
})();
