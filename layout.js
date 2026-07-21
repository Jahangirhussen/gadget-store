function loadLayout(prefix) {
  prefix = prefix || '';
  window.SITE_PREFIX = prefix;
  var h = document.getElementById('header-placeholder');
  var f = document.getElementById('footer-placeholder');

  fetch(prefix + 'header.html').then(function(r){ return r.text(); }).then(function(html){
    if (prefix) html = html.replace(/(href|src)="(?!https?:\/\/|#)/g, '$1="' + prefix);
    h.innerHTML = html;
    var btn = document.getElementById('hamburgerBtn');
    var drawer = document.getElementById('drawer');
    var overlay = document.getElementById('drawerOverlay');
    var close = document.getElementById('drawerClose');
    function openDrawer(){ drawer.classList.add('open'); overlay.classList.add('open'); }
    function shutDrawer(){ drawer.classList.remove('open'); overlay.classList.remove('open'); }
    if (btn) btn.addEventListener('click', openDrawer);
    if (close) close.addEventListener('click', shutDrawer);
    if (overlay) overlay.addEventListener('click', shutDrawer);

    bindScrollCompactHeader();
    bindMobileSearchToggle();
    ensureProductsLoaded(prefix, function(){ bindLiveSearch(); });
  });

  fetch(prefix + 'footer.html').then(function(r){ return r.text(); }).then(function(html){
    if (prefix) html = html.replace(/(href|src)="(?!https?:\/\/|#)/g, '$1="' + prefix);
    f.innerHTML = html;
  });
}

function bindScrollCompactHeader(){
  var header = document.querySelector('.site-header');
  if (!header) return;
  var lastY = window.scrollY;
  var ticking = false;

  function update(){
    var y = window.scrollY;
    if (y > 80 && y > lastY) {
      header.classList.add('header-compact');
    } else if (y < lastY || y <= 80) {
      header.classList.remove('header-compact');
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', function(){
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  });
}

function bindMobileSearchToggle(){
  var searchBar = document.querySelector('.search-bar');
  var topHeader = document.querySelector('.top-header-inner');
  if (!searchBar || !topHeader) return;

  var toggleBtn = document.createElement('button');
  toggleBtn.className = 'mobile-search-toggle';
  toggleBtn.setAttribute('aria-label', 'Search');
  toggleBtn.innerHTML = '🔍';
  topHeader.insertBefore(toggleBtn, searchBar);

  toggleBtn.addEventListener('click', function(){
    searchBar.classList.toggle('mobile-open');
    if (searchBar.classList.contains('mobile-open')) {
      var input = searchBar.querySelector('input');
      if (input) input.focus();
    }
  });
}

function ensureProductsLoaded(prefix, cb){
  if (window.PRODUCTS) { cb(); return; }
  var s = document.createElement('script');
  s.src = prefix + 'products-data.js';
  s.onload = cb;
  document.head.appendChild(s);
}

var BRAND_PAGE = {
  Apple: 'brand-apple.html', Samsung: 'brand-samsung.html', Google: 'brand-google.html',
  Xiaomi: 'brand-xiaomi.html', Honor: 'brand-honor.html', OnePlus: 'brand-oneplus.html',
  JBL: 'brand-jbl.html', Anker: 'brand-anker.html', Sony: 'brand-sony.html',
  Dell: 'brand-dell.html', HP: 'brand-hp.html'
};

function bindLiveSearch(){
  var searchBar = document.querySelector('.search-bar');
  var input = searchBar ? searchBar.querySelector('input') : null;
  if (!input) return;

  var box = searchBar.querySelector('.search-results');
  if (!box) {
    box = document.createElement('div');
    box.className = 'search-results';
    searchBar.appendChild(box);
  }

  function render(query){
    var q = query.trim().toLowerCase();
    if (!q) { box.classList.remove('open'); box.innerHTML = ''; return; }
    if (!window.PRODUCTS) { box.innerHTML = '<div class="search-empty">Loading...</div>'; box.classList.add('open'); return; }

    var matches = window.PRODUCTS.filter(function(p){
      return p.name.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 8);

    if (!matches.length) {
      box.innerHTML = '<div class="search-empty">No products found for "' + query + '"</div>';
      box.classList.add('open');
      return;
    }

    box.innerHTML = matches.map(function(p){
      var href = BRAND_PAGE[p.brand] || '#';
      return '<a href="' + href + '" class="search-result-item">' +
        '<img src="' + p.image + '" alt="' + p.name + '">' +
        '<span class="search-result-info"><strong>' + p.name + '</strong><em>৳' + p.price.toLocaleString() + '</em></span>' +
        '</a>';
    }).join('');
    box.classList.add('open');
  }

  // Delegated listeners survive header re-renders and avoid any binding-order issues.
  document.addEventListener('input', function(e){
    if (e.target === input) render(input.value);
  });
  document.addEventListener('focus', function(e){
    if (e.target === input && input.value.trim()) render(input.value);
  }, true);
  document.addEventListener('click', function(e){
    if (!e.target.closest('.search-bar')) { box.classList.remove('open'); }
  });
}
