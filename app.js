(function(){
  'use strict';

  var state = { tree: [], articles: {}, flat: [], query: '' };
  var slugToPath = {}; // slug -> array of node titles (breadcrumb) for prev/next & display

  var treeEl = document.getElementById('tree');
  var contentEl = document.getElementById('content');
  var breadcrumbEl = document.getElementById('breadcrumb');
  var searchInput = document.getElementById('searchInput');
  var clearBtn = document.getElementById('clearBtn');
  var sidebar = document.getElementById('sidebar');
  var scrim = document.getElementById('scrim');
  var hamburger = document.getElementById('hamburger');

  function esc(s){ return (s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function countArticles(node){
    var c = node.slug ? 1 : 0;
    (node.children||[]).forEach(function(ch){ c += countArticles(ch); });
    return c;
  }

  function flattenOrder(nodes, out){
    out = out || [];
    nodes.forEach(function(n){
      if(n.slug) out.push(n.slug);
      if(n.children && n.children.length) flattenOrder(n.children, out);
    });
    return out;
  }

  function buildTree(){
    treeEl.innerHTML = '';
    treeEl.appendChild(renderNodes(state.tree, 0));
  }

  function renderNodes(nodes, depth){
    var frag = document.createDocumentFragment();
    nodes.forEach(function(node){
      var wrap = document.createElement('div');
      wrap.className = 'tree-node depth-' + depth;

      var row = document.createElement('div');
      row.className = 'tree-row';
      row.dataset.slug = node.slug || '';

      var hasChildren = node.children && node.children.length > 0;
      var twist = document.createElement('span');
      twist.className = 'twist' + (hasChildren ? '' : ' leaf');
      twist.textContent = hasChildren ? '\u25B8' : '';
      row.appendChild(twist);

      var label = document.createElement('span');
      label.className = 'tlabel';
      label.textContent = node.title;
      row.appendChild(label);

      if(hasChildren){
        var count = countArticles(node);
        var cnt = document.createElement('span');
        cnt.className = 'tcount';
        cnt.textContent = count;
        row.appendChild(cnt);
      }

      wrap.appendChild(row);

      var childWrap = null;
      if(hasChildren){
        childWrap = document.createElement('div');
        childWrap.className = 'tree-children';
        childWrap.appendChild(renderNodes(node.children, depth + 1));
        wrap.appendChild(childWrap);
      }

      row.addEventListener('click', function(){
        if(node.slug){
          clearSearchState();
          location.hash = '#/' + node.slug;
          route();
          closeSidebarMobile();
        } else if(childWrap){
          var open = childWrap.classList.toggle('open');
          twist.classList.toggle('open', open);
        } else {
          clearSearchState();
          location.hash = '#/';
          route();
          closeSidebarMobile();
        }
      });

      frag.appendChild(wrap);
    });
    return frag;
  }

  function expandToSlug(slug){
    var row = treeEl.querySelector('.tree-row[data-slug="' + CSS.escape(slug) + '"]');
    if(!row) return;
    var el = row.closest('.tree-node');
    while(el){
      var parentChildren = el.parentElement;
      if(parentChildren && parentChildren.classList.contains('tree-children')){
        parentChildren.classList.add('open');
        var parentRow = parentChildren.previousElementSibling;
        var t = parentRow && parentRow.querySelector('.twist');
        if(t) t.classList.add('open');
        el = parentChildren.closest('.tree-node');
      } else {
        break;
      }
    }
  }

  function setActiveRow(slug){
    var prev = treeEl.querySelector('.tree-row.active');
    if(prev) prev.classList.remove('active');
    if(slug){
      var row = treeEl.querySelector('.tree-row[data-slug="' + CSS.escape(slug) + '"]');
      if(row){ row.classList.add('active'); expandToSlug(slug); row.scrollIntoView({block:'nearest'}); }
    }
  }

  function topCategories(){
    return state.tree.filter(function(n){ return n.children && n.children.length; });
  }

  function renderHome(){
    breadcrumbEl.innerHTML = '';
    contentEl.innerHTML = '';
    var totalArticles = Object.keys(state.articles).length;

    var hero = document.createElement('div');
    hero.className = 'home-hero';
    hero.innerHTML =
      '<div class="eyebrow">// A FIELD REFERENCE, INDEXED</div>' +
      '<h2>Majd DBA Repo — a field reference, indexed.</h2>' +
      '<p>Installs, upgrades, RAC, ASM, Data Guard, GoldenGate, Exadata, tuning, and cross-engine notes on Oracle, PostgreSQL, SQL Server, MySQL, and DB2 — collected, organized, and searchable.</p>';
    contentEl.appendChild(hero);

    var stats = document.createElement('div');
    stats.className = 'home-stats';
    stats.innerHTML =
      '<div class="stat"><b>' + totalArticles + '</b><span>ARTICLES</span></div>' +
      '<div class="stat"><b>' + topCategories().length + '</b><span>CATEGORIES</span></div>';
    contentEl.appendChild(stats);

    var grid = document.createElement('div');
    grid.className = 'home-cats';
    topCategories().forEach(function(cat){
      var card = document.createElement('button');
      card.className = 'home-cat';
      card.innerHTML = '<div class="hc-title">' + esc(cat.title) + '</div><div class="hc-count">' + countArticles(cat) + ' articles</div>';
      card.addEventListener('click', function(){
        var first = flattenOrder([cat])[0];
        if(first) location.hash = '#/' + first;
      });
      grid.appendChild(card);
    });
    contentEl.appendChild(grid);

    var contact = document.createElement('div');
    contact.className = 'home-contact';
    contact.innerHTML =
      '<div class="hc-text">Maintained by <b>Majd</b> — questions, corrections, or additions welcome.</div>' +
      '<div class="hc-links">' +
        '<a href="mailto:majoood650@gmail.com">majoood650@gmail.com</a>' +
        '<a href="https://wa.me/963936808989" target="_blank" rel="noopener">WhatsApp</a>' +
      '</div>';
    contentEl.appendChild(contact);
    setActiveRow(null);
  }

  function decorateArticleBody(container){
    // wrap <pre> blocks with a copy button
    container.querySelectorAll('pre').forEach(function(pre){
      var wrap = document.createElement('div');
      wrap.className = 'pre-wrap';
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement('button');
      btn.className = 'pre-copy';
      btn.type = 'button';
      btn.textContent = 'copy';
      btn.addEventListener('click', function(){
        navigator.clipboard.writeText(pre.textContent).then(function(){
          btn.textContent = 'copied';
          btn.classList.add('copied');
          setTimeout(function(){ btn.textContent = 'copy'; btn.classList.remove('copied'); }, 1100);
        });
      });
      wrap.appendChild(btn);
    });
    // intercept in-page TOC jump links
    container.querySelectorAll('a[data-jump]').forEach(function(a){
      a.addEventListener('click', function(e){
        e.preventDefault();
        var target = container.querySelector('#' + CSS.escape(a.dataset.jump));
        if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
      });
    });
  }

  function renderArticle(slug){
    var art = state.articles[slug];
    if(!art){ renderNotFound(slug); return; }

    var crumbs = art.breadcrumb || [];
    breadcrumbEl.innerHTML = '<a href="#/">Majd DBA Repo</a>' +
      crumbs.map(function(c){ return '<span class="sep">/</span>' + esc(c); }).join('');

    contentEl.innerHTML = '';
    var h1 = document.createElement('h1');
    h1.className = 'article-title';
    h1.textContent = art.title;
    contentEl.appendChild(h1);

    var body = document.createElement('div');
    body.className = 'article-body';
    body.innerHTML = art.html;
    contentEl.appendChild(body);
    decorateArticleBody(body);

    var order = state.flat;
    var idx = order.indexOf(slug);
    var prevSlug = idx > 0 ? order[idx-1] : null;
    var nextSlug = idx >= 0 && idx < order.length - 1 ? order[idx+1] : null;
    if(prevSlug || nextSlug){
      var navEl = document.createElement('div');
      navEl.className = 'article-nav';
      if(prevSlug){
        var pa = document.createElement('a');
        pa.href = '#/' + prevSlug;
        pa.innerHTML = '<span class="dir">\u2190 Previous</span>' + esc(state.articles[prevSlug].title);
        navEl.appendChild(pa);
      } else { navEl.appendChild(document.createElement('span')); }
      if(nextSlug){
        var na = document.createElement('a');
        na.className = 'next';
        na.href = '#/' + nextSlug;
        na.innerHTML = '<span class="dir">Next \u2192</span>' + esc(state.articles[nextSlug].title);
        navEl.appendChild(na);
      }
      contentEl.appendChild(navEl);
    }

    setActiveRow(slug);
    window.scrollTo(0,0);
  }

  function renderNotFound(slug){
    breadcrumbEl.innerHTML = '<a href="#/">Majd DBA Repo</a>';
    contentEl.innerHTML = '<div class="no-results"><span class="glyph">\u00AF\\_(\u30C4)_/\u00AF</span>No article found for &ldquo;' + esc(slug) + '&rdquo;.</div>';
    setActiveRow(null);
  }

  function clearSearchState(){
    searchInput.value = '';
    state.query = '';
    clearBtn.classList.remove('show');
  }

  function renderSearch(q){
    breadcrumbEl.innerHTML = '<a href="#/">Majd DBA Repo</a><span class="sep">/</span>search';
    var ql = q.toLowerCase();
    var results = state.flat
      .map(function(slug){ return { slug: slug, art: state.articles[slug] }; })
      .filter(function(r){
        var hay = (r.art.title + ' ' + (r.art.text || '')).toLowerCase();
        return hay.indexOf(ql) !== -1;
      })
      .slice(0, 60);

    contentEl.innerHTML = '';
    var h2 = document.createElement('div');
    h2.className = 'home-hero';
    h2.innerHTML = '<div class="eyebrow">' + results.length + ' result' + (results.length===1?'':'s') + '</div><h2 style="font-size:26px;margin-top:8px;">Search: "' + esc(q) + '"</h2>';
    contentEl.appendChild(h2);

    if(!results.length){
      var ne = document.createElement('div');
      ne.className = 'no-results';
      ne.innerHTML = '<span class="glyph">\u00AF\\_(\u30C4)_/\u00AF</span>Nothing matched. Try a different term.';
      contentEl.appendChild(ne);
      return;
    }

    var list = document.createElement('div');
    results.forEach(function(r){
      var item = document.createElement('div');
      item.className = 'sr-item';
      var crumb = (r.art.breadcrumb || []).join(' / ');
      item.innerHTML = '<div class="sr-title">' + esc(r.art.title) + '</div><div class="sr-crumb">' + esc(crumb) + '</div>';
      item.addEventListener('click', function(){ clearSearchState(); location.hash = '#/' + r.slug; route(); });
      list.appendChild(item);
    });
    contentEl.appendChild(list);
    setActiveRow(null);
  }

  function route(){
    var hash = location.hash.replace(/^#\/?/, '');
    if(state.query){
      renderSearch(state.query);
    } else if(!hash){
      renderHome();
    } else {
      renderArticle(hash);
    }
    contentEl.classList.remove('page-enter');
    void contentEl.offsetWidth;
    contentEl.classList.add('page-enter');
  }

  searchInput.addEventListener('input', function(){
    state.query = searchInput.value.trim();
    clearBtn.classList.toggle('show', !!state.query);
    route();
  });
  clearBtn.addEventListener('click', function(){
    searchInput.value = '';
    state.query = '';
    clearBtn.classList.remove('show');
    searchInput.focus();
    route();
  });
  hamburger.addEventListener('click', function(){
    sidebar.classList.toggle('open');
    scrim.classList.toggle('show');
  });
  scrim.addEventListener('click', closeSidebarMobile);
  function closeSidebarMobile(){ sidebar.classList.remove('open'); scrim.classList.remove('show'); }

  window.addEventListener('hashchange', route);
  document.addEventListener('keydown', function(e){
    if(e.key === '/' && document.activeElement !== searchInput){
      e.preventDefault();
      searchInput.focus();
    }
  });

  fetch('data.json').then(function(r){ return r.json(); }).then(function(d){
    state.tree = d.tree;
    state.articles = d.articles;
    state.flat = flattenOrder(d.tree);
    // precompute plain text for search
    Object.keys(state.articles).forEach(function(slug){
      var tmp = document.createElement('div');
      tmp.innerHTML = state.articles[slug].html;
      state.articles[slug].text = tmp.textContent || '';
    });
    buildTree();
    route();
  }).catch(function(err){
    contentEl.innerHTML = '<div class="no-results">Could not load data.json \u2014 ' + esc(String(err)) + '</div>';
  });
})();
