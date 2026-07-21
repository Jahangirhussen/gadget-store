// Shared rendering + filter engine used by every Brand landing page and every Subcategory page.
// Reads from window.PRODUCTS (products-data.js) so all pages stay in sync with one data source.

function bxCardHTML(p) {
  var oldPriceHtml = p.oldPrice ? '<span class="ed-old">৳' + p.oldPrice.toLocaleString() + '</span>' : '';
  var discountHtml = '';
  if (p.oldPrice) {
    var off = p.oldPrice - p.price;
    discountHtml = '<span class="ed-discount ap-badge">৳' + off.toLocaleString() + ' OFF</span>';
  }
  return (
    '<div class="ap-card" data-id="' + p.id + '" data-subcategory="' + p.subcategory + '" data-category="' + p.category + '" data-price-num="' + p.price + '">' +
      discountHtml +
      '<button class="ap-wishlist">♡</button>' +
      '<img src="' + p.image + '" alt="' + p.name + '" loading="lazy">' +
      '<h3 class="ed-name">' + p.name + '</h3>' +
      '<p class="ed-price">৳' + p.price.toLocaleString() + ' ' + oldPriceHtml + '</p>' +
      '<div class="ap-card-actions"><a href="#" class="ap-buy-btn">Buy Now</a><label class="ap-compare"><input type="checkbox"> Compare</label></div>' +
    '</div>'
  );
}

function bxRenderGrid(gridEl, products) {
  gridEl.innerHTML = products.map(bxCardHTML).join('');
  var countEl = document.querySelector('.ap-result-count');
  if (countEl) countEl.textContent = 'Showing ' + products.length + ' of ' + products.length + ' products';
}

function bxUnique(list, key) {
  var seen = {};
  var out = [];
  list.forEach(function (item) {
    var v = item[key];
    if (v && !seen[v]) { seen[v] = true; out.push(v); }
  });
  return out;
}

function bxBindCommonAccordionAndSearch() {
  document.querySelectorAll('.ap-acc').forEach(function (acc) {
    var head = acc.querySelector('.ap-acc-head');
    var body = acc.querySelector('.ap-acc-body');
    acc.classList.add('open');
    body.style.maxHeight = body.scrollHeight + 'px';
    head.addEventListener('click', function () {
      var isOpen = acc.classList.toggle('open');
      body.style.maxHeight = isOpen ? body.scrollHeight + 'px' : '0px';
    });
  });

  document.querySelectorAll('.ap-search').forEach(function (input) {
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase();
      var list = input.nextElementSibling;
      list.querySelectorAll('label').forEach(function (label) {
        var text = label.textContent.trim().toLowerCase();
        label.style.display = (q === '' || text.indexOf(q) !== -1) ? '' : 'none';
      });
      var acc = input.closest('.ap-acc');
      var body = acc.querySelector('.ap-acc-body');
      if (acc.classList.contains('open')) body.style.maxHeight = body.scrollHeight + 'px';
    });
  });

  document.querySelectorAll('.ap-scroll-list').forEach(function (list) {
    list.addEventListener('wheel', function (e) {
      var atTop = list.scrollTop === 0;
      var atBottom = list.scrollTop + list.clientHeight >= list.scrollHeight - 1;
      if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) return;
      e.stopPropagation();
    });
  });
}

function bxBindSidebarDrawer() {
  var sidebar = document.getElementById('apSidebar');
  var applyBtn = document.getElementById('apApply');
  var resetBtn = document.getElementById('apReset');
  var filterToggle = document.getElementById('apFilterToggle');
  if (filterToggle) filterToggle.addEventListener('click', function () { sidebar.classList.add('drawer-open'); });
  if (applyBtn) applyBtn.addEventListener('click', function () { sidebar.classList.remove('drawer-open'); });
  return { sidebar: sidebar, resetBtn: resetBtn };
}

function bxRenderCheckboxGroup(containerEl, values, linkMap) {
  containerEl.innerHTML = values.map(function (v) {
    var link = (linkMap && linkMap[v]) ? ' <a href="' + linkMap[v] + '" class="ap-subpage-link">(dedicated page)</a>' : '';
    return '<label><input type="checkbox" value="' + v + '"> ' + v + link + '</label>';
  }).join('');
}

function bxBindSort(gridEl) {
  var sortSelect = document.getElementById('apSort');
  if (!sortSelect) return;
  sortSelect.addEventListener('change', function () {
    var val = sortSelect.value;
    var cards = Array.prototype.slice.call(gridEl.children);
    if (val === 'low-high') cards.sort(function (a, b) { return (+a.dataset.priceNum) - (+b.dataset.priceNum); });
    else if (val === 'high-low') cards.sort(function (a, b) { return (+b.dataset.priceNum) - (+a.dataset.priceNum); });
    cards.forEach(function (c) { gridEl.appendChild(c); });
  });
}
