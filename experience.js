(() => {
  const board = document.querySelector('.career-board');
  const grid = board.querySelector('.career-note-grid');
  const cards = [...grid.querySelectorAll('.career-note')];
  const keys = [...board.querySelectorAll('.stamp-keys button')];
  const compact = matchMedia('(max-width: 930px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let stopTimer;

  function show(index) {
    cards.forEach((button, i) => {
      const slot = button.parentElement;
      const distance = i - index;
      const sideCount = distance < 0 ? index : cards.length - 1 - index;
      slot.style.setProperty('--layer', cards.length - Math.abs(distance));
      slot.style.setProperty('--mobile', distance ? 2 * distance / sideCount : 0);
      slot.classList.toggle('is-front', i === index);
      button.setAttribute('aria-pressed', i === index);
      keys[i].setAttribute('aria-pressed', i === index);
    });
  }

  function finish() {
    clearTimeout(stopTimer);
    grid.classList.remove('arriving');
  }
  function replay() {
    finish();
    if (reduced.matches) return;
    void grid.offsetWidth;
    grid.classList.add('arriving');
    stopTimer = setTimeout(finish, 3000);
  }
  grid.addEventListener('animationend', event => {
    if (event.animationName === 'note-stack' && event.target === grid.lastElementChild) finish();
  });
  cards.forEach((button, i) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !compact.matches && !grid.classList.contains('arriving')) show(i);
    });
    for (const control of [button, keys[i]]) {
      control.addEventListener('click', () => { finish(); show(i); });
      control.addEventListener('focus', () => {
        if (control.matches(':focus-visible')) { finish(); show(i); }
      });
    }
  });
  board.querySelector('.stamp-replay').addEventListener('click', replay);
  show(1);
  replay();
})();
