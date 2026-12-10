// The same flat lattice is drawn behind the contents and through the cover.
(() => {
  'use strict';
  const pairs = [
    [
      [2, -1],
      [1, 2],
    ],
    [
      [1, 2],
      [0, 2],
    ],
    [
      [2, 1],
      [1, -1],
    ],
    [
      [1, -2],
      [0, 1],
    ],
    [
      [2, 0],
      [2, -2],
    ],
    [
      [2, 2],
      [1, 1],
    ],
  ];
  const colors = [
    [35, 111, 88],
    [166, 95, 51],
  ];
  const rgba = (c, a) => 'rgba(' + c.join(',') + ',' + a + ')';
  let dispose,
    pair = 0;
  function mount(figure) {
    dispose?.();
    const { t } = window.DemoUI,
      motion = matchMedia('(prefers-reduced-motion: reduce)');
    const backdrop = document.createElement('div');
    backdrop.className = 'landing-lattice';
    backdrop.setAttribute('aria-hidden', 'true');
    const paper = document.createElement('canvas');
    backdrop.append(paper);
    document.body.prepend(backdrop);
    figure.innerHTML =
      '<canvas class="cover-lattice" role="img" aria-label="' +
      t(
        'Filled points form the positive lattice. Two of them are labelled lambda one and lambda two.',
        '正の格子点を塗りつぶし、そのうちの二点を λ₁、λ₂ として示す。',
      ) +
      '"></canvas>' +
      '<figcaption class="cover-lattice-caption">' +
      window.MESTeX.inline(
        String.raw`\textcolor{#236f58}{\lambda_1}\succ\textcolor{#a65f33}{\lambda_2}\succ0`,
      ) +
      '</figcaption>';
    const overlay = figure.querySelector('canvas');
    const stopWalk = window.mountEisensteinWalk(document.querySelector('.eisenstein-path'));
    let timer,
      frame,
      visible = true;
    let geometry,
      paperContext,
      paperRatio,
      fadeStart = null,
      ripple,
      painting = null;
    function setup(canvas, box, ratio) {
      canvas.width = Math.round(box.width * ratio);
      canvas.height = Math.round(box.height * ratio);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      return ctx;
    }
    function coords(m, n) {
      const { x, y, step } = geometry;
      return [x + (n + 0.34 * m) * step, y - 0.82 * m * step];
    }
    function segment(ctx, a, b, color, size = 1) {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    function circle(ctx, x, y, r, color, fill = true) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = color;
        ctx.fill();
      } else {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    function paintRegion(bounds, displace) {
      if (!paperContext || !geometry) return;
      const ctx = paperContext;
      const { x, y, step, offsetX, offsetY, w, h, width, height } = geometry;
      // Whole backing pixels keep the undisturbed grid identical after a repaint.
      const left = Math.max(0, Math.floor(bounds.left * paperRatio) / paperRatio);
      const top = Math.max(0, Math.floor(bounds.top * paperRatio) / paperRatio);
      const right = Math.min(width, Math.ceil(bounds.right * paperRatio) / paperRatio);
      const bottom = Math.min(height, Math.ceil(bounds.bottom * paperRatio) / paperRatio);
      if (right <= left || bottom <= top) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, right - left, bottom - top);
      ctx.clip();
      ctx.clearRect(left, top, right - left, bottom - top);

      const pigment = [85, 124, 99],
        dotColor = [46, 110, 84];
      const points = new Map();
      function vertex(m, n) {
        const [px, py] = coords(m, n);
        if (!displace) return [px, py, 0];
        const key = m + ',' + n;
        if (!points.has(key)) points.set(key, displace(px, py));
        return points.get(key);
      }
      const maxM = Math.ceil((y - top) / (0.82 * step)) + 2;
      const minM = Math.floor((y - bottom) / (0.82 * step)) - 2;
      for (let m = minM; m <= maxM; m++) {
        const minN = Math.floor((left - x) / step - 0.34 * m) - 2;
        const maxN = Math.ceil((right - x) / step - 0.34 * m) + 2;
        for (let n = minN; n <= maxN; n++) {
          const p = vertex(m, n),
            east = vertex(m, n + 1),
            north = vertex(m + 1, n);
          const [px, py] = coords(m, n);
          const s = Math.exp(
            -1.6 * ((px - offsetX - w * 0.53) / (w * 0.59)) ** 2 -
              1.26 * ((py - offsetY - h * 0.43) / (h * 0.61)) ** 2,
          );
          const heat = p[2],
            isPositive = m > 0 || (m === 0 && n > 0);
          const horizontal = m === 0 ? 0.035 + 0.4 * s : 0.027 + 0.2 * s;
          segment(ctx, p, east, rgba(pigment, horizontal + 0.16 * (heat + east[2])), m === 0 ? 1.12 : 0.72);
          segment(ctx, p, north, rgba(pigment, 0.028 + 0.18 * s + 0.16 * (heat + north[2])), 0.72);
          const ink = isPositive ? dotColor : pigment;
          const alpha = isPositive ? 0.073 + 0.65 * s : 0.046 + 0.27 * s;
          circle(
            ctx,
            p[0],
            p[1],
            1.65 + 1.05 * s + 1.75 * heat,
            rgba(ink, Math.min(1, alpha + 0.6 * heat)),
            isPositive,
          );
        }
      }
      ctx.font = 'italic 15px Georgia,serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#63796b';
      const origin = vertex(0, 0),
        tau = vertex(1, 0);
      ctx.fillText('0', origin[0] - 7, origin[1] - 6);
      ctx.fillText('τ', tau[0] - 7, tau[1] - 6);
      ctx.restore();
    }
    function redraw() {
      const field = backdrop.getBoundingClientRect(),
        box = overlay.getBoundingClientRect();
      if (!box.width || !box.height) return;
      ripple?.clear();
      const offsetX = box.left - field.left,
        offsetY = box.top - field.top;
      geometry = {
        x: offsetX + box.width * 0.48,
        y: offsetY + box.height * 0.66,
        step: Math.min(box.width / 7.8, box.height / 4.75, 49),
        offsetX,
        offsetY,
        w: box.width,
        h: box.height,
        width: field.width,
        height: field.height,
        pageX: field.left + window.scrollX,
        pageY: field.top + window.scrollY,
      };
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      paperRatio = Math.min(ratio, 1.5);
      paperContext = setup(paper, field, paperRatio);
      painting = setup(overlay, box, ratio);
      paintRegion({ left: 0, top: 0, right: field.width, bottom: field.height });
      paintPair();
    }
    function drawPair(index, opacity, clear = true) {
      if (!painting || !geometry) return;
      const ctx = painting,
        { offsetX, offsetY, w, h } = geometry;
      if (clear) ctx.clearRect(0, 0, w, h);
      if (opacity <= 0) return;
      ctx.save();
      ctx.globalAlpha = opacity;
      pairs[index].forEach(([m, n], j) => {
        const [x, y] = ripple.point(...coords(m, n)),
          px = x - offsetX,
          py = y - offsetY,
          color = colors[j];
        circle(ctx, px, py, 8.25, rgba(color, 0.09));
        circle(ctx, px, py, 8.25, rgba(color, 0.57), false);
        circle(ctx, px, py, 3.15, rgba(color, 0.99));
        ctx.font = 'italic 19px Georgia,serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = rgba(color, 0.97);
        ctx.strokeStyle = '#f9f8f4';
        ctx.lineWidth = 3.4;
        ctx.lineJoin = 'round';
        const label = j ? 'λ₂' : 'λ₁';
        ctx.strokeText(label, px + 9, py - 8);
        ctx.fillText(label, px + 9, py - 8);
      });
      ctx.restore();
    }
    function paintPair(now = performance.now()) {
      const progress = fadeStart === null ? 0 : Math.min(1, Math.max(0, (now - fadeStart) / 410));
      const mix = progress * progress * (3 - 2 * progress);
      drawPair(pair, 1 - mix);
      if (mix) drawPair((pair + 1) % pairs.length, mix, false);
    }
    function schedule() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      fadeStart = null;
      paintPair();
      if (motion.matches || !visible || document.hidden) return;
      timer = setTimeout(() => {
        fadeStart = performance.now();
        function transition(now) {
          if (now - fadeStart < 410) {
            paintPair(now);
            frame = requestAnimationFrame(transition);
          } else {
            pair = (pair + 1) % pairs.length;
            schedule();
          }
        }
        frame = requestAnimationFrame(transition);
      }, 1600);
    }
    ripple = window.MESLatticeRipple.mount(motion, () => geometry, paintRegion, paintPair);
    const resize = new ResizeObserver(redraw);
    resize.observe(figure);
    resize.observe(document.body);
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    inView.observe(figure);
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    redraw();
    schedule();
    dispose = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      resize.disconnect();
      stopWalk();
      inView.disconnect();
      motion.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
      ripple.stop();
      backdrop.remove();
      dispose = null;
    };
  }
  window.MESCover = { mount, stop: () => dispose?.() };
})();
