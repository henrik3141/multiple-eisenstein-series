window.mountEisensteinWalk = function (path) {
  const walker = path?.querySelector('.eisenstein-walker');
  if (!walker) return () => {};

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const firstDelay = () => 1000 + 3000 * Math.random();
  let remaining = firstDelay();
  let timer = null;
  let started = 0;
  let visit = null;
  let duration = 0;
  let width = 0;
  let visible = false;
  let hovering = false;
  let disposed = false;

  function cancelVisit() {
    if (!visit) return;
    visit.onfinish = null;
    visit.cancel();
    visit = null;
  }

  function resize() {
    width = document.documentElement.clientWidth;
    path.style.setProperty('--walk-viewport', width + 'px');
    const previous = duration;
    duration = ((width + walker.offsetWidth + 8) * 1000) / (0.76 * walker.offsetHeight);
    if (visit && previous !== duration) {
      const progress = Number(visit.currentTime) / previous;
      visit.effect.updateTiming({ duration });
      visit.currentTime = progress * duration;
      if (document.activeElement === walker) revealFocused();
    }
  }

  function canRun() {
    return visible && !document.hidden && !motion.matches;
  }

  function update() {
    if (disposed) return;
    if (timer !== null) {
      clearTimeout(timer);
      remaining = Math.max(0, remaining - (performance.now() - started));
      timer = null;
    }
    if (motion.matches && visit) {
      cancelVisit();
      remaining = firstDelay();
    }
    const free = canRun() && document.activeElement !== walker;
    const walking = Boolean(visit && free && !hovering);
    path.dataset.visiting = String(Boolean(visit));
    path.dataset.walking = String(walking);
    if (visit) {
      if (walking) visit.play();
      else visit.pause();
    } else if (free) {
      started = performance.now();
      timer = setTimeout(startVisit, remaining);
    }
  }

  function startVisit() {
    timer = null;
    remaining = 0;
    if (disposed || !canRun() || document.activeElement === walker) {
      update();
      return;
    }
    const crossing = walker.animate(
      [
        { transform: 'translateX(calc(-100% - 4px))' },
        { transform: 'translateX(calc(var(--walk-viewport) + 4px))' },
      ],
      { duration, easing: 'linear', fill: 'both' },
    );
    visit = crossing;
    crossing.onfinish = () => {
      if (visit !== crossing || disposed) return;
      cancelVisit();
      remaining = 12000 + 16000 * Math.random();
      update();
    };
    update();
  }

  function revealFocused() {
    if (!visit) return;
    const rect = walker.getBoundingClientRect();
    if (rect.left >= 4 && rect.right <= width - 4) return;
    // Preserve a visible position. When tabbing to an offscreen frame, park it near the left.
    const progress = (0.15 * width + walker.offsetWidth + 4) / (width + walker.offsetWidth + 8);
    visit.currentTime = progress * duration;
  }

  function focus() {
    update();
    if (walker.matches(':focus-visible')) revealFocused();
  }
  function enter() {
    hovering = true;
    update();
  }
  function leave() {
    hovering = false;
    update();
  }

  resize();
  const sizeObserver = new ResizeObserver(resize);
  sizeObserver.observe(document.documentElement);
  sizeObserver.observe(walker);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      visible = entry.intersectionRatio >= 0.35;
      update();
    },
    { threshold: [0, 0.35] },
  );
  observer.observe(path);
  walker.addEventListener('mouseenter', enter);
  walker.addEventListener('mouseleave', leave);
  walker.addEventListener('focus', focus);
  walker.addEventListener('blur', update);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', update);
  update();

  return () => {
    disposed = true;
    clearTimeout(timer);
    cancelVisit();
    observer.disconnect();
    sizeObserver.disconnect();
    walker.removeEventListener('mouseenter', enter);
    walker.removeEventListener('mouseleave', leave);
    walker.removeEventListener('focus', focus);
    walker.removeEventListener('blur', update);
    document.removeEventListener('visibilitychange', update);
    motion.removeEventListener('change', update);
    delete path.dataset.walking;
    delete path.dataset.visiting;
  };
};
