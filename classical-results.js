(() => {
  'use strict';

  window.classicalResults = function classicalResults(derivativeExample) {
    const R = String.raw,
      T = window.MESTeX,
      t = window.DemoUI.t;
    const p = (en, ja, example) => {
      const html = '<p>' + T.prose(t(en, ja)) + '</p>';
      return example ? window.MESCopy.workedBlock(html, example) : html;
    };
    const h = (en, ja, id = '') =>
      '<h2' + (id ? ' id="' + id + '"' : '') + '>' + T.prose(t(en, ja)) + '</h2>';

    return [
      h('Derivatives and relations', '微分と関係式', 'classical-results'),
      p(
        R`For $k>0$ let $\mathcal E_k$ be the $\QQ$-span of the classical series $\GG_{k_1,\ldots,k_r}$ with $r\geq1$, all $k_j\geq2$ and $k_1+\cdots+k_r=k$. Set $\mathcal E_0=\QQ$ and $\mathcal E=\sum_{k\geq0}\mathcal E_k$. Bachmann, Kanno and Maesaka proved that the derivative takes $\mathcal E_k$ into $\mathcal E_{k+2}$. In the normalization of the lattice sum, the operator and its value on $\GG_2$ are`,
        R`$k>0$ に対し、$r\geq1$、すべての $k_j\geq2$ および $k_1+\cdots+k_r=k$ を満たす古典的な級数 $\GG_{k_1,\ldots,k_r}$ の $\QQ$ 線形包を $\mathcal E_k$ とする。$\mathcal E_0=\QQ,\ \mathcal E=\sum_{k\geq0}\mathcal E_k$ と置く。Bachmann、Kanno、Maesaka は、微分が $\mathcal E_k$ を $\mathcal E_{k+2}$ に写すことを示した。上の格子和の正規化では、この作用素と $\GG_2$ における値は次式で与えられる。`,
      ),
      window.MESCopy.worked(
        R`D=2\pi i\frac{d}{d\tau}=(2\pi i)^2q\frac{d}{dq},\qquad D\GG_2=3\GG_4-4\GG_{2,2}.`,
      ),
      p(
        R`For the derivative formula of Bachmann, Kanno and Maesaka, put $z_k=x^{k-1}y$ and $w=z_{k_1}\cdots z_{k_r}$ with all $k_i\geq2$. Extend $\mathbb G(w)=\mathbb G_{k_1,\ldots,k_r}$ linearly. Write $\shuffle$ for the shuffle of words in $x,y$ and $\ast$ for the harmonic product on the letters $z_k$. With the Drop1 operator $\mathcal D$ of Hirose, Maesaka, Seki and Watanabe, their formula is`,
        R`Bachmann、Kanno、Maesaka の微分公式では $z_k=x^{k-1}y$ とし、すべての $k_i\geq2$ に対して $w=z_{k_1}\cdots z_{k_r}$ と置く。$\mathbb G(w)=\mathbb G_{k_1,\ldots,k_r}$ を線形に拡張する。$\shuffle$ を $x,y$ の語のシャッフル積、$\ast$ を文字 $z_k$ に関する調和積とする。Hirose、Maesaka、Seki、Watanabe の Drop1 作用素 $\mathcal D$ を用いると、微分公式は次のように書ける。`,
      ),
      T.display(
        R`2\pi i\frac{d}{d\tau}\mathbb G(w)=\mathbb G\!\left(\mathcal D(w\shuffle z_2-w\ast z_2)\right).`,
      ),
      '<details class="drop-definition"><summary>' +
        t('The Drop1 operator in this formula', 'この公式で用いる Drop1 作用素') +
        '</summary>' +
        p(
          R`In $w\shuffle z_2-w\ast z_2$ each word has at most one index equal to $1$. On words with all indices at least $2$, $\mathcal D$ is the identity. For $k_1,\ldots,k_r,\ell_1,\ldots,\ell_s\geq2$ with $r\geq1$ and $s\geq0$, write $z_{\boldsymbol k}=z_{k_1}\cdots z_{k_r}$ and $z_{\boldsymbol\ell}=z_{\ell_1}\cdots z_{\ell_s}$. Theorem 4.7 gives`,
          R`$w\shuffle z_2-w\ast z_2$ の各語で、$1$ に等しい添字は高々一つである。すべての添字が $2$ 以上の語には $\mathcal D$ は恒等写像として作用する。$k_1,\ldots,k_r,\ell_1,\ldots,\ell_s\geq2$、$r\geq1$、$s\geq0$ として、$z_{\boldsymbol k}=z_{k_1}\cdots z_{k_r}$、$z_{\boldsymbol\ell}=z_{\ell_1}\cdots z_{\ell_s}$ と書けば、同論文の定理 4.7 は次式を与える。`,
        ) +
        T.display(R`\begin{aligned}
           \mathcal D(z_{\boldsymbol k}z_1z_{\boldsymbol\ell})&=z_{\boldsymbol k}z_1z_{\boldsymbol\ell}\\
           &\quad+\sum_{j=0}^r(-1)^{r-j}z_{k_1}\cdots z_{k_j}\ast
           \Bigl(\bigl((z_{k_r}\cdots z_{k_{j+1}})^\star\ast z_{\boldsymbol\ell}\bigr)\shuffle z_1\Bigr).
           \end{aligned}`) +
        p(
          R`Here $v^\star$ is the sum over all ways of replacing commas between adjacent indices of $v$ by plus signs. An empty word equals $1$. The shuffle sums over all interleavings of the letters in order. For the harmonic product, $1\ast u=u\ast1=u$ and`,
          R`$v^\star$ は、$v$ の隣り合う添字を区切るコンマを任意に加号に置き換えて得られる語の和である。空語を $1$ とする。シャッフル積はそれぞれの語の文字の順序を保つすべての並べ方にわたる和である。調和積は $1\ast u=u\ast1=u$ と次式で定まる。`,
        ) +
        T.display(R`z_a u\ast z_b v=z_a(u\ast z_bv)+z_b(z_au\ast v)+z_{a+b}(u\ast v).`) +
        '</details>',
      derivativeExample,
      p(
        R`Their double shuffle relations give, for example, the following identity in weight six. <a href="https://arxiv.org/html/2602.08176v2">Bachmann, Kanno and Maesaka, <cite>Relations and Derivatives of Multiple Eisenstein Series</cite></a>.`,
        R`同論文で得られた複シャッフル関係式の例として、重さ $6$ で次の等式が成り立つ。<a href="https://arxiv.org/html/2602.08176v2">Bachmann、Kanno、Maesaka, <cite>Relations and Derivatives of Multiple Eisenstein Series</cite></a>。`,
      ),
      window.MESCopy.worked(R`6\GG_{3,3}-3\GG_{4,2}-\GG_6=0.`),
      h(
        R`The weight grading and the $\mathfrak{sl}_2$-action`,
        R`重さによる次数付けと $\mathfrak{sl}_2$ 作用`,
        'classical-grading',
      ),
      p(
        R`Bachmann and Kanno proved that $\mathcal E=\bigoplus_{k\geq0}\mathcal E_k$ and that the sum remains direct for the complex spans of these functions. Let $W$ act on $\mathcal E_k$ by multiplication by $k$. The lowering derivation $\delta$ on a series with $k_1,\ldots,k_r\geq2$ is given by`,
        R`Bachmann と Kanno は $\mathcal E=\bigoplus_{k\geq0}\mathcal E_k$ を証明し、これらの関数の複素線形包を取っても和が直和であることを示した。$\mathcal E_k$ 上で $k$ 倍として作用する写像を $W$ とする。重さを下げる導分 $\delta$ は、$k_1,\ldots,k_r\geq2$ の級数に対し次の式で与えられる。`,
      ),
      T.display(
        R`\delta\GG_{k_1,\ldots,k_r}=\begin{cases}-\tfrac12\GG_{k_2,\ldots,k_r}&(k_1=2),\\[2pt]0&(k_1>2),\end{cases}\qquad \GG_{\varnothing}=1.`,
      ),
      p(R`The derivations $W,D,\delta$ satisfy`, R`導分 $W,D,\delta$ は次の関係式を満たす。`),
      T.display(R`[W,D]=2D,\qquad [W,\delta]=-2\delta,\qquad [\delta,D]=W.`),
      h(R`The associated graded algebra of $q$-analogues`, R`$q$ 類似の随伴次数代数`),
      p(R`For $k_1,\ldots,k_r\geq2$ put`, R`$k_1,\ldots,k_r\geq2$ に対して次のように置く。`),
      T.display(
        R`g_{k_1,\ldots,k_r}=\sum_{\substack{c_1>\cdots>c_r>0\\d_1,\ldots,d_r>0}}\left(\prod_{j=1}^r\frac{d_j^{k_j-1}}{(k_j-1)!}\right)q^{c_1d_1+\cdots+c_rd_r}.`,
      ),
      p(
        R`Let $\operatorname{Fil}^W_k\mathsf{qMZV}$ be the $\QQ$-span of $1$ and these series with $k_1+\cdots+k_r\leq k$, and put $\operatorname{Fil}^W_{-1}\mathsf{qMZV}=0$. Bachmann and Kanno identify $\mathcal E$ with the associated graded algebra of this filtration. In weight $k$ their isomorphism is`,
        R`$1$ と $k_1+\cdots+k_r\leq k$ を満たすこれらの級数の $\QQ$ 線形包を $\operatorname{Fil}^W_k\mathsf{qMZV}$ とし、$\operatorname{Fil}^W_{-1}\mathsf{qMZV}=0$ と置く。Bachmann と Kanno により、$\mathcal E$ はこのフィルトレーションの随伴次数代数と同型である。重さ $k$ における同型は次で与えられる。`,
      ),
      T.display(
        R`\begin{aligned}\mathcal E_k&\xrightarrow{\ \sim\ }\operatorname{Fil}^W_k\mathsf{qMZV}/\operatorname{Fil}^W_{k-1}\mathsf{qMZV},\\\GG_{k_1,\ldots,k_r}&\longmapsto g_{k_1,\ldots,k_r}\bmod\operatorname{Fil}^W_{k-1}\mathsf{qMZV}.\end{aligned}`,
      ),
      p(
        R`In weight zero the map sends $1$ to $1$. <a href="https://arxiv.org/html/2609.03777v1">Bachmann and Kanno, <cite>The $\mathfrak{sl}_2$-algebra structure of multiple Eisenstein series</cite></a>.`,
        R`重さ $0$ では $1$ を $1$ に写す。<a href="https://arxiv.org/html/2609.03777v1">Bachmann、Kanno, <cite>The $\mathfrak{sl}_2$-algebra structure of multiple Eisenstein series</cite></a>。`,
        R`1\longmapsto1.`,
      ),
    ].join('');
  };
})();
