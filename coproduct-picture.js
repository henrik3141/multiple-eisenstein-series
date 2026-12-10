(() => {
  'use strict';
  const R = String.raw;
  const word = 'xxyxyy';
  const letters = 'y' + word + 'x';
  const tour = [0, 24, 18, 49, 51, 63];
  const colors = ['#9d5029', '#824572', '#82641d', '#8d434a', '#645477', '#80622e', '#78345e'];
  const initial = 24;
  const last = word.length + 1;
  const t = (en, ja) => window.DemoUI.t(en, ja);
  const math = (value) => window.MESTeX.inline(value);
  let example;
  let dispose;

  function data() {
    if (example) return example;
    const positions = Array.from(word, (_, i) => i);
    const coefficients = new Map();
    const cuts = Array.from({ length: 2 ** word.length }, (_, mask) => {
      const cut = window.FormalAlgebra.cut(
        word,
        positions.filter((i) => mask & (1 << i)),
      );
      for (const term of cut.left) {
        const key = term.word + '|' + cut.right;
        if (!coefficients.has(key)) coefficients.set(key, []);
        coefficients.get(key).push({ mask, coefficient: term.coefficient });
      }
      return cut;
    });
    const total = window.FormalAlgebra.coproduct(word).sort(
      (a, b) => a.right.length - b.right.length || a.right.localeCompare(b.right),
    );
    return (example = { cuts, total, coefficients });
  }

  function wordTex(w) {
    return w.replace(/x+|y+/g, (run) => (run.length === 1 ? run : run[0] + '^{' + run.length + '}')) || '1';
  }
  function basis(left, right) {
    return wordTex(left) + R`\otimes ` + wordTex(right);
  }
  function scalar(n, first) {
    return (n < 0 ? '-' : first ? '' : '+') + (Math.abs(n) === 1 ? '' : Math.abs(n));
  }
  function signed(n, i) {
    return (i > 0 && n > 0 ? '+' : '') + n;
  }
  function tensorTerm(term, first) {
    return scalar(term.coefficient, first) + basis(term.left, term.right);
  }
  function coordinates(index, radius) {
    const angle = (Math.PI * (last - index)) / last;
    return [+(210 + radius * Math.cos(angle)).toFixed(2), +(181 - radius * Math.sin(angle)).toFixed(2)];
  }

  function positionTex(cut) {
    return cut.kept.length ? '(' + cut.kept.map((i) => i + 1).join(',') + ')' : R`\varnothing`;
  }
  function integral(gap) {
    return 'I(' + gap.a + ';' + wordTex(gap.word) + ';' + gap.b + ')';
  }
  function value(terms) {
    return (
      terms
        .map(({ word: w, coefficient }, i) =>
          w ? scalar(coefficient, i === 0) + wordTex(w) : signed(coefficient, i),
        )
        .join('') || '0'
    );
  }
  function product(gaps, colored = false) {
    return gaps
      .map((gap, j) => {
        const v = value(gap.value);
        const factor = v.startsWith('-') || gap.value.length > 1 ? '(' + v + ')' : v;
        return colored ? R`\textcolor{` + colors[j] + '}{' + factor + '}' : factor;
      })
      .join(R`\mathbin{*}`);
  }
  function contribution(cut, colored = false) {
    const right = wordTex(cut.right);
    const left = value(cut.left);
    return (
      (cut.left.length > 1 ? R`\bigl(` + left + R`\bigr)` : left) +
      R`\otimes ` +
      (colored ? R`\textcolor{#265d87}{` + right + '}' : right) +
      (cut.left.length ? '' : '=0')
    );
  }
  function collected(cut) {
    return cut.left.flatMap((term) => {
      const summands = data().coefficients.get(term.word + '|' + cut.right);
      if (summands.length < 2) return [];
      const sum = summands.reduce((n, item) => n + item.coefficient, 0);
      return [{ left: term.word, right: cut.right, basisTex: basis(term.word, cut.right), summands, sum }];
    });
  }

  function source(cut) {
    const total = data().total;
    const rows = [
      R`u` +
        ' &= ' +
        wordTex(word) +
        R`,\qquad (i_1,\ldots,i_j)=` +
        (cut.kept.length ? positionTex(cut) : '()'),
      R`c_{i_1}\cdots c_{i_j} &= ` + wordTex(cut.right),
      ...cut.gaps.map((gap) => integral(gap) + ' &= ' + value(gap.value)),
    ];
    if (cut.gaps.length > 1) rows.push(product(cut.gaps) + ' &= ' + value(cut.left));
    const blocks = [R`\begin{aligned}` + '\n' + rows.join(' \\\\\n') + '\n' + R`\end{aligned}`];
    const tensorLeft =
      cut.gaps.length === 1 ? integral(cut.gaps[0]) : R`\bigl(` + product(cut.gaps) + R`\bigr)`;
    blocks.push(tensorLeft + R`\otimes ` + wordTex(cut.right) + '=' + contribution(cut));
    for (const { left, right, basisTex, summands, sum } of collected(cut)) {
      const numbers = summands.map((item, i) => signed(item.coefficient, i)).join('');
      const combined = sum ? tensorTerm({ left, right, coefficient: sum }, true) : '0';
      blocks.push('(' + numbers + ')\\,(' + basisTex + ')=' + combined);
    }
    const sum = window.MESCopy.equationRows(
      R`\Delta(u)`,
      total.map((term, i) => tensorTerm(term, i === 0)),
    );
    blocks.push(R`\begin{aligned}` + '\n' + sum.join(' \\\\\n') + '.\n' + R`\end{aligned}`);
    return R`\begin{gathered}` + '\n' + blocks.join(' \\\\[3pt]\n') + '\n' + R`\end{gathered}`;
  }

  function vertices() {
    return [...letters]
      .map((letter, i) => {
        const [x, y] = coordinates(i, 128);
        const [tx, ty] = coordinates(i, 170);
        const interactive = i > 0 && i < last;
        const attrs = interactive
          ? 'role="button" tabindex="0" aria-pressed="false" aria-label="' +
            t(
              'Retain or omit letter ' + i + ', ' + letter,
              i + ' 番目の文字 ' + letter + ' を選択または解除',
            ) +
            '"'
          : 'aria-hidden="true"';
        const dy = interactive ? 5 : 4;
        return (
          `<g class="cp-vertex cp-letter-${letter}" data-vertex="${i}" ${attrs}>` +
          `<circle class="cp-hit" cx="${x}" cy="${y}" r="23"/><circle class="cp-ring" cx="${x}" cy="${y}" r="8.4"/>` +
          `<circle class="cp-node" cx="${x}" cy="${y}" r="4.5"/><text x="${tx}" y="${ty + dy}">c` +
          `<tspan dy="3" font-size="11" font-style="normal">${i}</tspan><tspan dy="-3"> = ${letter}</tspan></text></g>`
        );
      })
      .join('');
  }

  function controls() {
    const texts = [t('Previous contribution', '前の項'), t('Next contribution', '次の項')];
    const arrow = (move, label) =>
      '<button type="button" class="cp-arrow" data-cut-move="' +
      move +
      '" aria-label="' +
      label +
      '" title="' +
      label +
      '"><span aria-hidden="true">' +
      (move < 0 ? '‹' : '›') +
      '</span></button>';
    return (
      '<div class="cp-controls" role="group" aria-label="' +
      t('Nonzero contributions', '零でない項') +
      '">' +
      '<span class="cp-controls-label">' +
      t('Retained positions', '残す位置') +
      '</span>' +
      '<div class="cp-presets">' +
      arrow(-1, texts[0]) +
      '<div class="cp-choices">' +
      tour
        .map(
          (mask, i) =>
            '<button type="button" data-cut-frame="' +
            i +
            '" aria-pressed="false">' +
            math(mask === 2 ** word.length - 1 ? R`(1,\ldots,6)` : positionTex(data().cuts[mask])) +
            '</button>',
        )
        .join('') +
      '</div>' +
      arrow(1, texts[1]) +
      '</div></div>'
    );
  }

  function picture() {
    const title = t('Coproduct of ' + word, word + ' の余積');
    const instructions = t(
      'Select an interior letter to retain or omit it.',
      '内側の文字を選ぶと、その文字を残すかどうかを切り替えられます。',
    );
    const html =
      '<figure id="coproduct-diagram" class="coproduct-picture" aria-label="' +
      title +
      '">' +
      '<div class="cp-columns"><div class="cp-drawing"><svg viewBox="0 0 420 201" role="group" aria-labelledby="cp-title cp-desc">' +
      '<title id="cp-title">' +
      title +
      '</title><desc id="cp-desc">' +
      instructions +
      '</desc>' +
      '<path class="cp-base" d="M82 181 A128 128 0 0 1 338 181 Z"/>' +
      '<path class="cp-polygon"/><g class="cp-gaps"></g><path class="cp-chords"/>' +
      vertices() +
      '</svg><p class="cp-instruction">' +
      instructions +
      '</p></div>' +
      '<div class="cp-factors"><div class="cp-factor-label">' +
      t('Left factor', '左の因子') +
      '</div>' +
      '<ol class="cp-gap-list"></ol><div class="cp-product"></div>' +
      '<div class="cp-factor-label cp-right-label">' +
      t('Right factor', '右の因子') +
      '</div><div class="cp-right"></div></div></div>' +
      controls() +
      '<figcaption><div class="cp-contribution"><span>' +
      t('Contribution', 'この部分列の項') +
      '</span><div data-cut-contribution></div></div>' +
      '<div class="cp-total" aria-label="' +
      t('Coproduct', '余積') +
      '">' +
      math(R`\Delta(` + wordTex(word) + ')=') +
      data()
        .total.map(
          (term, i) => '<span data-total-term="' + i + '">' + math(tensorTerm(term, i === 0)) + '</span>',
        )
        .join('') +
      '</div><div class="cp-coefficient"></div></figcaption>' +
      '<span class="cp-status" role="status"></span></figure>';
    return window.MESCopy.workedBlock(html, source(data().cuts[initial]));
  }

  function mount(element, state = {}) {
    dispose?.();
    if (!element) return;
    if (state.coproductPicture?.word !== word)
      state.coproductPicture = { word, mask: initial, manual: false };
    const model = state.coproductPicture;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const host = element.closest('.worked-formula');
    const captions = element.querySelector('.cp-coefficient');
    const vertexGroups = [...element.querySelectorAll('[data-vertex]')];
    const presets = [...element.querySelectorAll('[data-cut-frame]')];
    let timer,
      visible = false,
      hover = false,
      focused = false;
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(
        (entries) => {
          visible = entries[entries.length - 1].intersectionRatio >= 0.25;
          schedule();
        },
        { threshold: [0, 0.25] },
      );

    function render(announce = false) {
      const { cuts, total } = data();
      const cut = cuts[model.mask];
      const frame = tour.indexOf(model.mask);
      element.dataset.frame = frame >= 0 ? String(frame) : 'custom';
      element.dataset.mask = String(model.mask);
      const stops = [0, ...cut.kept.map((i) => i + 1), last];
      const chords = stops.map((point, i) => (i ? 'L' : 'M') + coordinates(point, 128).join(' ')).join(' ');
      element.querySelector('.cp-polygon').setAttribute('d', chords + ' Z');
      element.querySelector('.cp-chords').setAttribute('d', chords);
      vertexGroups.forEach((node, i) => {
        const kept = cut.kept.includes(i - 1);
        node.dataset.retained = String(kept);
        if (i > 0 && i < last) node.setAttribute('aria-pressed', String(kept));
      });
      element.querySelector('.cp-gaps').innerHTML = cut.gaps
        .map((gap, j) => {
          const a = stops[j],
            b = stops[j + 1];
          const start = coordinates(a, 145).join(' '),
            end = coordinates(b, 145).join(' ');
          const [gx, gy] = coordinates((a + b) / 2, 145);
          const d = 'M' + start + ' A145 145 0 0 1 ' + end;
          return (
            `<g data-gap="${j}" data-zero="${!gap.value.length}" style="color:${colors[j]};--cp-delay:${j * 50}ms">` +
            `<defs><mask id="cp-reveal-${j}" maskUnits="userSpaceOnUse" x="0" y="0" width="420" height="201">` +
            `<path class="cp-reveal" d="${d}" pathLength="1"/></mask></defs>` +
            `<path class="cp-gap-guide" d="${d}"/><path class="cp-gap-ink" d="${d}" mask="url(#cp-reveal-${j})"/>` +
            `<circle cx="${gx}" cy="${gy}" r="7.8"/>` +
            `<text x="${gx}" y="${gy + 3.4}">${j + 1}</text></g>`
          );
        })
        .join('');
      element.querySelector('.cp-gap-list').innerHTML = cut.gaps
        .map((gap, j) => {
          const zero = !gap.value.length;
          return (
            '<li data-gap-factor="' +
            j +
            '" data-zero="' +
            zero +
            '" style="color:' +
            colors[j] +
            ';--cp-delay:' +
            j * 50 +
            'ms"><span class="cp-key" aria-hidden="true">' +
            (j + 1) +
            '</span>' +
            math(integral(gap) + '=' + value(gap.value)) +
            '</li>'
          );
        })
        .join('');
      element.querySelector('.cp-product').innerHTML =
        cut.gaps.length > 1 ? math(product(cut.gaps, true)) + ' ' + math('=' + value(cut.left)) : '';
      const retained = cut.kept.map((i) => 'c_{' + (i + 1) + '}').join('');
      element.querySelector('.cp-right').innerHTML = math(
        retained ? retained + '=' + wordTex(cut.right) : '1',
      );
      element.querySelector('[data-cut-contribution]').innerHTML = math(contribution(cut, true));
      element.querySelectorAll('[data-total-term]').forEach((node, i) => {
        const term = total[i];
        if (term.right === cut.right && cut.left.some((left) => left.word === term.left)) {
          node.setAttribute('aria-current', 'true');
        } else node.removeAttribute('aria-current');
      });
      let coefficientRows = '';
      for (const { basisTex, summands, sum } of collected(cut)) {
        const label = math(basisTex);
        coefficientRows +=
          '<div class="cp-coefficient-row"><span>' +
          t('Coefficient of ' + label, label + ' の係数') +
          '</span><span class="cp-sum">' +
          summands
            .map(
              ({ mask, coefficient }, i) =>
                '<span' +
                (model.mask === mask ? ' class="cp-current-sign"' : '') +
                '>' +
                math(signed(coefficient, i)) +
                '</span>',
            )
            .join('') +
          math('=' + sum) +
          '</span></div>';
      }
      captions.innerHTML = coefficientRows;
      presets.forEach((button, i) => button.setAttribute('aria-pressed', String(i === frame)));
      const currentSource = source(cut);
      if (host.dataset.workedTex !== currentSource) {
        host.dataset.workedTex = currentSource;
        host.querySelector('[data-copy-static] span').textContent = t('Copy LaTeX', 'LaTeX をコピー');
      }
      if (announce) {
        const positions = stops.slice(1, -1).join(', ') || t('none', 'なし');
        element.querySelector('.cp-status').textContent =
          t('Retained positions ', '残した位置 ') +
          positions +
          '. ' +
          t('Contribution ', 'この部分列の項 ') +
          (cut.left.length ? window.MESTeX.polynomial(cut.left) + ' ⊗ ' + (cut.right || '1') : '0');
      }
    }

    function move(direction) {
      const current = tour.indexOf(model.mask);
      const next =
        current < 0
          ? direction > 0
            ? tour[0]
            : tour[tour.length - 1]
          : tour[(current + direction + tour.length) % tour.length];
      choose(next, true);
    }
    function choose(mask, manual) {
      model.mask = mask;
      if (manual) model.manual = true;
      render(manual);
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (
        model.manual ||
        reduced.matches ||
        !visible ||
        hover ||
        focused ||
        document.hidden ||
        !element.isConnected
      )
        return;
      timer = setTimeout(() => {
        const current = tour.indexOf(model.mask);
        choose(tour[(current + 1) % tour.length], false);
      }, 5600);
    }

    function click(event) {
      const frame = event.target.closest('[data-cut-frame]');
      const arrow = event.target.closest('[data-cut-move]');
      const vertex = event.target.closest('[data-vertex][role="button"]');
      if (frame) choose(tour[Number(frame.dataset.cutFrame)], true);
      else if (arrow) move(Number(arrow.dataset.cutMove));
      else if (vertex) choose(model.mask ^ (1 << (Number(vertex.dataset.vertex) - 1)), true);
    }
    function keydown(event) {
      const vertex = event.target.closest('[data-vertex][role="button"]');
      if (!vertex) return;
      const pos = Number(vertex.dataset.vertex);
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) choose(model.mask ^ (1 << (pos - 1)), true);
      } else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const direction = event.key === 'ArrowRight' ? 1 : -1;
        vertexGroups[((pos - 1 + direction + word.length) % word.length) + 1].focus();
      }
    }
    const events = [
      [element, 'click', click],
      [element, 'keydown', keydown],
      [
        host,
        'pointerenter',
        (e) => {
          hover = e.pointerType !== 'touch';
          schedule();
        },
      ],
      [
        host,
        'pointerleave',
        () => {
          hover = false;
          schedule();
        },
      ],
      [
        host,
        'focusin',
        () => {
          focused = true;
          schedule();
        },
      ],
      [
        host,
        'focusout',
        (e) => {
          focused = host.contains(e.relatedTarget);
          schedule();
        },
      ],
      [document, 'visibilitychange', schedule],
      [reduced, 'change', schedule],
    ];
    events.forEach(([node, type, listener]) => node.addEventListener(type, listener));
    render();
    if (observer) observer.observe(element);
    else {
      visible = true;
      schedule();
    }
    dispose = () => {
      clearTimeout(timer);
      observer?.disconnect();
      events.forEach(([node, type, listener]) => node.removeEventListener(type, listener));
      dispose = null;
    };
  }

  window.coproductPicture = picture;
  window.mountCoproductPicture = mount;
  window.stopCoproductPicture = () => dispose?.();
})();
