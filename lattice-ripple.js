// Short radial waves on the homepage lattice, in coordinates of the background canvas.
(() => {
  'use strict';
  function mount(motion, getGrid, repaint, paintLabels) {
    const lifetime = 480;
    let waves = [],
      pending,
      previous,
      frame = 0,
      time = 0;

    function point(x, y) {
      const { step } = getGrid();
      let sx = 0,
        sy = 0,
        heat = 0;
      for (const wave of waves) {
        const dx = x - wave.x,
          dy = y - wave.y;
        const distance = Math.hypot(dx, dy);
        const r = distance / wave.radius;
        if (r >= 1) continue;
        const phase = ((time - wave.start) / lifetime - 0.38 * r) / 0.62;
        if (phase <= 0 || phase >= 1) continue;
        const pulse = Math.sin(Math.PI * phase) ** 2 * (1 - r) ** 2;
        const shift = (step * 0.065 * pulse) / Math.max(distance, 1);
        sx += dx * shift;
        sy += dy * shift;
        heat = Math.max(heat, pulse);
      }
      const scale = Math.min(1, 3 / (Math.hypot(sx, sy) || 1));
      return [x + sx * scale, y + sy * scale, 0.14 * heat];
    }

    function union(a, b) {
      return {
        left: Math.min(a.left, b.left),
        right: Math.max(a.right, b.right),
        top: Math.min(a.top, b.top),
        bottom: Math.max(a.bottom, b.bottom),
      };
    }
    function draw(now) {
      frame = 0;
      time = now;
      const { step } = getGrid();
      waves = waves.filter((wave) => now - wave.start < lifetime);
      if (pending) {
        const { x, y } = pending;
        pending = null;
        const last = waves.at(-1);
        const distance = last ? Math.hypot(x - last.x, y - last.y) : Infinity;
        if (!last || distance > step * 0.85 || (distance > 8 && now - last.start > 160)) {
          const radius = 2.15 * step;
          // A large pointer jump restores the old neighborhood in a separate paint.
          waves = waves.filter((wave) => Math.hypot(x - wave.x, y - wave.y) < 2 * radius).slice(-1);
          waves.push({ x, y, radius, start: now });
        }
      }
      let current;
      for (const { x, y, radius } of waves) {
        const pad = radius + step + 8;
        const bounds = { left: x - pad, right: x + pad, top: y - pad, bottom: y + pad };
        current = current ? union(current, bounds) : bounds;
      }
      let dirty = current;
      if (previous) {
        if (
          current &&
          current.left < previous.right &&
          current.right > previous.left &&
          current.top < previous.bottom &&
          current.bottom > previous.top
        )
          dirty = union(previous, current);
        else repaint(previous);
      }
      if (dirty) repaint(dirty, point);
      previous = current;
      paintLabels();
      if (waves.length) frame = requestAnimationFrame(draw);
    }
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      waves = [];
      pending = null;
      if (previous) {
        repaint(previous);
        previous = null;
        paintLabels();
      }
    }
    function move(event) {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const grid = getGrid();
      if (!grid || motion.matches || document.hidden || document.querySelector('dialog[open]')) return;
      pending = { x: event.pageX - grid.pageX, y: event.pageY - grid.pageY };
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function leave(event) {
      if (!event.relatedTarget) clear();
    }
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    window.addEventListener('pointermove', move, options);
    window.addEventListener('pointerout', leave, options);
    window.addEventListener('pointercancel', clear, options);
    window.addEventListener('blur', clear, options);
    motion.addEventListener('change', clear, options);
    document.addEventListener('visibilitychange', clear, options);
    return {
      point(x, y) {
        return waves.length ? point(x, y) : [x, y, 0];
      },
      clear,
      stop() {
        controller.abort();
        clear();
      },
    };
  }
  window.MESLatticeRipple = { mount };
})();
