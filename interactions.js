const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function setupTelevision(player) {
  const power = player.querySelector('.tv-power');
  const tune = player.querySelector('.tv-tune');
  const status = player.querySelector('.tv-status');
  const instruction = player.querySelector('.tv-instruction');
  const channels = Array.from(player.querySelectorAll('.tv-channel'));
  let powered = false;
  let channel = -1;
  let playback;

  function showChannel(index) {
    channel = index;
    channels.forEach((image, i) => { image.hidden = i !== index; });
    status.textContent = index < 0 ? '已开机 · 圣诞场景' : channels[index].dataset.channel;
  }

  function advancePreview() {
    if (channel + 1 >= channels.length) return;
    playback = window.setTimeout(() => {
      showChannel(channel + 1);
      advancePreview();
    }, 3000);
  }

  power.addEventListener('click', () => {
    powered = !powered;
    player.dataset.powered = String(powered);
    power.setAttribute('aria-pressed', String(powered));
    tune.disabled = !powered;
    instruction.textContent = powered ? '点击电视关机' : '点击电视开机';
    window.clearTimeout(playback);
    showChannel(-1);
    if (!powered) status.textContent = '关机';
    if (powered && !reduceMotion.matches) advancePreview();
  });

  tune.addEventListener('click', () => {
    window.clearTimeout(playback);
    showChannel(channel === channels.length - 1 ? -1 : channel + 1);
  });

  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) window.clearTimeout(playback);
  });
}

function setupStage(stage) {
  const layers = Array.from(stage.querySelectorAll('[data-stage-layer]'));
  const steps = Array.from(stage.querySelectorAll('[data-stage-step]'));
  const links = Array.from(stage.querySelectorAll('.stage-menu a'));
  let scheduled = false;

  function render() {
    scheduled = false;
    if (stage.getClientRects().length === 0) return;
    const viewport = window.innerHeight;
    const edge = viewport * .78;
    const travel = viewport * .34;
    const topPositions = steps.map(step => step.getBoundingClientRect().top);
    let active = 0;

    layers.forEach((layer, i) => {
      const progress = i === 0 ? 1 : Math.max(0, Math.min(1, (edge - topPositions[i]) / travel));
      const reveal = reduceMotion.matches ? Number(progress >= .6) : progress;
      layer.style.setProperty('--reveal', reveal.toFixed(3));
      if (progress >= .6) active = i;
    });

    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    stage.dataset.activeLayer = String(active);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(render);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('hashchange', schedule);
  stage.addEventListener('toggle', schedule, true);
  reduceMotion.addEventListener('change', schedule);
  schedule();
}

document.querySelectorAll('[data-television]').forEach(setupTelevision);
document.querySelectorAll('[data-stage]').forEach(setupStage);
