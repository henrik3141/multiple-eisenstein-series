(() => {
  'use strict';

  const R = String.raw;
  const t = (en, ja) => window.DemoUI.t(en, ja);
  const h = (en, ja) => '<h2>' + window.MESTeX.prose(t(en, ja)) + '</h2>';
  const p = (en, ja, example) => {
    const html = '<p>' + window.MESTeX.prose(t(en, ja)) + '</p>';
    return example ? window.MESCopy.workedBlock(html, example) : html;
  };
  const d = (tex) => window.MESTeX.display(tex);
  const tool = '<!--example-tool-->';

  function wordAlgebra() {
    return p(
      R`Let $\h=\QQ\langle x,y\rangle$ be the space of words in $x$ and $y$ over $\QQ$. We write $1$ for the empty word.`,
      R`$\h=\QQ\langle x,y\rangle$ を $x,y$ の語を基底とする $\QQ$ 上のベクトル空間とし、空語を $1$ と書く。`,
    );
  }

  function product() {
    return [
      h('Words and weight', '語と重さ'),
      wordAlgebra(),
      p(
        R`We define the weight of a word as its length minus the number of times it contains $xy$. We set`,
        R`語の重さを、その長さから $xy$ の出現回数を引いた数と定める。次の部分空間を考える。`,
      ),
      d(R`\h^0=\QQ+x\,\h\,y\ \subset\ \h^1=\QQ+\h\,y\ \subset\ \h.`),
      p(
        R`Every word in $\h^1$ is a concatenation of blocks $x^ky$ with $k\geq0$. Thus $yx^2yy$ has <a href="#comparison">indices</a> $(0,2,0)$, and the empty word corresponds to $()$. The indices are defined precisely for words in $\h^1$.`,
        R`$\h^1$ に属する語はすべて、$k\geq0$ としてブロック $x^ky$ の連結で表される。したがって $yx^2yy$ の<a href="#comparison">添字</a>は $(0,2,0)$ で、空語の添字は $()$ である。この添字が定まるのはちょうど $\h^1$ の語である。`,
        R`yx^2yy\longleftrightarrow(0,2,0),\qquad 1\longleftrightarrow().`,
      ),
      h('The product', '積'),
      p(
        R`Let $\partial_x$ and $\partial_y$ be the derivations of $\h$ with respect to concatenation with`,
        R`$\partial_x,\partial_y$ を、連結積に関する $\h$ の導分で、次を満たすものとする。`,
      ),
      d(R`\partial_x(x)=x^2,\quad \partial_x(y)=0,\qquad \partial_y(x)=0,\quad \partial_y(y)=y^2.`),
      p(
        R`We define the $\QQ$-bilinear product $*$ on $\h$ as follows. For words $u,v\in\h^1$ and $k,l\geq0$ we set $1*u=u*1=u$ and`,
        R`$\h$ 上の $\QQ$ 双線形な積 $*$ を次のように定める。語 $u,v\in\h^1$ および $k,l\geq0$ に対して $1*u=u*1=u$ とし、次の式を用いる。`,
      ),
      d(R`x^kyu*x^lyv=x^ky\,(u*x^lyv)+x^ly\,(x^kyu*v)+\mathbf 1_{k,l>0}\,x^{k+l}y\,(u*v).`),
      p(
        R`For words $u,v\in\h^1$ and $p,q\geq0$ we set`,
        R`語 $u,v\in\h^1$ および $p,q\geq0$ に対して、次のように定める。`,
      ),
      d(
        R`ux^p*vx^q=\sum_{i=0}^p\sum_{j=0}^q\binom{p+q-i-j}{p-i}\left(\frac{\partial_x^j(u)}{j!}*\frac{\partial_x^i(v)}{i!}\right)x^{p+q-i-j}.`,
      ),
      p(
        R`Every word in $\h$ can be written uniquely as $ux^p$ with a word $u\in\h^1$ and $p\geq0$. For example,`,
        R`$\h$ の各語は $u\in\h^1$ と $p\geq0$ を用いて $ux^p$ と一意に書ける。例えば、`,
      ),
      window.MESCopy.worked(R`xy*xy=2xyxy+x^2y,\qquad x*xy=xyx+x^2y.`),
      tool,
    ].join('');
  }

  function integral() {
    return [
      wordAlgebra(),
      p(
        R`We write $\h^1=\QQ+\h y$ and use the <a href="#product">product $*$</a> on $\h$. For $\alpha,\beta\in\{x,y\}$ and a word $u$ we define the formal iterated integral $I(\alpha;u;\beta)\in\h$ as follows.`,
        R`$\h^1=\QQ+\h y$ と置き、$\h$ 上の<a href="#product">積 $*$</a> を用いる。$\alpha,\beta\in\{x,y\}$ と語 $u$ に対して、形式的反復積分 $I(\alpha;u;\beta)\in\h$ を次のように定める。`,
      ),
      p(
        R`We set $I(\alpha;1;\beta)=1$, and $I(x;u;x)=I(y;u;y)=0$ for $u\neq1$. From $y$ to $x$ we set $I(y;u;x)=u$.`,
        R`$I(\alpha;1;\beta)=1$ とし、$u\neq1$ のとき $I(x;u;x)=I(y;u;y)=0$ とする。$y$ から $x$ への積分は $I(y;u;x)=u$ と定める。`,
      ),
      p(
        R`For $u\neq1$ write $uy=x^\ell yv$ with $\ell\geq0$ and a word $v\in\h^1$. We set`,
        R`$u\neq1$ のとき、$\ell\geq0$ と語 $v\in\h^1$ を用いて $uy=x^\ell yv$ と書く。次の式で定める。`,
      ),
      d(R`I(x;u;y)=-\sum_{v=zdv'}\ \sum_{n=0}^{\ell+k}zx^n*I(x;u';y).`),
      p(
        R`The first sum runs over all words $z,d,v'\in\h^1$ with $v=zdv'$, such that $d=1$ and $k=0$, or $d=x^ky$ with $k\geq1$. In each term the word $u'$ is given by $u'y=x^{\ell+k-n}yv'$, and the term with $z=d=1$ and $n=0$ is omitted.`,
        R`最初の和は $v=zdv'$ を満たす語 $z,d,v'\in\h^1$ で、$d=1$ かつ $k=0$、または $k\geq1$ かつ $d=x^ky$ となるもの全体にわたる。各項の語 $u'$ は $u'y=x^{\ell+k-n}yv'$ で定まり、$z=d=1$ かつ $n=0$ の項は除く。`,
      ),
      p(
        R`Since the word $u'$ is shorter than $u$, this defines $I(x;u;y)$ recursively. We extend $I(\alpha;u;\beta)$ linearly in $u$. For example,`,
        R`語 $u'$ は $u$ より短いので、この式は $I(x;u;y)$ を再帰的に定める。$I(\alpha;u;\beta)$ を $u$ に関して線形に拡張する。例えば、`,
      ),
      window.MESCopy.worked(
        R`\begin{aligned} I(x;xy;y)&=yx,\\ I(x;xyx;y)&=xyx+2x^2y,\\ I(x;yxyx;y)&=xyxy+x^2y.\end{aligned}`,
      ),
      tool,
      h('Depth one', '深さ 1'),
      p(R`For $a,b\geq1$ we obtain`, R`$a,b\geq1$ に対して次の式が成り立つ。`),
      window.MESCopy.worked(
        R`\begin{aligned}I(x;x^a;y)&=(-1)^ax^a,\qquad I(x;y^a;y)=(-1)^ay^a,\\ I(x;y^ax^b;y)&=(-1)^ax^by^a.\end{aligned}`,
      ),
    ].join('');
  }

  function coproduct() {
    const example = R`\Delta(yx)=yx\otimes1+y\otimes x+x\otimes y+1\otimes yx.`;
    return [
      wordAlgebra(),
      p(
        R`Write $I(\alpha;v;\beta)$ for the <a href="#integral">formal iterated integral</a> with endpoints $\alpha,\beta\in\{x,y\}$ and word $v$. The coproduct $\Delta:\h\to\h\otimes\h$ is the linear map which is given on a word $u=c_1\cdots c_n$ with $c_0=y$ and $c_{n+1}=x$ by`,
        R`端点 $\alpha,\beta\in\{x,y\}$ と語 $v$ に対する<a href="#integral">形式的反復積分</a>を $I(\alpha;v;\beta)$ と書く。余積 $\Delta:\h\to\h\otimes\h$ は、語 $u=c_1\cdots c_n$ に対し $c_0=y$ および $c_{n+1}=x$ と置いて次の式で与えられる線形写像である。`,
      ),
      d(
        R`\Delta(u)=\sum_{\substack{0\leq j\leq n\\0=i_0<\cdots<i_{j+1}=n+1}}\Bigl(\prod_{a=0}^{j}I(c_{i_a};c_{i_a+1}\cdots c_{i_{a+1}-1};c_{i_{a+1}})\Bigr)\otimes c_{i_1}\cdots c_{i_j}.`,
      ),
      window.MESCopy.workedBlock(
        p(
          R`Here the sum runs over all subsequences of $c_1\cdots c_n$ and the product is taken with respect to <a href="#product">$*$</a>. The empty subsequence gives $u\otimes1$ and the full subsequence gives $1\otimes u$. For example, the elements $x$, $y$ and $xy$ are primitive, and we have`,
          R`和は $c_1\cdots c_n$ のすべての部分列にわたり、積は <a href="#product">$*$</a> に関して取る。空の部分列からは $u\otimes1$ が、すべての文字を選んだ部分列からは $1\otimes u$ が得られる。例えば $x,y,xy$ は原始元であり、次の式が成り立つ。`,
        ) + d(example),
        R`\begin{gathered}\Delta(w)=w\otimes1+1\otimes w\quad(w\in\{x,y,xy\}),\\ ${example}\end{gathered}`,
      ),
      p(
        R`For $u=x^2yxy^2$, each numbered arc gives an iterated integral in the left factor. The selected letters, read from left to right, give the right factor.`,
        R`$u=x^2yxy^2$ に対し、番号を付けた各円弧は左の因子に現れる反復積分に対応する。選んだ文字を左から順に読むと右の因子が得られる。`,
      ),
      window.coproductPicture(),
      tool,
      h('Arbitrary endpoints', '一般の端点'),
      p(
        R`For $\alpha,\beta\in\{x,y\}$ put $c_0=\alpha$ and $c_{n+1}=\beta$. With the same subsequences and the same product in the left factor we have`,
        R`$\alpha,\beta\in\{x,y\}$ に対し $c_0=\alpha,\ c_{n+1}=\beta$ と置く。同じ部分列にわたる和を取り、左のテンソル因子で同じ積を用いると、次式を得る。`,
      ),
      d(
        R`\begin{aligned}\Delta\bigl(I(\alpha;u;\beta)\bigr)={}&\sum_{\substack{0\leq j\leq n\\0=i_0<\cdots<i_{j+1}=n+1}}\Bigl(\prod_{a=0}^{j}I(c_{i_a};c_{i_a+1}\cdots c_{i_{a+1}-1};c_{i_{a+1}})\Bigr)\\[-2pt]&\hspace{4em}\otimes I(\alpha;c_{i_1}\cdots c_{i_j};\beta).\end{aligned}`,
      ),
    ].join('');
  }

  function quotient() {
    return [
      h('Reflection', '反転'),
      wordAlgebra(),
      p(
        R`Let $\tau$ be the anti-automorphism of $\h$ with respect to concatenation with $\tau(x)=y$ and $\tau(y)=x$, i.e. $\tau$ reverses a word and exchanges the letters $x$ and $y$. Let $I_\tau$ and $J_\tau$ be the ideals of <a href="#product">$(\h,*)$</a> which are given by`,
        R`$\tau$ を、$\tau(x)=y$ および $\tau(y)=x$ を満たす、連結積に関する $\h$ の反自己同型とする。すなわち $\tau$ は語の順序を逆にして文字 $x$ と $y$ を入れ替える。<a href="#product">$(\h,*)$</a> のイデアル $I_\tau,J_\tau$ を次のように定める。`,
      ),
      d(
        R`\begin{aligned} I_\tau&=\bigl(u-\tau(u)\mid u\text{ word}\bigr),\\ J_\tau&=\bigl(I(\alpha;u;\beta)-I(\tau(\beta);\tau(u);\tau(\alpha))\\ &\hspace{5em}\mid u\text{ word},\ \alpha,\beta\in\{x,y\}\bigr).\end{aligned}`,
      ),
      p(
        R`Here $I(\alpha;u;\beta)$ is the <a href="#integral">formal iterated integral</a>. Since $I(y;u;x)=u$, we have $I_\tau\subset J_\tau$.`,
        R`ここで $I(\alpha;u;\beta)$ は<a href="#integral">形式的反復積分</a>である。$I(y;u;x)=u$ より $I_\tau\subset J_\tau$ が成り立つ。`,
      ),
      h('Formal multiple Eisenstein series', '形式的多重アイゼンシュタイン級数'),
      p(
        R`Let $\fmes$ be the $\QQ$-algebra of formal multiple Eisenstein series. In the letters $x$ and $y$ we have`,
        R`$\fmes$ を形式的多重アイゼンシュタイン級数の $\QQ$ 代数とする。文字 $x,y$ を用いると、次の同型が得られる。`,
      ),
      d(R`\fmes\cong\faktor{(\h,*)}{\bigl(x,\ u-\tau(u)\mid u\text{ word}\bigr)}.`),
      p(
        R`The element $\gf(k_1,\ldots,k_r)$ is the class of the word $x^{k_1}y\cdots x^{k_r}y$ for $k_1,\ldots,k_r\geq1$. For example, $\tau(x^2y)=xy^2$ gives $x^2y\equiv xy^2$, and $x*xy=xyx+x^2y$ gives $xyx\equiv-x^2y$ in $\fmes$.`,
        R`$k_1,\ldots,k_r\geq1$ に対し $\gf(k_1,\ldots,k_r)$ は語 $x^{k_1}y\cdots x^{k_r}y$ の類である。例えば $\fmes$ において、$\tau(x^2y)=xy^2$ より $x^2y\equiv xy^2$、また $x*xy=xyx+x^2y$ より $xyx\equiv-x^2y$ を得る。`,
        R`\begin{aligned}\tau(x^2y)&=xy^2, & x^2y&\equiv xy^2,\\ x*xy&=xyx+x^2y, & xyx&\equiv-x^2y\quad(\fmes).\end{aligned}`,
      ),
      tool,
      h('The coaction', '余作用'),
      p(
        R`The ideal $J_\tau$ is generated by $I_\tau$ and the words $x^ay^b$ with $a,b\geq1$ and $a+b$ odd. It is a Hopf ideal of $(\h,*,\Delta)$, and the <a href="#coproduct">coproduct $\Delta$</a> induces a coaction`,
        R`イデアル $J_\tau$ は、$I_\tau$ と、$a,b\geq1$ かつ $a+b$ が奇数である語 $x^ay^b$ によって生成される。これは $(\h,*,\Delta)$ のホップイデアルであり、<a href="#coproduct">余積 $\Delta$</a> は次の余作用を誘導する。`,
      ),
      d(R`\rho:\h/I_\tau\longrightarrow\h/J_\tau\otimes\h/I_\tau.`),
    ].join('');
  }

  function zeta() {
    return [
      h('Multiple zeta values', '多重ゼータ値'),
      p(
        R`For $k_1\geq2$ and $k_2,\ldots,k_r\geq1$ the multiple zeta values are defined by`,
        R`$k_1\geq2,\ k_2,\ldots,k_r\geq1$ のとき、多重ゼータ値を次の式で定義する。`,
      ),
      d(R`\zeta(k_1,\ldots,k_r)=\sum_{m_1>\cdots>m_r>0}\frac{1}{m_1^{k_1}\cdots m_r^{k_r}}.`),
      h('The constant-term quotient', '定数項に対応する商'),
      wordAlgebra(),
      p(
        R`Put $\h^0=\QQ+x\h y$ and let $I_\tau$ be the ideal of <a href="#product">$(\h,*)$</a> generated by $u-\tau(u)$ for all words $u$, where $\tau$ reverses a word and exchanges $x$ and $y$. The projection from <a href="#quotient">formal multiple Eisenstein series</a> to formal multiple zeta values is a formal version of the projection of multiple Eisenstein series onto their constant term.`,
        R`$\h^0=\QQ+x\h y$ と置く。語の順序を逆にして $x,y$ を入れ替える写像を $\tau$ とし、すべての語 $u$ に対する $u-\tau(u)$ が生成する <a href="#product">$(\h,*)$</a> のイデアルを $I_\tau$ とする。<a href="#quotient">形式的多重アイゼンシュタイン級数</a>から形式的多重ゼータ値への射影は、多重アイゼンシュタイン級数の定数項を取る操作に対応する。`,
      ),
      p(
        R`Let $\mathfrak N$ be the ideal of $(\h^0,*)$ generated by the words in $\h^0$ in which $x^2$ stands to the left of $y^2$, i.e. by the words $u\,x^2\,v\,y^2\,w\in\h^0$ with words $u,v,w$. Then we have`,
        R`$\h^0$ に属する語のうち $x^2$ が $y^2$ の左に現れるもの、すなわち語 $u,v,w$ を用いて $u\,x^2\,v\,y^2\,w\in\h^0$ と書けるものが生成する $(\h^0,*)$ のイデアルを $\mathfrak N$ とする。このとき次の同型が成り立つ。`,
      ),
      d(R`\mathcal Z^f\cong\faktor{\h^0}{\bigl((I_\tau\cap\h^0)+\mathfrak N\bigr)}.`),
      p(
        R`For example, $x^2y^2$ belongs to $\mathfrak N$, so its class in $\mathcal Z^f$ is zero.`,
        R`例えば $x^2y^2$ は $\mathfrak N$ に属するので、$\mathcal Z^f$ におけるその類は零である。`,
        R`x^2y^2\in\mathfrak N,\qquad x^2y^2\longmapsto0\in\mathcal Z^f.`,
      ),
      tool,
      h('Indices and words', '添字と語'),
      p(
        R`Let $\zeta^f(k_1,\ldots,k_r)$ be the class of the word $x^{k_1}y\cdots x^{k_r}y$ with $k_1,\ldots,k_r\geq1$ in the algebra $\mathcal Z^f$. These elements satisfy exactly the extended double shuffle relations.`,
        R`$k_1,\ldots,k_r\geq1$ に対し、代数 $\mathcal Z^f$ における語 $x^{k_1}y\cdots x^{k_r}y$ の類を $\zeta^f(k_1,\ldots,k_r)$ とする。これらの元の関係式はちょうど拡張複シャッフル関係式である。`,
      ),
      p(
        R`As for multiple zeta values, we also index them by words, i.e. for the word $w=x^{k_1-1}y\cdots x^{k_r-1}y$ we write $\zeta^f(w)=\zeta^f(k_1,\ldots,k_r)$. In this notation $\zeta^f(xy)=\zeta^f(2)$ is represented by $x^2y$. This is the word notation used for <a href="#duality">duality</a>.`,
        R`多重ゼータ値と同様に、語 $w=x^{k_1-1}y\cdots x^{k_r-1}y$ を添字として $\zeta^f(w)=\zeta^f(k_1,\ldots,k_r)$ とも書く。この表記では $\zeta^f(xy)=\zeta^f(2)$ の代表元は $x^2y$ である。<a href="#duality">双対性</a>ではこの語による表記を用いる。`,
        R`x^2y\longmapsto\zeta^f(xy)=\zeta^f(2).`,
      ),
    ].join('');
  }

  window.coreChapters = [
    {
      id: 'product',
      title: ['The word product', '語の積'],
      description: ['Blocks, weight and multiplication in two letters.', '二文字の語のブロック、重さと積。'],
      body: product,
    },
    {
      id: 'integral',
      title: ['Formal iterated integrals', '形式的反復積分'],
      description: [
        'The four endpoint choices and the recursion from x to y.',
        '四通りの端点と、x から y への再帰式。',
      ],
      body: integral,
    },
    {
      id: 'coproduct',
      title: ['The coproduct', '余積'],
      description: [
        'Retained letters and the product of the integrals in the gaps.',
        '部分列として選んだ文字と、各区間の積分の積。',
      ],
      body: coproduct,
    },
    {
      id: 'quotient',
      title: ['The quotient by reflection', '反転による商'],
      description: [
        'The relations that define formal multiple Eisenstein series.',
        '形式的多重アイゼンシュタイン級数を定める関係式。',
      ],
      body: quotient,
    },
    {
      id: 'zeta',
      title: ['Formal multiple zeta values', '形式的多重ゼータ値'],
      description: [
        'A quotient of the word algebra that corresponds to taking the constant term.',
        '定数項を取る操作に対応する語の代数の商。',
      ],
      body: zeta,
    },
  ];
})();
