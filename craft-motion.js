const coverVideos = document.querySelectorAll('.case-cover video');
const prefersMotion = matchMedia('(prefers-reduced-motion: no-preference)');

if (coverVideos.length && prefersMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (prefersMotion.matches && target.paused) {
        target.play().catch(() => {});
      }
    }
  }, { threshold: .25 });

  for (const video of coverVideos) observer.observe(video);
}
