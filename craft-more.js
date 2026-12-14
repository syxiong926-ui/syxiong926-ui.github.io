const rail = document.querySelector('.craft-more-grid');
const previous = document.querySelector('[data-craft-more-step="-1"]');
const next = document.querySelector('[data-craft-more-step="1"]');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

if (rail && previous && next) {
  function updateButtons() {
    previous.setAttribute('aria-disabled', rail.scrollLeft <= 1);
    next.setAttribute('aria-disabled', rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1);
  }

  function turnPage(button) {
    if (button.getAttribute('aria-disabled') === 'true') return;
    rail.scrollBy({
      left: rail.clientWidth * .8 * Number(button.dataset.craftMoreStep),
      behavior: reduceMotion.matches ? 'instant' : 'smooth'
    });
  }

  for (const button of [previous, next]) {
    button.hidden = false;
    button.addEventListener('click', () => turnPage(button));
  }
  rail.addEventListener('keydown', event => {
    if (event.target !== rail || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    turnPage(event.key === 'ArrowLeft' ? previous : next);
  });
  rail.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  updateButtons();
}
