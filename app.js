(function () {
  'use strict';
  var G = window.GitData, $ = function (id) { return document.getElementById(id); }, cat = '', vals = {}, KEY = 'git-cs-vals', stars = [];
  try { stars = JSON.parse(localStorage.getItem('git-cs-stars')) || []; } catch (e) {}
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
    if ($('starOnly').checked) res = res.filter(function (x) { return stars.indexOf(x.task) >= 0; });
    res.forEach(function (x) {
      var d = el('article', 'entry'), h = el('h3'); h.appendChild(el('span', null, x.task)); h.appendChild(el('span', 'lvl ' + x.level, x.level));
      var on = stars.indexOf(x.task) >= 0, st = el('button', 'star', on ? '★' : '☆'); st.type = 'button'; st.setAttribute('aria-pressed', String(on)); st.setAttribute('aria-label', 'Star ' + x.task);
      st.onclick = function () { var i = stars.indexOf(x.task); if (i >= 0) stars.splice(i, 1); else stars.push(x.task); try { localStorage.setItem('git-cs-stars', JSON.stringify(stars)); } catch (e) {} render(); };
      h.appendChild(st); d.appendChild(h);
      x.cmds.forEach(function (c) {
        var row = el('div', 'cmd'), code = el('code', null, G.fill(c, vals)), b = el('button', null, 'Copy'); b.type = 'button';
        b.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1000); };
        row.appendChild(code); row.appendChild(b); d.appendChild(row);
      });
      d.appendChild(el('p', null, x.explain)); box.appendChild(d);
    });
    $('count').textContent = res.length ? res.length + ' recipe' + (res.length === 1 ? '' : 's') : 'Nothing found. Try other words, like "undo" or "branch".';
  }
  $('q').addEventListener('input', render); $('starOnly').addEventListener('change', render);
  $('printBtn').onclick = function () { window.print(); };
  function copy(t, b) { if (navigator.clipboard) navigator.clipboard.writeText(t); if (b) { var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1000); } }
  function tab(n) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-panel]'), function (p) { p.hidden = p.dataset.panel !== n; });
    Array.prototype.forEach.call($('tabs').children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.tab === n)); });
  }
  Array.prototype.forEach.call($('tabs').children, function (b) { b.onclick = function () { tab(b.dataset.tab); }; });
  // explain
  function explainIt() {
    var r = G.explain($('cmdIn').value), box = $('cmdOut'); box.textContent = ''; if (!$('cmdIn').value.trim()) return;
    if (r.error) { box.appendChild(el('p', 'error', r.error)); return; }
    var p = el('p'); p.appendChild(document.createTextNode('Risk: ')); p.appendChild(el('span', 'lvl ' + r.level, r.level)); box.appendChild(p);
    var dl = el('dl', 'parts'); r.parts.forEach(function (x) { dl.appendChild(el('dt', null, x.part)); dl.appendChild(el('dd', null, x.text)); }); box.appendChild(dl);
  }
  $('cmdIn').addEventListener('input', explainIt);
  // commit message
  Object.keys(G.COMMIT_TYPES).forEach(function (k) { var o = el('option', null, k + ' — ' + G.COMMIT_TYPES[k]); o.value = k; $('ctype').appendChild(o); });
  function msg() {
    $('cbreakWrap').hidden = !$('cbreak').checked;
    var m = G.commitMsg({ type: $('ctype').value, scope: $('cscope').value, subject: $('csubject').value, body: $('cbody').value, breaking: $('cbreak').checked, breakingNote: $('cbreakNote').value, issue: $('cissue').value.trim() });
    $('cmsg').textContent = m; var ul = $('clint'); ul.textContent = ''; if ($('csubject').value.trim()) G.lintMsg(m).forEach(function (w) { ul.appendChild(el('li', null, w)); });
    return m;
  }
  ['ctype', 'cscope', 'csubject', 'cbody', 'cbreak', 'cbreakNote', 'cissue'].forEach(function (k) { $(k).addEventListener('input', msg); $(k).addEventListener('change', msg); });
  $('copyMsg').onclick = function () { copy(msg(), $('copyMsg')); };
  $('copyCommit').onclick = function () { var parts = msg().split('\n\n'); copy('git commit ' + parts.map(function (p) { return "-m '" + p.replace(/'/g, "'\\''") + "'"; }).join(' '), $('copyCommit')); };
  $('lintIn').addEventListener('input', function () { var ul = $('lintOut'); ul.textContent = ''; var w = G.lintMsg($('lintIn').value); (w.length ? w : ['Looks good.']).forEach(function (x) { ul.appendChild(el('li', w.length ? null : 'ok', x)); }); });
  msg();
  // gitignore
  var picks = ['Node', 'Secrets', 'macOS'];
  function ign() {
    var box = $('ignPicks'); box.textContent = '';
    Object.keys(G.IGNORE).forEach(function (k) { var b = el('button', null, k); b.type = 'button'; b.setAttribute('aria-pressed', String(picks.indexOf(k) >= 0)); b.onclick = function () { var i = picks.indexOf(k); if (i >= 0) picks.splice(i, 1); else picks.push(k); ign(); }; box.appendChild(b); });
    $('ignOut').textContent = G.gitignore(picks) || '# Pick at least one';
  }
  $('copyIgn').onclick = function () { copy(G.gitignore(picks), $('copyIgn')); };
  $('dlIgn').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([G.gitignore(picks)], { type: 'text/plain' })); a.download = '.gitignore'; a.click(); };
  ign();
  // aliases
  var aliasOn = G.ALIASES.map(function (a) { return a[0]; });
  G.ALIASES.forEach(function (a) {
    var lab = el('label', 'alias'), cb = el('input'); cb.type = 'checkbox'; cb.checked = true;
    cb.onchange = function () { var i = aliasOn.indexOf(a[0]); if (cb.checked && i < 0) aliasOn.push(a[0]); if (!cb.checked && i >= 0) aliasOn.splice(i, 1); aliases(); };
    lab.appendChild(cb); lab.appendChild(el('code', null, 'git ' + a[0])); lab.appendChild(el('span', null, ' ' + a[2] + ' (git ' + a[1] + ')')); $('aliasList').appendChild(lab);
  });
  function aliases() { $('aliasOut').textContent = G.aliasCmds(aliasOn).join('\n'); }
  $('copyAlias').onclick = function () { copy($('aliasOut').textContent, $('copyAlias')); };
  aliases();
  render();
})();
