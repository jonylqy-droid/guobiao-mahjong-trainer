(function () {
  'use strict';

  var engine = window.MCREngine;
  if (!engine) return;

  var P = engine.P;
  var scoreQ = engine.scoreQ;
  var S = engine.S;
  var fmt = engine.fmt;
  var shuffle = engine.shuffle;
  var pick = engine.pick;
  var valid = engine.valid;
  var assemblable = engine.assemblable;

  var STORAGE_KEY = 'mcrlab-web-v1';
  var modes = ['认番', '拼牌', '8番训练', '图鉴'];
  var filters = ['全部', '顺子', '刻子', '整手', '和法', '小番'];
  var fanFilters = ['全部番', '88', '64', '48', '32', '24', '16', '12', '8', '6', '4', '2', '1'];

  function empty() { return { n: 0, ok: 0, st: 0 }; }

  function tile(t) {
    if (t === '?') return { id: t, face: '?', suit: '', cls: 'blank' };
    var kind = t[1];
    if (kind === 'z' || kind === 'f') return { id: t, face: fmt(t), suit: '', cls: kind };
    return { id: t, face: t[0], suit: fmt(t).slice(1), cls: kind };
  }

  function groups(g) { return g.map(function (a) { return a.map(tile); }); }

  var palette = ['m', 'p', 's', 'z'].map(function (s) {
    return Array.from({ length: s === 'z' ? 7 : 9 }, function (_, i) {
      return tile((i + 1) + s);
    });
  });

  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTile(t) {
    return '<span class="tile ' + esc(t.cls) + '"><span class="face">' + esc(t.face) + '</span>' +
      (t.suit ? '<span class="suit">' + esc(t.suit) + '</span>' : '') + '</span>';
  }

  function renderBoard(board) {
    return '<div class="board">' + board.map(function (g) {
      return '<div class="group">' + g.map(renderTile).join('') + '</div>';
    }).join('') + '</div>';
  }

  var app = {
    mode: '拼牌',
    filter: '全部',
    fanFilter: '全部番',
    stats: empty(),
    rate: '—',
    board: [],
    chosen: [],
    cards: [],
    options: [],
    question: '',
    category: '',
    need: 0,
    selectedCount: 0,
    done: false,
    result: '',
    resultType: '',
    special: -1,
    selected: [],
    last: -1,
    q: null
  };

  function loadStats() {
    var stats = empty();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed.n === 'number') stats = parsed;
      }
    } catch (e) {}
    app.stats = stats;
    app.rate = stats.n ? Math.round(stats.ok / stats.n * 100) + '%' : '—';
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(app.stats)); } catch (e) {}
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 1600);
  }

  function showCards() {
    app.cards = P.map(function (p, i) {
      var ex = p[3]();
      return {
        i: i,
        name: p[0],
        fan: p[1],
        desc: p[2],
        category: p[4],
        scenario: ex.scenario || '',
        assemble: assemblable(p),
        board: groups(ex)
      };
    }).filter(function (p) {
      var catOk = app.filter === '全部' || p.category === app.filter;
      var fanOk = app.fanFilter === '全部番' || String(p.fan) === app.fanFilter;
      return catOk && fanOk;
    });
    render();
  }

  function setMode(mode) {
    app.mode = mode;
    app.special = -1;
    app.last = -1;
    if (mode === '图鉴') showCards();
    else next();
    window.scrollTo(0, 0);
  }

  function setFilter(filter) {
    app.filter = filter;
    showCards();
  }

  function setFan(fan) {
    app.fanFilter = fan;
    showCards();
  }

  function learn(i) {
    i = Number(i);
    app.mode = assemblable(P[i]) ? '拼牌' : '认番';
    app.special = i;
    next();
    window.scrollTo(0, 0);
  }

  function exitSpecial() {
    app.special = -1;
    next();
  }

  function draw() {
    var need = app.need;
    app.selectedCount = app.selected.length;
    app.chosen = app.selected.concat(Array(need - app.selected.length).fill('?')).map(tile);
    render();
  }

  function next() {
    app.selected = [];
    var mode = app.mode;
    if (mode === '图鉴') return;
    app.done = false;
    app.result = '';
    app.resultType = '';
    app.chosen = [];
    app.board = [];
    app.options = [];
    app.selectedCount = 0;
    app.need = 0;

    if (mode === '8番训练') {
      var pool = scoreQ.map(function (_, i) { return i; }).filter(function (i) { return i !== app.last; });
      var i = pick(pool);
      app.last = i;
      var q = scoreQ[i];
      app.q = { correct: q[2], why: q[3] };
      app.question = q[0];
      app.category = '计番练习';
      app.options = shuffle(q[1].slice()).map(function (v) { return { v: v, label: v, cls: '' }; });
      render();
      return;
    }

    var poolP = P.map(function (_, idx) { return idx; }).filter(function (idx) {
      return mode !== '拼牌' || assemblable(P[idx]);
    });
    var idx = app.special >= 0 ? app.special : pick(poolP.filter(function (j) { return j !== app.last; }));
    app.last = idx;
    var p = P[idx];
    var g = p[3]();
    var miss = g.length - 1;
    app.q = { i: idx, p: p, g: g, miss: miss };
    var build = mode === '拼牌';
    var opts = shuffle([idx].concat(shuffle(P.map(function (_, j) { return j; }).filter(function (j) {
      return j !== idx && P[j][4] === p[4];
    })).slice(0, 3)));
    if (opts.length < 4) {
      opts = opts.concat(shuffle(P.map(function (_, j) { return j; }).filter(function (j) {
        return opts.indexOf(j) === -1;
      })).slice(0, 4 - opts.length));
    }
    var scenario = g.scenario || '';
    app.question = build
      ? ('目标：' + p[0] + ' · ' + p[1] + '番')
      : (scenario ? (scenario + '选择最符合的番种。') : '观察牌面，选择最符合的番型。');
    app.category = p[4] + '练习';
    app.board = groups(build ? g.map(function (a, k) { return k === miss ? Array(a.length).fill('?') : a; }) : g);
    app.need = build ? g[miss].length : 0;
    app.options = build ? [] : opts.map(function (j) { return { v: j, label: P[j][0], cls: '' }; });
    if (build) draw();
    else render();
  }

  function chooseTile(t) {
    if (app.done || app.selected.length >= app.need) return;
    var existing = app.q.g.filter(function (_, i) { return i !== app.q.miss; }).flat().concat(app.selected);
    if (existing.filter(function (x) { return x === t; }).length >= 4) {
      toast('同一种牌最多4张');
      return;
    }
    app.selected.push(t);
    draw();
  }

  function undo() {
    if (!app.done) { app.selected.pop(); draw(); }
  }

  function clearSel() {
    if (!app.done) { app.selected = []; draw(); }
  }

  function hint() {
    if (!app.done) {
      app.result = '提示：' + app.q.p[2];
      app.resultType = 'hint';
      render();
    }
  }

  function finish(ok, msg, options) {
    if (app.done) return;
    var stats = { n: app.stats.n, ok: app.stats.ok, st: app.stats.st };
    stats.n += 1;
    stats.ok += Number(ok);
    stats.st = ok ? stats.st + 1 : 0;
    app.stats = stats;
    app.rate = Math.round(stats.ok / stats.n * 100) + '%';
    saveStats();
    app.done = true;
    app.result = (ok ? '✓ 正确！' : '再记一下这个规则。') + '\n' + msg;
    app.resultType = ok ? 'good' : 'bad';
    if (options) app.options = options;
    render();
  }

  function check() {
    if (app.done) return;
    if (app.selected.length !== app.need) {
      app.result = '请先选满需要补齐的牌。';
      app.resultType = 'hint';
      render();
      return;
    }
    var q = app.q;
    var ok = valid(q, app.selected);
    finish(ok, q.p[0] + ' · ' + q.p[1] + '番。' + q.p[2] + (ok ? '' : '\n参考答案：' + q.g[q.miss].map(fmt).join('、')));
  }

  function answer(raw) {
    if (app.done) return;
    var q = app.q;
    var score = app.mode === '8番训练';
    var v = score ? raw : Number(raw);
    var correct = score ? q.correct : q.i;
    var ok = v === correct;
    var opts = app.options.map(function (o) {
      return { v: o.v, label: o.label, cls: o.v === correct ? 'correct' : (o.v === v ? 'wrong' : '') };
    });
    finish(ok, score ? q.why : q.p[0] + ' · ' + q.p[1] + '番。' + q.p[2], opts);
  }

  function resetConfirm() {
    document.getElementById('modal').hidden = false;
  }

  function resetCancel() {
    document.getElementById('modal').hidden = true;
  }

  function resetOk() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    app.stats = empty();
    app.rate = '—';
    document.getElementById('modal').hidden = true;
    render();
  }

  function render() {
    var root = document.getElementById('app');
    var mode = app.mode;
    var html = '<div class="page' + (mode === '拼牌' ? ' with-footer' : '') + '">';
    html += '<div class="brand">MAHJONG LAB · 国标训练</div>';
    html += '<div class="stats">';
    html += '<div><span class="stat-num">' + esc(app.stats.n) + '</span><span class="muted">答题</span></div>';
    html += '<div><span class="stat-num">' + esc(app.rate) + '</span><span class="muted">正确率</span></div>';
    html += '<div><span class="stat-num">' + esc(app.stats.st) + '</span><span class="muted">连续答对</span></div>';
    html += '</div>';
    html += '<div class="tabs" role="tablist">';
    modes.forEach(function (item) {
      html += '<button type="button" role="tab" class="' + (mode === item ? 'active' : '') + '" data-act="mode" data-mode="' + esc(item) + '"' +
        (mode === item ? ' aria-selected="true"' : ' aria-selected="false"') + '>' + esc(item) + '</button>';
    });
    html += '</div>';

    if (mode === '图鉴') {
      html += '<div class="panel">';
      html += '<div class="heading">国标番种图鉴 <span class="tag">' + app.cards.length + ' / ' + P.length + '</span></div>';
      html += '<p class="intro">正式竞赛番，可按类别和番数筛选。按钮会写明进入拼牌还是认番。</p>';
      html += '<div class="filter-label">类别</div>';
      html += '<div class="filters">';
      filters.forEach(function (item) {
        html += '<button type="button" class="filter' + (app.filter === item ? ' active' : '') + '" data-act="filter" data-filter="' + esc(item) + '">' + esc(item) + '</button>';
      });
      html += '</div>';
      html += '<div class="filter-label">番数</div>';
      html += '<div class="filters">';
      fanFilters.forEach(function (item) {
        var label = item === '全部番' ? item : (item + '番');
        html += '<button type="button" class="filter' + (app.fanFilter === item ? ' active' : '') + '" data-act="fan" data-fan="' + esc(item) + '">' + esc(label) + '</button>';
      });
      html += '</div>';
      if (!app.cards.length) {
        html += '<div class="empty-note">这个筛选下没有番种，换一个类别或番数看看。</div>';
      }
      app.cards.forEach(function (item) {
        html += '<div class="catalog">';
        html += '<div class="heading">' + esc(item.name) + '<span class="tag">' + esc(item.fan) + '番 · ' + esc(item.category) + '</span></div>';
        html += renderBoard(item.board);
        if (item.scenario) html += '<div class="scenario">' + esc(item.scenario) + '</div>';
        html += '<div class="desc">' + esc(item.desc) + '</div>';
        html += '<button type="button" data-act="learn" data-i="' + item.i + '" class="outline">' + (item.assemble ? '拼牌练习' : '认番练习') + '</button>';
        html += '</div>';
      });
      html += '</div>';
    } else {
      html += '<div class="panel">';
      var heading = mode === '拼牌' ? '补齐目标番型' : (mode === '认番' ? '看牌识番' : '八番起和判断');
      html += '<div class="heading">' + heading + '<span class="tag">' + esc(app.category) + '</span></div>';
      if (app.special >= 0) {
        html += '<button type="button" class="special" data-act="exit-special">专项练习 · 退出专项</button>';
      }
      html += '<div class="question">' + esc(app.question) + '</div>';
      if (mode !== '8番训练') html += renderBoard(app.board);
      if (mode === '拼牌') {
        html += '<div class="muted chosen-label">你选的牌 ' + app.selectedCount + ' / ' + app.need + '</div>';
        html += '<div class="group chosen">' + app.chosen.map(renderTile).join('') + '</div>';
        html += '<div class="palette">';
        palette.forEach(function (g) {
          html += '<div class="palrow">';
          g.forEach(function (t) {
            html += '<button type="button" class="tap-tile' + (app.done ? ' locked' : '') + '" data-act="tile" data-t="' + esc(t.id) + '">' + renderTile(t) + '</button>';
          });
          html += '</div>';
        });
        html += '</div>';
      } else {
        html += '<div class="choices">';
        app.options.forEach(function (item) {
          html += '<button type="button" class="choice ' + esc(item.cls) + '"' + (app.done ? ' disabled' : '') +
            ' data-act="answer" data-v="' + esc(item.v) + '">' + esc(item.label) + '</button>';
        });
        html += '</div>';
      }
      if (app.result) {
        html += '<div class="result ' + esc(app.resultType) + '">' + esc(app.result) + '</div>';
      }
      if (mode !== '拼牌') {
        html += '<button type="button" class="primary next" data-act="next">下一题</button>';
      }
      html += '</div>';
    }

    html += '<div class="foot">局部组合不等于完整和牌。花牌不计入8番起和。当前不是全81番自动算番器。</div>';
    html += '<a class="rules-link" href="docs/RULES.md">规则说明</a>';
    html += '<button type="button" class="reset" data-act="reset">重置本机训练记录</button>';
    html += '</div>';

    if (mode === '拼牌') {
      html += '<div class="footer">';
      html += '<div class="small-actions">';
      html += '<button type="button" data-act="undo"' + (app.done ? ' disabled' : '') + '>撤销</button>';
      html += '<button type="button" data-act="clear"' + (app.done ? ' disabled' : '') + '>清空</button>';
      html += '<button type="button" data-act="hint"' + (app.done ? ' disabled' : '') + '>提示</button>';
      html += '</div>';
      if (!app.done) {
        html += '<button type="button" class="primary" data-act="check">检查答案</button>';
        html += '<button type="button" class="skip" data-act="next">跳过此题</button>';
      } else {
        html += '<button type="button" class="primary" data-act="next">下一题</button>';
      }
      html += '</div>';
    }

    root.innerHTML = html;
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act]');
    if (!btn || !document.getElementById('app').contains(btn)) return;
    var act = btn.getAttribute('data-act');
    if (act === 'mode') setMode(btn.getAttribute('data-mode'));
    else if (act === 'filter') setFilter(btn.getAttribute('data-filter'));
    else if (act === 'fan') setFan(btn.getAttribute('data-fan'));
    else if (act === 'learn') learn(btn.getAttribute('data-i'));
    else if (act === 'exit-special') exitSpecial();
    else if (act === 'tile') chooseTile(btn.getAttribute('data-t'));
    else if (act === 'undo') undo();
    else if (act === 'clear') clearSel();
    else if (act === 'hint') hint();
    else if (act === 'check') check();
    else if (act === 'next') next();
    else if (act === 'answer') answer(btn.getAttribute('data-v'));
    else if (act === 'reset') resetConfirm();
  });

  document.getElementById('modal-cancel').addEventListener('click', resetCancel);
  document.getElementById('modal-ok').addEventListener('click', resetOk);
  document.getElementById('modal').addEventListener('click', function (e) {
    if (e.target.id === 'modal') resetCancel();
  });

  loadStats();
  next();
})();
