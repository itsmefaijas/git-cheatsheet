(function () {
  'use strict';
  var G = window.GitData, $ = function (id) { return document.getElementById(id); }, cat = '', vals = {}, KEY = 'git-cs-vals';
  try { vals = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function el(tag, c, text) { var e = document.createElement(tag); if (c) e.className = c; if (text != null) e.textContent = text; return e; }
  [''].concat(G.cats()).forEach(function (c) { var b = el('button', null, c || 'All'); b.type = 'button'; b.dataset.c = c; b.onclick = function () { cat = c; render(); }; $('cats').appendChild(b); });
  G.placeholders().forEach(function (p) {
    var k = p.slice(1, -1), lab = el('label', 'field', k), inp = el('input'); inp.id = 'v-' + k; inp.value = vals[k] || ''; inp.placeholder = p;
    inp.oninput = function () { vals[k] = inp.value.trim(); try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch (e) {} render(); };
    lab.appendChild(inp); $('vars').appendChild(lab);
  });
  function render() {
    Array.prototype.forEach.call($('cats').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === cat)); });
    var res = G.search($('q').value, cat), box = $('list'); box.textContent = '';
    res.forEach(function (x) {
      var d = el('article', 'entry'), h = el('h3'); h.appendChild(el('span', null, x.task)); h.appendChild(el('span', 'lvl ' + x.level, x.level)); d.appendChild(h);
      x.cmds.forEach(function (c) {
        var row = el('div', 'cmd'), code = el('code', null, G.fill(c, vals)), b = el('button', null, 'Copy'); b.type = 'button';
        b.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1000); };
        row.appendChild(code); row.appendChild(b); d.appendChild(row);
      });
      d.appendChild(el('p', null, x.explain)); box.appendChild(d);
    });
    $('count').textContent = res.length ? res.length + ' recipe' + (res.length === 1 ? '' : 's') : 'Nothing found. Try other words, like "undo" or "branch".';
  }
  $('q').addEventListener('input', render);
  render();
})();
