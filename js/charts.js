/**
 * ==========================================================================
 * 纯原生 HTML5 Canvas 数据可视化模块 (js/charts.js)
 * 特性：
 *   1. 零第三方图表库依赖，完全手写 Canvas 2D API 绘制
 *   2. 自动适配高分屏（window.devicePixelRatio）保证文字与线条清晰锐利
 *   3. 监听窗口 resize 防抖重绘，优化窄屏手机图例换行防截断
 *   4. 支持鼠标悬停 / 触屏点击高亮数据条并显示悬浮提示框（Tooltip）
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
    const height = Math.max(250, Math.floor(rect.height));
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
   * 辅助函数：绘制圆角矩形路径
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
   * 辅助函数：创建或获取图表悬浮提示元素
   */
  function getTooltipEl(wrapper) {
    let tip = wrapper.querySelector('.canvas-tooltip');
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'canvas-tooltip';
      wrapper.appendChild(tip);
    }
    return tip;
  }

  /**
   * 图表 1：横向柱状图 —— 主动脉夹层常见高危危险因素分布占比
   */
  function drawRiskFactorsChart(canvas, progress, hoverIndex) {
    const data = AorticPlatform.chartData && AorticPlatform.chartData.riskFactors;
    if (!canvas || !data) return [];

    const setup = setupHiDPICanvas(canvas);
    const ctx = setup.ctx;
    const w = setup.width;
    const h = setup.height;
    const isNarrow = w < 420;

    ctx.clearRect(0, 0, w, h);

    const padLeft = isNarrow ? 114 : 154;
    const padRight = 44;
    const padTop = 16;
    const padBottom = 32;
    const chartW = Math.max(80, w - padLeft - padRight);
    const chartH = Math.max(120, h - padTop - padBottom);

    // 绘制纵向参考网格线（0% - 100%）
    ctx.font = (isNarrow ? '10.5px ' : '12px ') + 'sans-serif';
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

    const count = data.labels.length;
    const rowH = chartH / count;
    const barH = Math.min(24, rowH * 0.56);
    const hitBoxes = [];

    for (let i = 0; i < count; i++) {
      const label = data.labels[i];
      const val = data.values[i];
      const color = data.colors[i];
      const isHovered = hoverIndex === i;
      const cy = padTop + rowH * i + rowH / 2;
      const barY = cy - barH / 2;
      const barW = ((chartW * val) / 100) * progress;

      // 悬停整行浅底高亮
      if (isHovered) {
        ctx.fillStyle = 'rgba(15, 76, 129, 0.06)';
        fillRoundRect(ctx, 4, cy - rowH / 2 + 2, w - 8, rowH - 4, 6);
      }

      // 左侧类目标签
      ctx.fillStyle = isHovered ? '#0F4C81' : '#1E293B';
      ctx.font = (isHovered ? '700 ' : '600 ') + (isNarrow ? '10.5px ' : '12.5px ') + 'sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, padLeft - 10, cy);

      // 背景轨道条
      ctx.fillStyle = '#F1F5F9';
      fillRoundRect(ctx, padLeft, barY, chartW, barH, 5);

      // 实际数据条
      ctx.fillStyle = color;
      ctx.globalAlpha = hoverIndex >= 0 && !isHovered ? 0.65 : 1;
      fillRoundRect(ctx, padLeft, barY, Math.max(4, barW), barH, 5);
      ctx.globalAlpha = 1;

      // 右侧百分比数值
      ctx.fillStyle = i === 0 ? '#D9383A' : '#0F4C81';
      ctx.font = '700 12px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(Math.round(val * progress) + '%', padLeft + barW + 7, cy);

      hitBoxes.push({
        index: i,
        yTop: cy - rowH / 2,
        yBottom: cy + rowH / 2,
        label: label,
        value: val + '%',
        cx: padLeft + Math.min(barW, chartW * 0.6),
        cy: cy
      });
    }

    return hitBoxes;
  }

  /**
   * 图表 2：分组对比柱状图 —— 40岁以上 vs 40岁以下发病主因对比
   * 优化：手机窄屏下自动将图例两行排布，避免右侧文字被截断
   */
  function drawAgeComparisonChart(canvas, progress, hoverIndex) {
    const data = AorticPlatform.chartData && AorticPlatform.chartData.ageComparison;
    if (!canvas || !data) return [];

    const setup = setupHiDPICanvas(canvas);
    const ctx = setup.ctx;
    const w = setup.width;
    const h = setup.height;
    const isNarrow = w < 440;

    ctx.clearRect(0, 0, w, h);

    const padLeft = 40;
    const padRight = 14;
    const padTop = isNarrow ? 56 : 40;
    const padBottom = 46;
    const chartW = Math.max(120, w - padLeft - padRight);
    const chartH = Math.max(110, h - padTop - padBottom);

    // 顶部图例（窄屏两行堆叠，桌面单行水平）
    const legendItems = [
      { label: '≥40 岁人群（高血压主导）', color: '#0F4C81' },
      { label: '<40 岁人群（遗传/先天主导）', color: '#D9383A' }
    ];
    ctx.font = (isNarrow ? '600 11px ' : '600 12px ') + 'sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    legendItems.forEach(function (item, idx) {
      const lx = isNarrow ? padLeft : padLeft + idx * 196;
      const ly = isNarrow ? 10 + idx * 20 : 12;
      ctx.fillStyle = item.color;
      fillRoundRect(ctx, lx, ly, 12, 12, 3);
      ctx.fillStyle = '#334155';
      ctx.fillText(item.label, lx + 17, ly + 6);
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
      ctx.fillText(tick + '%', padLeft - 6, y);
    }

    const count = data.categories.length;
    const groupW = chartW / count;
    const barW = Math.min(28, groupW * 0.28);
    const gap = Math.min(8, groupW * 0.08);
    const hitBoxes = [];

    for (let i = 0; i < count; i++) {
      const groupLeft = padLeft + groupW * i;
      const groupCenter = groupLeft + groupW / 2;
      const valOver = data.over40[i];
      const valUnder = data.under40[i];
      const isHovered = hoverIndex === i;

      if (isHovered) {
        ctx.fillStyle = 'rgba(15, 76, 129, 0.06)';
        fillRoundRect(ctx, groupLeft + 4, padTop, groupW - 8, chartH, 6);
      }

      const hOver = ((chartH * valOver) / 100) * progress;
      const hUnder = ((chartH * valUnder) / 100) * progress;

      const xOver = groupCenter - barW - gap / 2;
      const xUnder = groupCenter + gap / 2;
      const yOver = padTop + chartH - hOver;
      const yUnder = padTop + chartH - hUnder;

      ctx.globalAlpha = hoverIndex >= 0 && !isHovered ? 0.65 : 1;

      // ≥40岁柱子（权威蓝）
      ctx.fillStyle = '#0F4C81';
      fillRoundRect(ctx, xOver, yOver, barW, hOver, 4);
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(Math.round(valOver * progress) + '%', xOver + barW / 2, yOver - 3);

      // <40岁柱子（急救红）
      ctx.fillStyle = '#D9383A';
      fillRoundRect(ctx, xUnder, yUnder, barW, hUnder, 4);
      ctx.fillText(Math.round(valUnder * progress) + '%', xUnder + barW / 2, yUnder - 3);

      ctx.globalAlpha = 1;

      // X轴分类标签（窄屏适当简写以防重叠）
      const rawCat = data.categories[i];
      const displayCat = isNarrow && rawCat.length > 5 ? rawCat.slice(0, 5) + '…' : rawCat;
      ctx.fillStyle = isHovered ? '#0F4C81' : '#1E293B';
      ctx.font = (isHovered ? '700 ' : '600 ') + (isNarrow ? '10.5px ' : '12px ') + 'sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(displayCat, groupCenter, padTop + chartH + 10);

      hitBoxes.push({
        index: i,
        xLeft: groupLeft,
        xRight: groupLeft + groupW,
        label: rawCat,
        over40: valOver + '%',
        under40: valUnder + '%',
        cx: groupCenter,
        cy: Math.min(yOver, yUnder)
      });
    }

    return hitBoxes;
  }

  /**
   * 入口方法：在病因页初始化并播放入场绘制动画 + 悬停交互 + 缩放重绘
   */
  AorticPlatform.initPathologyCharts = function () {
    const riskCanvas = document.getElementById('risk-factors-chart');
    const ageCanvas = document.getElementById('age-comparison-chart');
    if (!riskCanvas && !ageCanvas) return;

    let riskBoxes = [];
    let ageBoxes = [];
    let riskHover = -1;
    let ageHover = -1;

    const duration = 700;
    const startTime = performance.now();

    function animateFrame(now) {
      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - raw, 3);

      if (riskCanvas) riskBoxes = drawRiskFactorsChart(riskCanvas, eased, riskHover);
      if (ageCanvas) ageBoxes = drawAgeComparisonChart(ageCanvas, eased, ageHover);

      if (raw < 1) {
        requestAnimationFrame(animateFrame);
      }
    }

    requestAnimationFrame(animateFrame);

    // 绑定图表 1 鼠标悬停提示
    if (riskCanvas) {
      const tip1 = getTooltipEl(riskCanvas.parentElement);
      riskCanvas.addEventListener('mousemove', function (e) {
        const rect = riskCanvas.getBoundingClientRect();
        const my = e.clientY - rect.top;
        const found = riskBoxes.find(function (b) {
          return my >= b.yTop && my <= b.yBottom;
        });
        const nextIdx = found ? found.index : -1;
        if (nextIdx !== riskHover) {
          riskHover = nextIdx;
          riskBoxes = drawRiskFactorsChart(riskCanvas, 1, riskHover);
        }
        if (found) {
          tip1.innerHTML = `<strong>${found.label}</strong>：约占 <b>${found.value}</b>`;
          tip1.style.left = Math.min(rect.width - 170, Math.max(12, e.clientX - rect.left + 12)) + 'px';
          tip1.style.top = Math.max(8, found.cy - 28) + 'px';
          tip1.classList.add('visible');
          riskCanvas.style.cursor = 'pointer';
        } else {
          tip1.classList.remove('visible');
          riskCanvas.style.cursor = 'default';
        }
      });
      riskCanvas.addEventListener('mouseleave', function () {
        riskHover = -1;
        riskBoxes = drawRiskFactorsChart(riskCanvas, 1, -1);
        tip1.classList.remove('visible');
      });
    }

    // 绑定图表 2 鼠标悬停提示
    if (ageCanvas) {
      const tip2 = getTooltipEl(ageCanvas.parentElement);
      ageCanvas.addEventListener('mousemove', function (e) {
        const rect = ageCanvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const found = ageBoxes.find(function (b) {
          return mx >= b.xLeft && mx <= b.xRight;
        });
        const nextIdx = found ? found.index : -1;
        if (nextIdx !== ageHover) {
          ageHover = nextIdx;
          ageBoxes = drawAgeComparisonChart(ageCanvas, 1, ageHover);
        }
        if (found) {
          tip2.innerHTML = `<strong>${found.label}</strong><br>≥40岁：<b>${found.over40}</b> · &lt;40岁：<b>${found.under40}</b>`;
          tip2.style.left = Math.min(rect.width - 190, Math.max(12, found.cx - 80)) + 'px';
          tip2.style.top = Math.max(10, found.cy - 44) + 'px';
          tip2.classList.add('visible');
          ageCanvas.style.cursor = 'pointer';
        } else {
          tip2.classList.remove('visible');
          ageCanvas.style.cursor = 'default';
        }
      });
      ageCanvas.addEventListener('mouseleave', function () {
        ageHover = -1;
        ageBoxes = drawAgeComparisonChart(ageCanvas, 1, -1);
        tip2.classList.remove('visible');
      });
    }

    // 窗口缩放防抖重绘
    let resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (riskCanvas) riskBoxes = drawRiskFactorsChart(riskCanvas, 1, riskHover);
        if (ageCanvas) ageBoxes = drawAgeComparisonChart(ageCanvas, 1, ageHover);
      }, 120);
    });
  };
})(window);
