(() => {
  'use strict';
  const A = window.FormalAlgebra,
    T = window.MESTeX,
    R = String.raw;
  const id = (name) => document.getElementById(name);
  let lang = 'en';
  try {
    lang = localStorage.getItem('formal-mes-language') === 'ja' ? 'ja' : 'en';
  } catch {}
  const t = (en, ja) => (lang === 'ja' ? ja : en);
  const state = {
    integral: { w: 'xxy', a: 'x', b: 'y', mode: 'indices', steps: false },
    product: { u: 'xy', v: 'xy' },
    coproduct: { w: 'xyxy' },
  };
  const icons = {
    integral: '<path d="M17 3c-4-2-6 0-7 5l-2 10c-.6 3-3.3 4-5.5 2.3M6 12h8"/>',
    product: '<path d="M3 6h3c4 0 6 12 11 12h4M3 18h3c2 0 3.4-2.6 5-5.7M14 8c1-1.3 2.1-2 3-2h4"/>',
    coproduct:
      '<circle cx="5" cy="12" r="2.2"/><circle cx="18.5" cy="5.5" r="2.2"/><circle cx="18.5" cy="18.5" r="2.2"/><path d="M7.2 12c5.5 0 4-6.5 9-6.5M7.2 12c5.5 0 4 6.5 9 6.5"/>',
    lattice: '<path d="m6 3-4 17m11-17L9 20m11-17-4 17M4.5 7h16M3 14h16"/>',
    book: '<path d="M3 5c3.5-.9 6.4-.3 9 1.5C14.6 4.7 17.5 4.1 21 5v13c-3.5-.9-6.4-.3-9 1.5C9.4 17.7 6.5 17.1 3 18zM12 6.5v13"/>',
    sliders:
      '<path d="M3 7h7m4 0h7M3 17h11m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    reset: '<path d="M3 11a9 9 0 1 1 2.5 7M3 5v6h6"/>',
    link: '<path d="M9 15l6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2"/>',
    shuffle: '<path d="M3 5h3c4 0 7 14 11 14h4M3 19h3c2 0 3-3 4-5m4-6c1-2 2-3 4-3h3"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.01M17 7h.01M12 12h.01M7 17h.01M17 17h.01" stroke-width="3"/>',
  };
  function icon(name, size = 18) {
    return (
      '<svg class="icon" width="' +
      size +
      '" height="' +
      size +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (icons[name] || icons.book) +
      '</svg>'
    );
  }
  function word(w) {
    return T.inline(T.word(w));
  }
  function poly(terms, mode = 'word') {
    return T.inline(T.polynomial(terms, mode));
  }
  const modes = { indices: ['Indices', '添字'], word: ['Word', '語'] };
  const drafts = new Map();
  function wordInput({ id: key, label, word: w, mode = 'word', max }) {
    const val = mode === 'indices' ? (A.toIndices(w) || []).join(', ') : w;
    const labelText = label.includes('<') ? key : label;
    const toggle = Object.entries(modes)
      .map(
        ([m, txt]) =>
          '<button type="button" data-mode="' +
          m +
          '" aria-pressed="' +
          (m === mode) +
          '">' +
          t(...txt) +
          '</button>',
      )
      .join('');
    const add =
      mode === 'word'
        ? ['x', 'y']
            .map(
              (c) =>
                '<button type="button" class="field-chip add-' +
                c +
                '" data-add="' +
                c +
                '" aria-label="' +
                t('Append ' + c, c + ' を末尾に追加') +
                '"><span class="plus">+</span> ' +
                c +
                '</button>',
            )
            .join('')
        : '';
    return (
      '<div class="field" data-field="' +
      key +
      '" data-mode-value="' +
      mode +
      '" data-max="' +
      max +
      '"><div class="field-top"><label for="' +
      key +
      '" class="field-label">' +
      label +
      '</label><div class="mode-switch" role="group" aria-label="' +
      labelText +
      ' · ' +
      t('Notation', '表記') +
      '">' +
      toggle +
      '</div></div><div class="field-row"><input class="field-input" id="' +
      key +
      '" name="' +
      key +
      '" type="text" value="' +
      val +
      '" placeholder="' +
      (mode === 'word' ? '1' : '()') +
      '" autocapitalize="off" autocomplete="off" spellcheck="false" aria-describedby="' +
      key +
      '-error">' +
      add +
      '</div><div id="' +
      key +
      '-error" class="field-errors" aria-live="polite"></div></div>'
    );
  }
  function bindWordInput(panel, key, onWord, onMode) {
    const field = panel.querySelector('[data-field="' + key + '"]');
    const input = field.querySelector('input'),
      mode = field.dataset.modeValue,
      max = Number(field.dataset.max);
    const error = field.querySelector('.field-errors');
    const showError = (msg) => {
      drafts.set(key, { mode, raw: input.value });
      error.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
      panel.classList.add('has-input-error');
      MESCopy.set(panel, null);
      if (!panel.querySelector('.invalid-notice')) {
        const notice = document.createElement('p');
        notice.className = 'invalid-notice';
        notice.textContent = t(
          'The calculation will appear when the input is valid.',
          '入力を修正すると計算結果が表示されます。',
        );
        panel.appendChild(notice);
      }
    };
    function parse(raw) {
      const s = raw.trim();
      if (mode === 'word') {
        if (!/^(?:[xy]*|1)$/.test(s))
          throw Error(
            t('Use x and y, or 1 for the empty word.', 'x と y を入力してください。空語は 1 です。'),
          );
        return s === '1' ? '' : s;
      }
      if (s === '' || s === '()') return '';
      const body = s.startsWith('(') && s.endsWith(')') ? s.slice(1, -1) : s;
      const syntax = t(
        'Use nonnegative integers separated by commas, for example 0, 1.',
        '0 以上の整数をコンマで区切って入力してください（例：0, 1）。',
      );
      if (!/^[0-9]+(?:\s*[,、]\s*[0-9]+)*$/.test(body)) throw Error(syntax);
      const nums = body.split(/[,、]/).map(Number);
      if (nums.some((k) => !Number.isSafeInteger(k) || k < 0)) throw Error(syntax);
      if (nums.reduce((n, k) => n + k + 1, 0) > max) throw Error(lengthError());
      return A.fromIndices(nums);
    }
    function lengthError() {
      return t(
        'Use at most ' + max + ' letters in this word.',
        '語の長さは ' + max + ' 文字以下にしてください。',
      );
    }
    function commit(raw, focus, caret, source) {
      let next;
      try {
        next = parse(raw);
        if (next.length > max) throw Error(lengthError());
      } catch (e) {
        showError(e.message);
        return;
      }
      drafts.delete(key);
      panel.classList.remove('has-input-error');
      onWord(next);
      if (focus) {
        const replacement = id(key);
        if (!replacement) return;
        if (source === 'input' && mode === 'indices') replacement.value = raw;
        replacement.focus({ preventScroll: true });
        if (caret !== null) replacement.setSelectionRange(caret, caret);
      }
    }
    const draft = drafts.get(key);
    if (draft?.mode === mode) {
      input.value = draft.raw;
      try {
        if (parse(input.value).length > max) throw Error(lengthError());
      } catch (e) {
        showError(e.message);
      }
    }
    input.addEventListener('input', (ev) => {
      if (!ev.isComposing) commit(input.value, true, input.selectionStart, 'input');
    });
    input.addEventListener('compositionend', () => commit(input.value, true, input.selectionStart, 'input'));
    for (const btn of field.querySelectorAll('[data-add]'))
      btn.addEventListener('click', () => {
        commit((input.value === '1' ? '' : input.value) + btn.dataset.add, false, null);
        panel
          .querySelector('[data-field="' + key + '"] [data-add="' + btn.dataset.add + '"]')
          ?.focus({ preventScroll: true });
      });
    for (const btn of field.querySelectorAll('[data-mode]'))
      btn.addEventListener('click', () => {
        if (btn.dataset.mode === mode) return;
        let w;
        try {
          w = parse(input.value);
        } catch (e) {
          showError(e.message);
          return;
        }
        const invalid = panel.querySelector('[aria-invalid="true"]');
        if (invalid) {
          invalid.focus({ preventScroll: true });
          return;
        }
        if (btn.dataset.mode === 'indices' && A.toIndices(w) === null) {
          error.textContent = t('A word ending in x has no index.', '末尾が x の語には添字がありません。');
          return;
        }
        onMode(btn.dataset.mode);
        panel
          .querySelector('[data-field="' + key + '"] [data-mode="' + btn.dataset.mode + '"]')
          ?.focus({ preventScroll: true });
      });
  }
  window.DemoUI = { word, poly, wordInput, bindWordInput, icon, t };

  function integral(panel) {
    const m = state.integral,
      { a, w, b, mode } = m;
    const integralTex = (start, v, end) => 'I(' + start + ';' + (v || '1') + ';' + end + ')';
    const endpoint = (key, label) =>
      '<fieldset class="endpoint-group"><legend>' +
      label +
      '</legend><div class="toggle-group">' +
      ['x', 'y']
        .map(
          (c) =>
            '<button type="button" data-end="' +
            key +
            '" data-letter="' +
            c +
            '" aria-pressed="' +
            (c === m[key]) +
            '">' +
            word(c) +
            '</button>',
        )
        .join('') +
      '</div></fieldset>';
    const equation = integralTex(a, w, b) + '=' + T.polynomial(A.integral(a, w, b));
    const recursion =
      w && a === 'x' && b === 'y'
        ? A.integralSteps(w).map(
            ({ factor, inner }) =>
              '-' +
              T.word(factor) +
              '*' +
              integralTex('x', inner, 'y') +
              ',\\qquad ' +
              integralTex('x', inner, 'y') +
              '=' +
              T.polynomial(A.integral('x', inner, 'y')),
          )
        : [];
    const steps = recursion.length
      ? '<details id="recursion" ' +
        (m.steps ? 'open' : '') +
        '><summary>' +
        t('First recursion step', '再帰の最初の段階') +
        '</summary>' +
        recursion.map(T.display).join('') +
        '</details>'
      : '';
    panel.innerHTML =
      '<div class="setup">' +
      wordInput({ id: 'integral-word', label: T.inline('w'), word: w, mode, max: A.limits.integral }) +
      '<div class="endpoint-pair">' +
      endpoint('a', T.inline('\\alpha')) +
      endpoint('b', T.inline('\\beta')) +
      '</div></div><div class="calculation">' +
      T.display(equation) +
      steps +
      '</div>';
    MESCopy.set(panel, () => {
      if (!panel.querySelector('#recursion')?.open) return equation;
      const rows = [equation, ...recursion].map((row) => '&' + row);
      return '\\begin{aligned}\n' + rows.join(' \\\\\n') + '\n\\end{aligned}';
    });
    bindWordInput(
      panel,
      'integral-word',
      (next) => {
        m.w = next;
        integral(panel);
      },
      (next) => {
        m.mode = next;
        integral(panel);
      },
    );
    panel.querySelectorAll('[data-end]').forEach(
      (btn) =>
        (btn.onclick = () => {
          m[btn.dataset.end] = btn.dataset.letter;
          integral(panel);
          panel
            .querySelector('[data-end="' + btn.dataset.end + '"][data-letter="' + btn.dataset.letter + '"]')
            .focus({ preventScroll: true });
        }),
    );
    const detail = id('recursion');
    if (detail)
      detail.ontoggle = () => {
        m.steps = detail.open;
      };
  }
  function notation() {
    const entries = [
      [
        R`\mathfrak H=\mathbb Q\langle x,y\rangle`,
        t(
          'The space of words in $x$ and $y$ over $\\mathbb Q$. The empty word is $1$.',
          '$x,y$ の語を基底とする $\\mathbb Q$ 上のベクトル空間。空語は $1$ で表す。',
        ),
      ],
      [
        R`(k_1,\ldots,k_r)`,
        t(
          R`The index of $x^{k_1}y\cdots x^{k_r}y$, where each $k_i\geq0$. For example, $yxy$ has index $(0,1)$.`,
          R`$x^{k_1}y\cdots x^{k_r}y$ に対応する添字。各 $k_i$ は $0$ 以上である。例えば $yxy$ の添字は $(0,1)$ である。`,
        ),
        R`yxy=x^0yx^1y\longleftrightarrow(0,1)`,
      ],
      [
        R`I(\alpha;w;\beta)`,
        t(
          'The formal iterated integral of $w$ from $\\alpha$ to $\\beta$.',
          '$\\alpha$ から $\\beta$ への語 $w$ の形式的反復積分。',
        ),
      ],
      [R`u*v`, t('The product of two words in the word algebra.', '語の代数における二つの語の積。')],
      [
        R`\tau(w)`,
        t(
          'The reflection reverses the word and exchanges $x$ and $y$.',
          '語の順序を逆にして $x$ と $y$ を入れ替える反転。',
        ),
      ],
      [
        R`\Delta(w)`,
        t(
          'The coproduct of $w$, given by the sum over its cuts.',
          '$w$ の切断について和を取って得られる余積。',
        ),
      ],
      [
        R`G^{\!f}(k_1,\ldots,k_r)`,
        t(
          R`The class of $x^{k_1}y\cdots x^{k_r}y$ for $k_i\geq1$.`,
          R`$k_i\geq1$ に対する語 $x^{k_1}y\cdots x^{k_r}y$ の類。`,
        ),
      ],
    ];
    id('notation').innerHTML =
      '<div class="dialog-head"><h2 id="notation-title">' +
      t('Notation', '記号') +
      '</h2><button class="dialog-close" aria-label="' +
      t('Close notation', '閉じる') +
      '">' +
      icon('close') +
      '</button></div><dl>' +
      entries
        .map(
          ([k, v, example]) =>
            '<dt>' +
            T.inline(k) +
            '</dt><dd>' +
            (example ? MESCopy.workedBlock(T.prose(v), example) : T.prose(v)) +
            '</dd>',
        )
        .join('') +
      '</dl>';
    id('notation').setAttribute('aria-labelledby', 'notation-title');
    id('notation').querySelector('button').onclick = () => id('notation').close();
  }
  const sections = [
    ['product', '2'],
    ['integral', '3'],
    ['coproduct', '3'],
    ['quotient', '4'],
    ['zeta', '5'],
    ['combinatorial', '6'],
    ['bi-series', '7'],
    ['operators', '8'],
    ['lie', '9'],
    ['dimensions', '10'],
    ['duality', '11'],
    ['comparison', '12'],
  ];
  const extras = [
    {
      id: 'lattice',
      title: ['Classical multiple Eisenstein series', '古典的な多重アイゼンシュタイン級数'],
      body() {
        const para = (en, ja) => '<p>' + T.prose(t(en, ja)) + '</p>';
        return (
          para(
            R`Let $\tau$ lie in the upper half-plane. We define the order $\succ$ on $\mathbb Z\tau+\mathbb Z$ for $\lambda_1,\lambda_2\in\mathbb Z\tau+\mathbb Z$ by`,
            R`$\tau$ を上半平面の点とする。$\lambda_1,\lambda_2\in\mathbb Z\tau+\mathbb Z$ に対し、格子上の順序 $\succ$ を次で定める。`,
          ) +
          T.display(R`\lambda_1\succ\lambda_2\ \Longleftrightarrow\ \lambda_1-\lambda_2\in P,`) +
          para(
            R`where $P$, the set of positive lattice points, is defined by`,
            R`ここで正の格子点の集合 $P$ は次で定める。`,
          ) +
          T.display(
            R`P=\{m\tau+n\in\mathbb Z\tau+\mathbb Z\mid m>0\ \text{ or }\ (m=0,\ n>0)\}.`.replace(
              ' or ',
              t(' or ', ' または '),
            ),
          ) +
          window.classicalLatticeFigure() +
          para(
            R`For $k_1\geq3$, $k_2,\dots,k_r\geq2$ the multiple Eisenstein series are defined by`,
            R`$k_1\geq3$, $k_2,\dots,k_r\geq2$ に対し、多重アイゼンシュタイン級数を次で定める。`,
          ) +
          T.display(
            R`\mathbb G_{k_1,\ldots,k_r}(\tau)=\sum_{\substack{\lambda_1\succ\cdots\succ\lambda_r\succ0\\\lambda_i\in\mathbb Z\tau+\mathbb Z}}\frac{1}{\lambda_1^{k_1}\cdots\lambda_r^{k_r}}.`,
          ) +
          para(
            R`By $k=k_1+\dots+k_r$ we denote its weight and by $r$ its depth. For $k_1=2$ we use Eisenstein summation. With $\mathbb Z_M=\{m\in\mathbb Z:|m|<M\}$ this gives`,
            R`$k=k_1+\dots+k_r$ を重さ、$r$ を深さという。$k_1=2$ の場合にはアイゼンシュタイン和を用いる。$\mathbb Z_M=\{m\in\mathbb Z:|m|<M\}$ とおくと次式を得る。`,
          ) +
          T.display(
            R`\mathbb G_{k_1,\ldots,k_r}(\tau)=\lim_{M\to\infty}\lim_{N\to\infty}\sum_{\substack{\lambda_1\succ\cdots\succ\lambda_r\succ0\\\lambda_i\in\mathbb Z_M\tau+\mathbb Z_N}}\frac{1}{\lambda_1^{k_1}\cdots\lambda_r^{k_r}}.`,
          ) +
          '<h2 id="fourier-heading">' +
          t('Fourier expansion', 'フーリエ展開') +
          '</h2>' +
          para(
            R`We write $q=e^{2\pi i\tau}$. For $k_i\geq2$ the constant term of $\mathbb G_{k_1,\ldots,k_r}$ is $\zeta(k_1,\ldots,k_r)$. The <a href="#bi-series/example">bi-multiple Eisenstein series</a> take the word $x^{k_1}y\cdots x^{k_r}y$ as their argument. See Chapter 6 of <a href="https://arxiv.org/abs/2608.02230"><cite>Multiple Zeta Values</cite></a>.`,
            R`$q=e^{2\pi i\tau}$ とおく。$k_i\geq2$ のとき、$\mathbb G_{k_1,\ldots,k_r}$ の定数項は $\zeta(k_1,\ldots,k_r)$ である。<a href="#bi-series/example">双多重アイゼンシュタイン級数</a>では、語 $x^{k_1}y\cdots x^{k_r}y$ を用いる。<a href="https://arxiv.org/abs/2608.02230"><cite>Multiple Zeta Values</cite></a> 第6章参照。`,
          ) +
          classicalExample('classical-fourier') +
          window.classicalResults(classicalExample('classical-derivative'))
        );
      },
    },
    {
      id: 'reference',
      title: ['References', '参考文献'],
      body() {
        return MESReferenceSection('reference');
      },
    },
  ];
  const articles = [
    ...window.coreChapters,
    ...window.structureChapters,
    ...window.furtherChapters,
    ...extras,
  ];
  const byId = new Map(articles.map((article) => [article.id, article]));
  const ordered = sections.map(([key]) => byId.get(key));
  const groupNames = [
    ['Words, integrals and quotients', '語、積分と商'],
    ['Realizations and algebraic structures', '実現と代数構造'],
    ['Dimensions, duality and comparison', '次元、双対性と他の表示'],
  ];
  const groups = [ordered.slice(0, 5), ordered.slice(5, 9), ordered.slice(9)];
  const mathTools = new Set([
    'product',
    'integral',
    'coproduct',
    'quotient',
    'zeta',
    'operators',
    'comparison',
    'lie',
    'combinatorial',
    'bi-series',
  ]);
  const currentRoute = () => {
    const fragment = location.hash.slice(1).split('/')[0];
    return byId.has(fragment) ? fragment : 'contents';
  };
  function tocLink(article, number, compact = false) {
    const selected = currentRoute() === article.id ? ' aria-current="page"' : '';
    return (
      '<a class="toc-item" href="#' +
      article.id +
      '"' +
      selected +
      '><span class="toc-section">' +
      (number ? '§ ' + number : '') +
      '</span><span><span class="toc-title">' +
      T.prose(t(...article.title)) +
      '</span>' +
      (!compact ? '<span class="toc-desc">' + T.prose(t(...article.description)) + '</span>' : '') +
      '</span></a>'
    );
  }
  const classicalTopics = [
    ['lattice', 'Lattice sums and order', '格子和と順序'],
    ['lattice/fourier', 'Fourier expansions', 'フーリエ展開'],
    ['lattice/results', 'Derivatives and relations', '微分と関係式'],
    [
      'lattice/grading',
      'Weight grading and the $\\mathfrak{sl}_2$-action',
      '重さによる次数付けと $\\mathfrak{sl}_2$ 作用',
    ],
  ];
  function classicalLinks(sidebar = false) {
    return classicalTopics
      .map(
        ([route, en, ja]) =>
          '<a href="#' +
          route +
          '"' +
          (sidebar && route === 'lattice' && currentRoute() === 'lattice' ? ' aria-current="page"' : '') +
          '>' +
          T.prose(t(en, ja)) +
          '</a>',
      )
      .join('');
  }
  function contents() {
    const biography = t(
      'https://en.wikipedia.org/wiki/Gotthold_Eisenstein',
      'https://ja.wikipedia.org/wiki/フェルディナント・ゴットホルト・マックス・アイゼンシュタイン',
    );
    const biographyLabel = t(
      'Gotthold Eisenstein on Wikipedia',
      'ゴットホルト・アイゼンシュタインの略歴（ウィキペディア）',
    );
    const chapters = groups
      .map(
        (group, i) =>
          '<section class="toc-group"><h3>' +
          t(...groupNames[i]) +
          '</h3>' +
          group.map((a) => tocLink(a, sections.find(([k]) => k === a.id)[1])).join('') +
          '</section>',
      )
      .join('');
    return (
      '<section class="cover"><div class="cover-text"><h1>' +
      t('Multiple<br>Eisenstein Series', '多重<br>アイゼンシュタイン級数') +
      '</h1><p class="cover-intro">' +
      t(
        'An interactive guide to multiple Eisenstein series and their formal algebra.',
        '多重アイゼンシュタイン級数とその形式的な代数構造を、計算例とともに解説します。',
      ) +
      '</p><div class="cover-links"><a href="#contents/classical">' +
      t('Classical series', '古典的な級数') +
      '</a><a href="#contents/formal">' +
      t('Formal series', '形式的な級数') +
      '</a><a href="' +
      MESBibliography.indexURL +
      '">' +
      t('MES bibliography', '多重アイゼンシュタイン級数の文献集') +
      '</a></div></div><figure class="sum-cover"></figure></section>' +
      '<section class="contents-section classical-index" id="classical-contents"><div class="contents-heading"><h2>' +
      t('Classical multiple Eisenstein series', '古典的多重アイゼンシュタイン級数') +
      '</h2></div><div class="classical-index-links">' +
      classicalLinks() +
      '</div></section>' +
      '<section class="contents-section" id="formal-contents"><div class="contents-heading"><h2>' +
      t('Formal multiple Eisenstein series', '形式的多重アイゼンシュタイン級数') +
      '</h2><a class="section-source" href="manuscript.pdf">' +
      icon('book', 16) +
      t(
        'Formal multiple Eisenstein series revisited (PDF)',
        'Formal multiple Eisenstein series revisited（英語 PDF）',
      ) +
      '</a></div><div class="contents-grid">' +
      chapters +
      '</div></section>' +
      MESReferenceSection('contents') +
      '<div class="eisenstein-path" id="eisenstein-walk"><a class="eisenstein-walker" href="' +
      biography +
      '" aria-label="' +
      biographyLabel +
      '" title="' +
      biographyLabel +
      '"></a></div>'
    );
  }
  function topicSidebar() {
    const list = groups
      .map(
        (group, i) =>
          '<div class="side-group"><p>' +
          t(...groupNames[i]) +
          '</p>' +
          group.map((a) => tocLink(a, sections.find(([k]) => k === a.id)[1], true)).join('') +
          '</div>',
      )
      .join('');
    const classical =
      '<div class="side-group side-section"><p><a href="#contents/classical">' +
      t('Classical series', '古典的な級数') +
      '</a></p><div class="side-classical">' +
      classicalLinks(true) +
      '</div></div>';
    const formal =
      '<div class="side-section"><p><a href="#contents/formal">' +
      t('Formal series', '形式的な級数') +
      '</a></p>' +
      list +
      '</div>';
    return (
      '<aside class="topic-sidebar"><h2><a href="#contents">' +
      t('Contents', '目次') +
      '</a></h2>' +
      (currentRoute() === 'lattice' ? classical + formal : formal + classical) +
      '<div class="side-group">' +
      tocLink(byId.get('reference'), '', true) +
      '</div></aside>'
    );
  }
  function exampleCaption(panelId) {
    return (
      '<div class="example-caption">' +
      icon('sliders', 16) +
      '<span>' +
      t('Example', '計算例') +
      '</span>' +
      MESCopy.button(panelId) +
      '</div>'
    );
  }
  function classicalExample(panelId) {
    return (
      '<div class="inline-example">' + exampleCaption(panelId) + '<div id="' + panelId + '"></div></div>'
    );
  }
  function exampleSlot(key) {
    const related = {
      product:
        '<a href="#product/zero">' +
        t('A zero entry', '0 を含む例') +
        '</a> · <a href="#product/mixed">' +
        t('A word ending in x', '末尾が x の語') +
        '</a>',
      integral:
        '<button data-carry="product">' +
        t('Multiply this word by xy', 'この語と xy の積') +
        '</button> · <button data-carry="coproduct">' +
        t('Take its coproduct', 'この語の余積') +
        '</button>',
      'bi-series': '<a href="#lattice">' + t('The classical lattice sum', '古典的な格子和') + '</a>',
    };
    return (
      '<div class="inline-example" id="inline-example">' +
      exampleCaption('workspace') +
      '<div id="workspace" class="workspace"></div>' +
      (related[key] ? '<div class="compare-links">' + related[key] + '</div>' : '') +
      '</div>'
    );
  }
  function mountExample(key) {
    const panel = id('workspace');
    if (!panel) return;
    if (key === 'integral') integral(panel);
    else if (key === 'product' || key === 'coproduct') window.ExplorerViews[key](panel, state);
    else if (key === 'lie') window.renderLieBracket(panel, state);
    else if (['combinatorial', 'bi-series'].includes(key)) window.renderFourier(panel, state, key);
    else window.renderWordExample(panel, state, key);
  }
  function articlePage(a) {
    const index = ordered.indexOf(a);
    const previous = ordered[index - 1],
      next = ordered[index + 1];
    const label =
      index >= 0
        ? t('Formal series', '形式的な級数') + ' · § ' + sections[index][1]
        : a.id === 'lattice'
          ? t('Classical series', '古典的な級数')
          : t('References', '参考文献');
    const content = a.body().replace('<!--example-tool-->', () => exampleSlot(a.id));
    const navigator =
      index >= 0
        ? '<nav class="chapter-end" aria-label="' +
          t('Chapter navigation', '前後の章') +
          '">' +
          (previous
            ? '<a href="#' +
              previous.id +
              '"><small>' +
              t('Previous', '前の項目') +
              '</small>' +
              T.prose(t(...previous.title)) +
              '</a>'
            : '<a href="#contents"><small>' +
              t('Overview', '全体') +
              '</small>' +
              t('Contents', '目次') +
              '</a>') +
          (next
            ? '<a href="#' +
              next.id +
              '"><small>' +
              t('Next', '次の項目') +
              '</small>' +
              T.prose(t(...next.title)) +
              '</a>'
            : '<a href="#reference"><small>' +
              t('Further reading', '関連文献') +
              '</small>' +
              t('References', '参考文献') +
              '</a>') +
          '</nav>'
        : '';
    return (
      '<div class="reading-layout">' +
      topicSidebar() +
      '<article class="reader"><p class="breadcrumbs"><a href="#contents">' +
      t('Contents', '目次') +
      '</a><span>/</span>' +
      label +
      '</p><h1>' +
      T.prose(t(...a.title)) +
      '</h1><div class="article-prose">' +
      content +
      '</div>' +
      (a.id === 'reference' ? '' : MESReferenceSection(a.id)) +
      navigator +
      '</article></div>'
    );
  }
  function render() {
    window.stopFourier();
    window.stopClassicalDerivative();
    window.stopCoproductPicture();
    const key = currentRoute();
    const a = byId.get(key);
    document.documentElement.lang = lang;
    const brand = t('Multiple Eisenstein Series', '多重アイゼンシュタイン級数');
    document.title = a ? t(...a.title).replace(/\$[^$]*\$/g, 'sl₂') + ' | ' + brand : brand;
    id('site-name').textContent = brand;
    id('skip-link').textContent = t('Skip to content', '本文へ');
    id('main-nav').setAttribute('aria-label', t('Main navigation', 'メインナビゲーション'));
    id('main-nav').innerHTML =
      [
        ['contents/classical', t('Classical series', '古典的な級数')],
        ['contents/formal', t('Formal series', '形式的な級数')],
        ['reference', t('References', '文献')],
      ]
        .map(
          ([k, txt]) =>
            '<a href="#' +
            k +
            '"' +
            (key === k ||
            location.hash === '#' + k ||
            (key === 'lattice' && k === 'contents/classical') ||
            (ordered.includes(a) && k === 'contents/formal')
              ? ' class="current"'
              : '') +
            '>' +
            txt +
            '</a>',
        )
        .join('') +
      '<button class="nav-notation" id="notation-button">' +
      t('Notation', '記号') +
      '</button>';
    document
      .querySelectorAll('[data-lang]')
      .forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
    id('reading').innerHTML = a ? articlePage(a) : contents();
    if (a && mathTools.has(key)) mountExample(key);
    if (key === 'coproduct') window.mountCoproductPicture(id('coproduct-diagram'), state);
    if (key === 'lattice') {
      window.renderFourier(id('classical-fourier'), state, 'classical');
      window.renderClassicalDerivative(id('classical-derivative'), state);
    }
    id('reading')
      .querySelectorAll('[data-carry]')
      .forEach(
        (btn) =>
          (btn.onclick = () => {
            const invalid = id('workspace').querySelector('[aria-invalid="true"]');
            if (invalid) {
              invalid.focus();
              return;
            }
            const w = state.integral.w;
            if (btn.dataset.carry === 'product')
              window.openExplorer('product', { u: w, v: 'xy', mode: 'word' });
            else window.openExplorer('coproduct', { w, mode: A.toIndices(w) === null ? 'word' : 'indices' });
          }),
      );
    window.MESCover.stop();
    if (!a) window.MESCover.mount(document.querySelector('.sum-cover'));
    notation();
    id('notation-button').onclick = () => id('notation').showModal();
    id('footer').innerHTML =
      '<span>' + brand + '</span><a href="#contents">' + t('Table of contents', '目次') + '</a>';
  }
  function scrollRoute() {
    const target = {
      '#contents/formal': 'formal-contents',
      '#contents/classical': 'classical-contents',
      '#contents/eisenstein': 'eisenstein-walk',
      '#lattice/results': 'classical-results',
      '#lattice/fourier': 'fourier-heading',
      '#lattice/example': 'classical-lattice',
      '#lattice/derivative': 'classical-derivative',
      '#coproduct/diagram': 'coproduct-diagram',
      '#lie/elements': 'lie-elements',
      '#lattice/grading': 'classical-grading',
    }[location.hash];
    if (target) {
      id(target)?.scrollIntoView({ behavior: 'instant' });
      return;
    }
    const inside = ['example', 'zero', 'mixed'].includes(location.hash.split('/')[1]);
    if (inside && id('inline-example')) {
      id('inline-example').scrollIntoView({ behavior: 'instant' });
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
    id('reading').focus({ preventScroll: true });
  }
  window.openExplorer = (key, params = {}) => {
    if (!mathTools.has(key)) return;
    drafts.clear();
    Object.assign((state[key] ||= {}), params);
    if (key === 'integral' && A.toIndices(state.integral.w) === null) state.integral.mode = 'word';
    const url = '#' + key + '/example';
    if (location.hash !== url) history.pushState(null, '', url);
    render();
    scrollRoute();
  };
  document.querySelectorAll('[data-lang]').forEach(
    (btn) =>
      (btn.onclick = () => {
        const anchor = document
          .elementFromPoint(window.innerWidth / 2, Math.min(100, window.innerHeight / 3))
          ?.closest('.inline-example,.article-prose h2,.article-prose p');
        const content = id('reading');
        const elements = () => [
          ...content.querySelectorAll('.inline-example,.article-prose h2,.article-prose p'),
        ];
        const pos = anchor ? elements().indexOf(anchor) : -1,
          offset = anchor?.getBoundingClientRect().top;
        lang = btn.dataset.lang;
        try {
          localStorage.setItem('formal-mes-language', lang);
        } catch {}
        render();
        if (pos >= 0 && elements()[pos])
          window.scrollBy({ top: elements()[pos].getBoundingClientRect().top - offset, behavior: 'instant' });
      }),
  );
  id('skip-link').onclick = (e) => {
    e.preventDefault();
    id('reading').focus();
  };
  id('notation').onclick = (e) => {
    if (e.target === id('notation')) {
      const r = e.target.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        e.target.close();
    }
  };
  function restoreRoute() {
    const preset = location.hash;
    if (preset === '#product/zero' || preset === '#product/mixed') {
      drafts.delete('product-left');
      drafts.delete('product-right');
      const zero = preset === '#product/zero';
      state.product = {
        u: zero ? 'y' : 'x',
        v: 'xy',
        leftMode: zero ? 'indices' : 'word',
        rightMode: 'indices',
        outputMode: 'indices',
      };
    }
    render();
    if (location.hash) scrollRoute();
  }
  addEventListener('hashchange', restoreRoute);
  restoreRoute();
})();
