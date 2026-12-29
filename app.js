(() => {
  'use strict';

  // 카테고리 버튼 순서 (products.json에 없는 값은 뒤에 자동으로 붙습니다)
  const GROUP_ORDER = ['식재료', '주방', '욕실·안전', '생활·이동', '가족·안전', '건강·가전'];
  const ALL = '전체';

  const state = { group: ALL, query: '' };
  let products = [];

  const grid = document.getElementById('grid');
  const chipsEl = document.getElementById('chips');
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearBtn');
  const resultCount = document.getElementById('resultCount');
  const emptyEl = document.getElementById('empty');
  const resetBtn = document.getElementById('resetBtn');
  const loadError = document.getElementById('loadError');

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(value) {
    return String(value == null ? '' : value).toLowerCase().replace(/\s+/g, '');
  }

  function formatDate(iso) {
    // "2026-12-27" → "2026.12.27"
    return String(iso || '').replace(/-/g, '.');
  }

  function getGroups() {
    const seen = new Set(products.map((p) => p.group).filter(Boolean));
    const ordered = GROUP_ORDER.filter((g) => seen.has(g));
    seen.forEach((g) => { if (!ordered.includes(g)) ordered.push(g); });
    return ordered;
  }

  function matchesQuery(p, q) {
    if (!q) return true;
    const no = String(p.no || '');
    const noNum = no.replace(/^0+/, '');
    // "14" 또는 "14번"으로 번호 검색
    const qAsNo = q.replace(/번$/, '');
    if (qAsNo && (/^\d+$/.test(qAsNo)) && (qAsNo === no || qAsNo.replace(/^0+/, '') === noNum)) {
      return true;
    }
    const hay = norm([p.no, p.title, p.category, p.group, p.price, p.point, p.date].join(' '));
    return hay.includes(q);
  }

  function sortProducts(list) {
    // 기본 정렬: 최신순 (상품 번호 내림차순)
    return list.slice().sort((a, b) => Number(b.no) - Number(a.no));
  }

  function filteredProducts() {
    const q = norm(state.query);
    return sortProducts(products).filter(
      (p) => (state.group === ALL || p.group === state.group) && matchesQuery(p, q)
    );
  }

  function cardHtml(p) {
    return (
      '<article class="card" data-no="' + esc(p.no) + '">' +
        '<a class="thumb" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer sponsored" tabindex="-1" aria-hidden="true">' +
          '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" width="640" height="640" loading="lazy" decoding="async">' +
          '<span class="badge">' + esc(p.no) + '</span>' +
        '</a>' +
        '<div class="card-body">' +
          '<div class="meta">' +
            '<span class="tag">' + esc(p.category) + '</span>' +
            '<time class="date" datetime="' + esc(p.date) + '">' + esc(formatDate(p.date)) + '</time>' +
          '</div>' +
          '<h2 class="name">' + esc(p.title) + '</h2>' +
          '<p class="price-line"><strong class="price">' + esc(p.price) + '</strong>' +
            '<span class="sep">·</span>' + esc(p.point) + '</p>' +
          '<a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer sponsored" ' +
            'aria-label="' + esc(p.no + '번 ' + p.title + ' 쿠팡에서 보기 (새 창)') + '">' +
            '쿠팡에서 보기 <span aria-hidden="true">→</span>' +
          '</a>' +
        '</div>' +
      '</article>'
    );
  }

  function renderChips() {
    const groups = [ALL].concat(getGroups());
    chipsEl.innerHTML = groups
      .map((g) =>
        '<button type="button" class="chip" data-group="' + esc(g) + '" aria-pressed="' +
        (state.group === g ? 'true' : 'false') + '">' + esc(g) + '</button>'
      )
      .join('');
  }

  function render() {
    const list = filteredProducts();

    grid.innerHTML = list.map(cardHtml).join('');
    emptyEl.hidden = list.length !== 0;

    chipsEl.querySelectorAll('.chip').forEach((chip) => {
      chip.setAttribute('aria-pressed', chip.dataset.group === state.group ? 'true' : 'false');
    });

    const total = products.length;
    const q = state.query.trim();
    if (list.length === total && !q && state.group === ALL) {
      resultCount.innerHTML = '전체 <strong>' + total + '</strong>개 상품 · 최신순';
    } else {
      const cond = [];
      if (state.group !== ALL) cond.push('‘' + esc(state.group) + '’');
      if (q) cond.push('‘' + esc(q) + '’ 검색');
      resultCount.innerHTML =
        (cond.length ? cond.join(' · ') + ' · ' : '') +
        '<strong>' + list.length + '</strong>개 상품 (전체 ' + total + '개)';
    }
  }

  function applySearch() {
    state.query = searchInput.value || '';
    clearBtn.hidden = state.query.length === 0;
    render();
  }

  function resetAll() {
    state.group = ALL;
    state.query = '';
    searchInput.value = '';
    clearBtn.hidden = true;
    render();
  }

  chipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    state.group = chip.dataset.group;
    render();
  });

  searchInput.addEventListener('input', applySearch);
  searchInput.addEventListener('search', applySearch); // 모바일 키보드 '검색' 버튼

  clearBtn.addEventListener('click', () => {
    searchInput.value = '';
    applySearch();
    searchInput.focus();
  });

  resetBtn.addEventListener('click', resetAll);

  // ESC로 검색어 지우기 (데스크톱)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.activeElement === searchInput && searchInput.value) {
      searchInput.value = '';
      applySearch();
    }
  });

  fetch('products.json', { cache: 'no-cache' })
    .then((res) => {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then((data) => {
      products = Array.isArray(data) ? data : (data.products || []);
      renderChips();
      render();
    })
    .catch(() => {
      loadError.hidden = false;
      resultCount.textContent = '';
    });
})();
