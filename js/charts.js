/**
 * ==========================================================================
 * 纯原生 HTML5 Canvas 数据可视化模块 (js/charts.js)
 * 特性：
 *   1. 零第三方图表库依赖，完全手写 Canvas 2D API 绘制
 *   2. 自动适配高分屏（window.devicePixelRatio）保证文字与线条清晰锐利
 *   3. 监听窗口 resize 防抖重绘，完整适配桌面端、平板端与手机端
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const AorticPlatform = (global.AorticPlatform = global.AorticPlatform || {});

  /**
   * 辅助函数：初始化高清屏 Canvas 上下文并返回逻辑宽高
   */
  function setupHiDPICanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(260, Math.floor(rect.width));
    const height = Math.max(240, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, width: width, height: height };
  }

  /**
   * 辅助函数：绘制圆角矩形路径（兼容所有现代浏览器）
   */
  function fillRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    if (w <= 0 || h <= 0) return;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    ctx.fill();
  }

  /**
   * 图表 1：横向柱状图 —— 主动脉夹层常见高危危险因素分布占比
   */
  function drawRiskFactorsChart(canvas, progress) {
    const data = AorticPlatform.chartData && AorticPlatform.chartData.riskFactors;
    if (!canvas || !data) return;

    const setup = setupHiDPICanvas(canvas);
    const ctx = setup.ctx;
    const w = setup.width;
    const h = setup.height;
    const isNarrow = w < 420;

    ctx.clearRect(0, 0, w, h);

    const padLeft = isNarrow ? 116 : 154;
    const padRight = 46;
    const padTop = 18;
    const padBottom = 34;
    const chartW = Math.max(80, w - padLeft - padRight);
    const chartH = Math.max(120, h - padTop - padBottom);

    // 绘制纵向参考网格线（0%, 20%, 40%, 60%, 80%, 100%）
    ctx.font = (isNarrow ? '11px ' : '12px ') + 'sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (let tick = 0; tick <= 100; tick += 20) {
      const x = padLeft + (chartW * tick) / 100;
      ctx.strokeStyle = tick === 0 ? '#94A3B8' : '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, padTop + chartH);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.fillText(tick + '%', x, padTop + chartH + 8);
    }

    // 绘制每条横向柱子
    const count = data.labels.length;
    const rowH = chartH / count;
    const barH = Math.min(24, rowH * 0.56);

    for (let i = 0; i < count; i++) {
      const label = data.labels[i];
      const val = data.values[i];
      const color = data.colors[i];
      const cy = padTop + rowH * i + rowH / 2;
      const barY = cy - barH / 2;
      const barW = ((chartW * val) / 100) * progress;

      // 左侧类目标签
      ctx.fillStyle = '#1E293B';
      ctx.font = (isNarrow ? '600 11px ' : '600 12.5px ') + 'sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, padLeft - 10, cy);

      // 背景轨道条
      ctx.fillStyle = '#F1F5F9';
      fillRoundRect(ctx, padLeft, barY, chartW, barH, 5);

      // 实际数据条
      ctx.fillStyle = color;
      fillRoundRect(ctx, padLeft, barY, Math.max(4, barW), barH, 5);

      // 右侧百分比数值
      ctx.fillStyle = i === 0 ? '#D9383A' : '#0F4C81';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(Math.round(val * progress) + '%', padLeft + barW + 7, cy);
    }
  }

  /**
   * 图表 2：分组对比柱状图 —— 40岁以上 vs 40岁以下发病主因对比
   */
  function drawAgeComparisonChart(canvas, progress) {
    const data = AorticPlatform.chartData && AorticPlatform.chartData.ageComparison;
    if (!canvas || !data) return;

    const setup = setupHiDPICanvas(canvas);
    const ctx = setup.ctx;
    const w = setup.width;
    const h = setup.height;
    const isNarrow = w < 420;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 42;
    const padRight = 18;
    const padTop = 40;
    const padBottom = 46;
    const chartW = Math.max(120, w - padLeft - padRight);
    const chartH = Math.max(120, h - padTop - padBottom);

    // 顶部图例
    const legendItems = [
      { label: '≥40 岁人群（高血压主导）', color: '#0F4C81' },
      { label: '<40 岁人群（遗传/先天主导）', color: '#D9383A' }
    ];
    let lx = padLeft;
    ctx.font = (isNarrow ? '600 11px ' : '600 12px ') + 'sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    legendItems.forEach(function (item) {
      ctx.fillStyle = item.color;
      fillRoundRect(ctx, lx, 10, 12, 12, 3);
      ctx.fillStyle = '#334155';
      ctx.fillText(item.label, lx + 17, 16);
      lx += isNarrow ? 152 : 196;
    });

    // 水平参考网格线（0% - 100%）
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let tick = 0; tick <= 100; tick += 20) {
      const y = padTop + chartH - (chartH * tick) / 100;
      ctx.strokeStyle = tick === 0 ? '#94A3B8' : '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + chartW, y);
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.fillText(tick + '%', padLeft - 7, y);
    }

    // 绘制分组双柱
    const count = data.categories.length;
    const groupW = chartW / count;
    const barW = Math.min(30, groupW * 0.28);
    const gap = Math.min(8, groupW * 0.08);

    for (let i = 0; i < count; i++) {
      const groupCenter = padLeft + groupW * i + groupW / 2;
      const valOver = data.over40[i];
      const valUnder = data.under40[i];

      const hOver = ((chartH * valOver) / 100) * progress;
      const hUnder = ((chartH * valUnder) / 100) * progress;

      const xOver = groupCenter - barW - gap / 2;
      const xUnder = groupCenter + gap / 2;
      const yOver = padTop + chartH - hOver;
      const yUnder = padTop + chartH - hUnder;

      // ≥40岁柱子（权威蓝）
      ctx.fillStyle = '#0F4C81';
      fillRoundRect(ctx, xOver, yOver, barW, hOver, 4);
      ctx.fillStyle = '#0F4C81';
      ctx.font = '700 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(Math.round(valOver * progress) + '%', xOver + barW / 2, yOver - 4);

      // <40岁柱子（急救红）
      ctx.fillStyle = '#D9383A';
      fillRoundRect(ctx, xUnder, yUnder, barW, hUnder, 4);
      ctx.fillStyle = '#D9383A';
      ctx.fillText(Math.round(valUnder * progress) + '%', xUnder + barW / 2, yUnder - 4);

      // X轴分类标签
      ctx.fillStyle = '#1E293B';
      ctx.font = (isNarrow ? '600 10.5px ' : '600 12px ') + 'sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(data.categories[i], groupCenter, padTop + chartH + 10);
    }
  }

  /**
   * 入口方法：在病因页初始化并播放入场绘制动画 + 监听窗口缩放重绘
   */
  AorticPlatform.initPathologyCharts = function () {
    const riskCanvas = document.getElementById('risk-factors-chart');
    const ageCanvas = document.getElementById('age-comparison-chart');
    if (!riskCanvas && !ageCanvas) return;

    const duration = 700;
    const startTime = performance.now();

    function animateFrame(now) {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      // easeOutCubic 缓动曲线
      const eased = 1 - Math.pow(1 - raw, 3);

      if (riskCanvas) drawRiskFactorsChart(riskCanvas, eased);
      if (ageCanvas) drawAgeComparisonChart(ageCanvas, eased);

      if (raw < 1) {
        requestAnimationFrame(animateFrame);
      }
    }

    requestAnimationFrame(animateFrame);

    // 窗口缩放防抖重绘
    let resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (riskCanvas) drawRiskFactorsChart(riskCanvas, 1);
        if (ageCanvas) drawAgeComparisonChart(ageCanvas, 1);
      }, 120);
    });
  };
})(window);
