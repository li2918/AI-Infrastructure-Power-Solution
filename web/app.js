/* ============================================================
   永昌电力 · 战略报告展示网站 - 交互脚本
   依赖: marked.js (CDN), Chart.js (CDN, 首页才用)
   ============================================================ */

(function () {
  'use strict';

  // ---------------------------------------------------------
  // Markdown 渲染（报告页）
  // ---------------------------------------------------------
  function renderMarkdown() {
    var mdEl = document.getElementById('md-source');
    var outEl = document.getElementById('content');
    if (!mdEl || !outEl || typeof marked === 'undefined') return;

    marked.setOptions({
      gfm: true,
      breaks: false,
      headerIds: true,
      mangle: false
    });

    // 自定义 renderer: 给 heading 加 id 用于 TOC 锚点
    var renderer = new marked.Renderer();
    var headingCounter = 0;
    renderer.heading = function (text, level) {
      headingCounter++;
      var slug = 'h-' + headingCounter;
      return '<h' + level + ' id="' + slug + '">' + text + '</h' + level + '>';
    };

    // 表格外包裹 div 用于横向滚动
    renderer.table = function (header, body) {
      return '<div class="table-wrap"><table><thead>' + header + '</thead><tbody>' + body + '</tbody></table></div>';
    };

    marked.use({ renderer: renderer });

    var raw = mdEl.textContent;
    outEl.innerHTML = marked.parse(raw);

    buildTOC();
    enhanceTables();
    observeHeadings();
  }

  // ---------------------------------------------------------
  // 自动生成 TOC（H2 + H3）
  // ---------------------------------------------------------
  function buildTOC() {
    var tocEl = document.getElementById('toc');
    var contentEl = document.getElementById('content');
    if (!tocEl || !contentEl) return;

    var headings = contentEl.querySelectorAll('h2, h3');
    if (!headings.length) return;

    var html = '';
    headings.forEach(function (h) {
      var level = h.tagName.toLowerCase();
      var id = h.id;
      var text = h.textContent;
      // 截断过长 TOC 项
      if (text.length > 32) text = text.slice(0, 30) + '…';
      html += '<li><a class="' + level + '" href="#' + id + '">' + escapeHtml(text) + '</a></li>';
    });
    tocEl.innerHTML = html;

    // 点击 TOC 平滑滚动
    tocEl.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        e.preventDefault();
        var id = e.target.getAttribute('href').slice(1);
        var target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', '#' + id);
        }
      }
    });
  }

  // ---------------------------------------------------------
  // IntersectionObserver: 高亮当前可见的 TOC 项
  // ---------------------------------------------------------
  function observeHeadings() {
    var tocEl = document.getElementById('toc');
    var contentEl = document.getElementById('content');
    if (!tocEl || !contentEl) return;

    var headings = contentEl.querySelectorAll('h2, h3');
    if (!headings.length || !('IntersectionObserver' in window)) return;

    var tocLinks = {};
    tocEl.querySelectorAll('a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href) tocLinks[href.slice(1)] = a;
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var id = entry.target.id;
          // 清除全部 active
          Object.values(tocLinks).forEach(function (a) {
            a.classList.remove('active');
          });
          if (tocLinks[id]) {
            tocLinks[id].classList.add('active');
            // 滚动 TOC 让当前项可见
            tocLinks[id].scrollIntoView({ block: 'nearest' });
          }
        }
      });
    }, {
      rootMargin: '-80px 0px -70% 0px',
      threshold: 0
    });

    headings.forEach(function (h) { io.observe(h); });
  }

  // ---------------------------------------------------------
  // 表格数字列右对齐
  // ---------------------------------------------------------
  function enhanceTables() {
    document.querySelectorAll('.content table').forEach(function (table) {
      var rows = table.querySelectorAll('tbody tr');
      if (!rows.length) return;
      // 检测每列是否大部分为数字
      var colCount = rows[0].cells.length;
      for (var c = 1; c < colCount; c++) {
        var numericCount = 0;
        var total = 0;
        for (var r = 0; r < rows.length; r++) {
          var cell = rows[r].cells[c];
          if (!cell) continue;
          total++;
          var txt = cell.textContent.trim();
          if (/^[\d\-+,.%×$¥€()\s万亿]+$/.test(txt) || /^\d/.test(txt)) {
            numericCount++;
          }
        }
        if (total > 0 && numericCount / total > 0.6) {
          // 大部分是数字 → 右对齐这一列
          for (var rr = 0; rr < rows.length; rr++) {
            if (rows[rr].cells[c]) rows[rr].cells[c].setAttribute('data-num', '1');
          }
          var th = table.querySelectorAll('thead th')[c];
          if (th) th.setAttribute('data-num', '1');
        }
      }
    });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  // ---------------------------------------------------------
  // 首页图表（仅 index 用）
  // ---------------------------------------------------------
  function renderCharts() {
    if (typeof Chart === 'undefined') return;

    Chart.defaults.font.family = '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    Chart.defaults.color = '#475569';

    var palette = {
      primary: '#0a2540',
      gold: '#c9a55c',
      blue: '#1e40af',
      teal: '#0d9488',
      slate: '#475569',
      light: '#cbd5e1'
    };

    // 图 1: 5 年营收增长
    var c1 = document.getElementById('chart-revenue');
    if (c1) {
      new Chart(c1, {
        type: 'bar',
        data: {
          labels: ['2026', '2027', '2028', '2029', '2030'],
          datasets: [
            {
              label: '国内传统',
              data: [1.6, 2.2, 3.0, 3.8, 4.5],
              backgroundColor: palette.slate
            },
            {
              label: '国内 AIDC',
              data: [0.7, 2.0, 4.0, 6.5, 9.0],
              backgroundColor: palette.primary
            },
            {
              label: '海外 (全部贸易出口)',
              data: [0.1, 0.8, 2.5, 4.5, 7.5],
              backgroundColor: palette.gold
            },
            {
              label: '服务/ARR',
              data: [0.1, 0.2, 0.5, 0.7, 1.0],
              backgroundColor: palette.teal
            }
          ]
        },
        options: chartOpts({
          stacked: true,
          yLabel: '营收 (亿元)'
        })
      });
    }

    // 图 2: 收入结构对比（2026 vs 2030）饼图替换为水平堆叠
    var c2 = document.getElementById('chart-mix');
    if (c2) {
      new Chart(c2, {
        type: 'bar',
        data: {
          labels: ['2026', '2030'],
          datasets: [
            { label: '国内传统', data: [64, 20], backgroundColor: palette.slate },
            { label: '国内 AIDC', data: [28, 41], backgroundColor: palette.primary },
            { label: '海外贸易出口', data: [4, 34], backgroundColor: palette.gold },
            { label: '服务', data: [4, 5], backgroundColor: palette.teal }
          ]
        },
        options: chartOpts({
          stacked: true,
          horizontal: true,
          yLabel: '占比 (%)',
          max: 100
        })
      });
    }

    // 图 3: 三条出海航线营收
    var c3 = document.getElementById('chart-overseas');
    if (c3) {
      new Chart(c3, {
        type: 'line',
        data: {
          labels: ['2026', '2027', '2028', '2029', '2030'],
          datasets: [
            {
              label: '美国 (broker + 分销)',
              data: [0, 0.1, 0.3, 0.6, 1.0],
              borderColor: '#dc2626',
              backgroundColor: 'rgba(220,38,38,.08)',
              fill: true,
              tension: .35
            },
            {
              label: '中东 (沙/UAE/GCC)',
              data: [0, 0.14, 0.6, 1.35, 3.0],
              borderColor: palette.gold,
              backgroundColor: 'rgba(201,165,92,.1)',
              fill: true,
              tension: .35
            },
            {
              label: '东南亚 (印/越/马/泰)',
              data: [0.08, 0.31, 0.85, 1.7, 3.3],
              borderColor: palette.primary,
              backgroundColor: 'rgba(10,37,64,.1)',
              fill: true,
              tension: .35
            },
            {
              label: '其他 (印度/北非/中亚/拉美/非洲)',
              data: [0.02, 0.25, 0.75, 1.55, 2.2],
              borderColor: palette.teal,
              backgroundColor: 'rgba(13,148,136,.1)',
              fill: true,
              tension: .35
            }
          ]
        },
        options: chartOpts({ yLabel: '营收 (亿元)' })
      });
    }

    // 图 4: 净利率 & 毛利率
    var c4 = document.getElementById('chart-margin');
    if (c4) {
      new Chart(c4, {
        type: 'line',
        data: {
          labels: ['2026', '2027', '2028', '2029', '2030'],
          datasets: [
            {
              label: '毛利率',
              data: [21, 23, 25, 27, 28],
              borderColor: palette.primary,
              backgroundColor: 'rgba(10,37,64,.08)',
              fill: true,
              tension: .3,
              pointRadius: 5,
              pointBackgroundColor: palette.primary
            },
            {
              label: '净利率',
              data: [2.9, 3.8, 6.5, 9.2, 11.2],
              borderColor: palette.gold,
              borderWidth: 2.5,
              fill: false,
              tension: .3,
              pointRadius: 5,
              pointBackgroundColor: palette.gold
            }
          ]
        },
        options: chartOpts({ yLabel: '%', max: 40 })
      });
    }
  }

  function chartOpts(opt) {
    opt = opt || {};
    return {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: opt.horizontal ? 'y' : 'x',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            boxWidth: 12,
            boxHeight: 12,
            padding: 14,
            font: { size: 12 }
          }
        },
        tooltip: {
          backgroundColor: '#0a2540',
          padding: 10,
          titleFont: { size: 13 },
          bodyFont: { size: 12 },
          cornerRadius: 6
        }
      },
      scales: {
        x: {
          stacked: opt.stacked || false,
          grid: { display: false },
          ticks: { font: { size: 11 } }
        },
        y: {
          stacked: opt.stacked || false,
          beginAtZero: true,
          max: opt.max,
          title: opt.yLabel ? {
            display: true,
            text: opt.yLabel,
            font: { size: 11 },
            color: '#94a3b8'
          } : undefined,
          grid: { color: 'rgba(226,232,240,.6)' },
          ticks: { font: { size: 11 } }
        }
      }
    };
  }

  // ---------------------------------------------------------
  // 启动
  // ---------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    renderMarkdown();
    renderCharts();
  });
})();
