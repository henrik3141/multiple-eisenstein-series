(() => {
  'use strict';
  const t = (en, ja) => window.DemoUI.t(en, ja);
  const escape = (str) =>
    String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function citation(id, page) {
    const item = MESBibliography.entries[id];
    const journal = t('Journal', '掲載誌');
    const linkLabels = {
      journal,
      doi: journal,
      publisher: t('Publisher', '出版社'),
      repository: t('Repository', 'リポジトリ'),
      'course page': t('Course page', '講義ページ'),
      arxiv: 'arXiv',
      pdf: 'PDF',
      manuscript: t('Manuscript', '原稿'),
      slides: t('Slides', 'スライド'),
      thesis: t('Thesis', '学位論文'),
    };
    const links = item.links.map(({ label, url }) => {
      let text = linkLabels[label.toLowerCase()] || label;
      if (item.type === 'slides' && label.toLowerCase() === 'pdf')
        text = t('Slides (PDF)', 'スライド（PDF）');
      if (item.type === 'manuscript' && page && url.startsWith('manuscript.pdf')) {
        url = 'manuscript.pdf#page=' + page;
        text = t('Manuscript, p. ' + page, '原稿 ' + page + ' 頁');
      }
      return '<a href="' + escape(url) + '">' + escape(text) + '</a>';
    });
    const authors = item.appendix
      ? item.authors + t(', with an appendix by ', '（付録：') + item.appendix + t('', '）')
      : item.authors;
    const venue =
      item.type === 'manuscript' ? t('Version 1, 9 December 2026', '第1版、2026年12月9日') : item.venue;
    const details = [authors, venue].filter(Boolean).map(escape);
    if (item.year && !venue.includes(String(item.year))) details.push(String(item.year));
    return (
      '<li><cite lang="' +
      (item.language === 'ja' ? 'ja' : 'en') +
      '">' +
      MESTeX.prose(escape(item.title)) +
      '</cite><div class="reference-meta">' +
      details.join(' · ') +
      '</div><div class="reference-links">' +
      links.join('') +
      '</div></li>'
    );
  }

  function group(ids, page, heading) {
    if (!ids?.length) return '';
    return (
      (heading ? '<h3>' + heading + '</h3>' : '') +
      '<ul>' +
      ids.map((id) => citation(id, page)).join('') +
      '</ul>'
    );
  }

  function section(route) {
    const chapter = MESBibliography.chapters[route];
    const directory = route === 'reference';
    const directoryLinks =
      (route === 'contents'
        ? '<a href="#reference">' + t('Sources for these articles', '各項目の出典') + '</a>'
        : '') +
      '<a href="' +
      MESBibliography.indexURL +
      '">' +
      t('Public MES bibliography', '多重アイゼンシュタイン級数の公開文献集') +
      '</a>';
    return (
      '<section class="topic-references" aria-label="' +
      t('References', '参考文献') +
      '">' +
      (directory ? '' : '<h2>' + t('References', '参考文献') + '</h2>') +
      group(chapter.sources, chapter.page, directory ? t('Papers and manuscripts', '論文・原稿') : '') +
      group(chapter.background, undefined, t('Related papers', '関連文献')) +
      group(chapter.slides, undefined, t('Related slides', '関連スライド')) +
      '<div class="reference-directory-links">' +
      directoryLinks +
      '</div></section>'
    );
  }
  window.MESReferenceSection = section;
})();
