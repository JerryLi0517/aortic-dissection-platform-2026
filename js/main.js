/**
 * ==========================================================================
 * 各页面核心交互逻辑 (js/main.js)
 * 涵盖五大核心交互：
 *   1. 首页：KPI 数字递增动画 + Stanford A/B 型交互式 SVG 解剖切换
 *   2. 病因页：启动原生 Canvas 响应式图表
 *   3. 诊疗页：4 套诊疗与手术方案对比选项卡
 *   4. 文献页：8 篇权威文献实时关键词搜索 + 机构分类筛选 + 动态计数
 *   5. 自测与反馈页：主动脉风险自测分级计算 + 完整 JS 表单验证 + localStorage 留言板
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const AorticPlatform = (global.AorticPlatform = global.AorticPlatform || {});

  /**
   * 工具函数：HTML 转义，防止留言板内容注入
   */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 工具函数：显示轻提示 Toast
   */
  function showToast(message) {
    let toast = document.getElementById('global-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'global-toast';
      toast.className = 'toast-banner';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 3200);
  }

  /* ========================================================================
     交互 1：首页 KPI 数字递增动画 & Stanford A/B 型 SVG 解剖切换
     ======================================================================== */
  function initKpiCounters() {
    const counters = document.querySelectorAll('[data-count-to]');
    if (!counters.length) return;

    function animateCounter(el) {
      if (el.dataset.animated === 'true') return;
      el.dataset.animated = 'true';

      const target = parseFloat(el.dataset.countTo);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const duration = 950;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        el.textContent = prefix + current.toFixed(decimals) + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
        }
      }
      requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      counters.forEach(function (el) {
        observer.observe(el);
      });
    } else {
      counters.forEach(animateCounter);
    }
  }

  function initStanfordInteractive() {
    const btnA = document.getElementById('btn-stanford-a');
    const btnB = document.getElementById('btn-stanford-b');
    const infoMount = document.getElementById('stanford-info-mount');
    const tearA = document.getElementById('svg-tear-a');
    const tearB = document.getElementById('svg-tear-b');
    const badgeSvg = document.getElementById('svg-active-label');

    if (!btnA || !btnB || !infoMount) return;

    function selectType(typeKey) {
      const data = AorticPlatform.stanfordTypes && AorticPlatform.stanfordTypes[typeKey];
      if (!data) return;

      const isA = typeKey === 'A';
      btnA.classList.toggle('active-a', isA);
      btnB.classList.toggle('active-b', !isA);
      btnA.setAttribute('aria-pressed', String(isA));
      btnB.setAttribute('aria-pressed', String(!isA));

      if (tearA) tearA.classList.toggle('active', isA);
      if (tearB) tearB.classList.toggle('active', !isA);
      if (badgeSvg) {
        badgeSvg.textContent = isA
          ? '当前高亮：Stanford A 型（累及升主动脉）'
          : '当前高亮：Stanford B 型（仅累及降主动脉）';
      }

      infoMount.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px;">
          <span class="tag ${isA ? 'tag-alert' : ''}">${data.severity}</span>
          <span class="tag">${data.proportion}</span>
        </div>
        <div class="stanford-info-list">
          <div class="stanford-info-item ${isA ? 'danger' : ''}">
            <h4>病变解剖范围</h4>
            <p>${data.anatomyScope}</p>
          </div>
          <div class="stanford-info-item ${isA ? 'danger' : ''}">
            <h4>临床危险程度</h4>
            <p>${data.dangerLevel}</p>
          </div>
          <div class="stanford-info-item">
            <h4>首选救治原则</h4>
            <p>${data.treatmentPrinciple}</p>
          </div>
        </div>
      `;
    }

    btnA.addEventListener('click', function () {
      selectType('A');
    });
    btnB.addEventListener('click', function () {
      selectType('B');
    });

    // 支持直接点击 SVG 内部升主动脉 / 降主动脉热区切换分型
    const hotspotA = document.getElementById('hotspot-a');
    const hotspotB = document.getElementById('hotspot-b');
    if (hotspotA) {
      hotspotA.addEventListener('click', function () {
        selectType('A');
      });
    }
    if (hotspotB) {
      hotspotB.addEventListener('click', function () {
        selectType('B');
      });
    }

    // 默认展示极高危的 Stanford A 型
    selectType('A');
  }

  /* ========================================================================
     交互 3：诊疗与手术页 —— 4 套诊疗方案对比选项卡
     ======================================================================== */
  function initTreatmentTabs() {
    const navMount = document.getElementById('treatment-tabs-nav');
    const panelMount = document.getElementById('treatment-tab-panel');
    const tabs = AorticPlatform.treatmentTabs;
    if (!navMount || !panelMount || !tabs) return;

    function renderPanel(tabId) {
      const item = tabs.find(function (t) {
        return t.id === tabId;
      }) || tabs[0];

      // 更新按钮激活态
      navMount.querySelectorAll('.tab-btn').forEach(function (btn) {
        const active = btn.dataset.tabId === item.id;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      const tagClass =
        item.tagType === 'alert'
          ? 'tag-alert'
          : item.tagType === 'success'
          ? 'tag-success'
          : '';

      const metricsHtml = item.metrics
        .map(function (m) {
          return `
            <div class="metric-pill">
              <div class="metric-pill-label">${m.label}</div>
              <div class="metric-pill-val">${m.value}</div>
            </div>
          `;
        })
        .join('');

      const pointsHtml = item.points
        .map(function (pt) {
          return `<li>${pt}</li>`;
        })
        .join('');

      panelMount.innerHTML = `
        <div class="tab-panel-box" role="tabpanel">
          <div style="margin-bottom:10px;">
            <span class="tag ${tagClass}">${item.tag}</span>
          </div>
          <h3 style="font-size:1.35rem;font-weight:800;margin-bottom:8px;color:var(--color-text);">${item.title}</h3>
          <p class="card-text" style="font-size:0.96rem;">${item.summary}</p>
          <div class="target-metrics">${metricsHtml}</div>
          <h4 style="font-size:0.95rem;font-weight:700;color:var(--color-primary);">循证临床要点</h4>
          <ul class="bullet-list">${pointsHtml}</ul>
        </div>
      `;
    }

    navMount.innerHTML = tabs
      .map(function (t, idx) {
        return `<button type="button" class="tab-btn${idx === 0 ? ' active' : ''}" role="tab" data-tab-id="${
          t.id
        }" aria-selected="${idx === 0 ? 'true' : 'false'}">${t.shortTitle}</button>`;
      })
      .join('');

    navMount.addEventListener('click', function (e) {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      renderPanel(btn.dataset.tabId);
    });

    renderPanel(tabs[0].id);
  }

  /* ========================================================================
     交互 4：权威文献库页 —— 实时关键词搜索 + 机构分类筛选
     ======================================================================== */
  function initReferencesLibrary() {
    const listMount = document.getElementById('references-list');
    const searchInput = document.getElementById('ref-search-input');
    const filterGroup = document.getElementById('ref-filter-group');
    const countBadge = document.getElementById('ref-count-display');
    const refs = AorticPlatform.references;

    if (!listMount || !refs) return;

    let currentCategory = 'all';
    let currentKeyword = '';

    function renderList() {
      const kw = currentKeyword.trim().toLowerCase();
      const filtered = refs.filter(function (item) {
        const matchCat = currentCategory === 'all' || item.category === currentCategory;
        if (!matchCat) return false;
        if (!kw) return true;
        const haystack = (
          item.title +
          ' ' +
          item.source +
          ' ' +
          item.authors +
          ' ' +
          item.summary +
          ' ' +
          item.year
        ).toLowerCase();
        return haystack.indexOf(kw) !== -1;
      });

      if (countBadge) {
        countBadge.textContent = `当前显示 ${filtered.length} / ${refs.length} 篇权威文献`;
      }

      if (!filtered.length) {
        listMount.innerHTML = `
          <div class="card text-center" style="grid-column:1 / -1;padding:40px 20px;">
            <p class="card-title">未检索到匹配的权威文献</p>
            <p class="card-text">请尝试更换关键词（如 Mayo、ESC、TEVAR、2024、象鼻支架）或切换分类标签。</p>
          </div>
        `;
        return;
      }

      listMount.innerHTML = filtered
        .map(function (item) {
          const catTagClass = item.category === 'journal' ? 'tag-warning' : '';
          return `
            <article class="card card-hover ref-card">
              <div>
                <div class="ref-meta">
                  <span class="ref-year">${item.year}</span>
                  <span class="tag ${catTagClass}">${item.categoryLabel}</span>
                  <span class="tag">${item.source}</span>
                </div>
                <h3 class="ref-title-en">${item.title}</h3>
                <p class="ref-authors">作者 / 机构：${item.authors}</p>
                <p class="card-text">${item.summary}</p>
              </div>
              <div class="ref-footer">
                <button type="button" class="btn btn-outline copy-ref-btn" data-ref-id="${item.id}" style="padding:7px 12px;font-size:0.8rem;">
                  复制引用
                </button>
                <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:7px 14px;font-size:0.8rem;">
                  <span>阅读原始文献</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                    <polyline points="15 3 21 3 21 9"/>
                    <line x1="10" y1="14" x2="21" y2="3"/>
                  </svg>
                </a>
              </div>
            </article>
          `;
        })
        .join('');
    }

    if (searchInput) {
      searchInput.addEventListener('input', function (e) {
        currentKeyword = e.target.value || '';
        renderList();
      });
    }

    if (filterGroup) {
      filterGroup.addEventListener('click', function (e) {
        const btn = e.target.closest('.filter-pill');
        if (!btn) return;
        currentCategory = btn.dataset.category || 'all';
        filterGroup.querySelectorAll('.filter-pill').forEach(function (pill) {
          pill.classList.toggle('active', pill === btn);
        });
        renderList();
      });
    }

    // 一键复制规范引用格式
    listMount.addEventListener('click', function (e) {
      const btn = e.target.closest('.copy-ref-btn');
      if (!btn) return;
      const item = refs.find(function (r) {
        return r.id === btn.dataset.refId;
      });
      if (!item) return;
      const citation = `${item.authors}. ${item.title}[EB/OL]. ${item.source}, ${item.year}. ${item.url}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(citation).then(function () {
          showToast('已复制规范参考文献格式，可直接粘贴至课程报告！');
        }).catch(function () {
          showToast('当前环境不支持自动剪贴板，请手动复制链接。');
        });
      } else {
        showToast('已生成引用：' + item.source + ' (' + item.year + ')');
      }
    });

    renderList();
  }

  /* ========================================================================
     交互 5：风险自测工具 + 表单验证留言板 (localStorage 持久化)
     ======================================================================== */
  function initRiskSelfCheck() {
    const form = document.getElementById('risk-assessment-form');
    const resultMount = document.getElementById('risk-result-mount');
    const resetBtn = document.getElementById('risk-reset-btn');
    if (!form || !resultMount) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const checkedBoxes = form.querySelectorAll('input[name="riskItem"]:checked');

      let hasEmergency = false;
      let score = 0;

      checkedBoxes.forEach(function (box) {
        if (box.dataset.critical === 'true') {
          hasEmergency = true;
        }
        score += parseInt(box.value || '0', 10);
      });

      let levelClass = 'level-low';
      let badgeText = '低风险 · 日常预防建议';
      let badgeClass = 'tag-success';
      let headline = '当前未见明显主动脉夹层高危信号，建议保持心血管健康习惯';
      let advice =
        '您目前勾选的风险因素较少。建议每年常规体检监测血压，保持低盐均衡饮食、规律有氧运动并远离烟草，了解“突发胸背撕裂痛立即打 120”的基本急救常识即可。';

      if (hasEmergency) {
        levelClass = 'level-emergency';
        badgeText = '急症红色预警 · 请立即拨打 120';
        badgeClass = 'tag-alert';
        headline = '您勾选了急性危重警示症状！请即刻平卧制动并拨打 120 急救电话';
        advice =
          '突发剧烈胸背部“撕裂样/刀割样”疼痛或伴晕厥、双上肢脉搏血压明显不对称，高度警惕急性主动脉夹层或急性冠脉综合征。切勿自行步行或驾车就医，应立即原地静卧、避免情绪激动，等待专业急救转运至具备胸痛中心及大血管手术条件的医院。';
      } else if (score >= 4) {
        levelClass = 'level-high';
        badgeText = '高危人群 · 建议心内科 / 血管外科筛查';
        badgeClass = 'tag-warning';
        headline = '您存在多项主动脉夹层长期高危因素，建议尽快预约心血管专科评估';
        advice =
          '长期未控制高血压、遗传性结缔组织病（如马凡综合征）、二叶式主动脉瓣或胸主动脉瘤家族史是主动脉夹层的核心上游诱因。建议近期前往正规医院心内科进行规范降压调药与经胸心脏超声/主动脉影像筛查，避免举重及剧烈憋气发力。';
      } else if (score >= 2) {
        levelClass = 'level-high';
        badgeText = '中度关注 · 加强血压管理与定期体检';
        badgeClass = 'tag-warning';
        headline = '存在一定心血管基础风险，建议规律监测血压并改善生活方式';
        advice =
          '建议居家规律自测血压（目标一般控制在 130/80 mmHg 以下），严格戒烟限酒，控制血脂与动脉硬化进展；如合并高血压请遵医嘱按时服药，切忌骤然停药。';
      }

      resultMount.innerHTML = `
        <div class="risk-result-box ${levelClass}" role="region" aria-live="polite">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <span class="tag ${badgeClass}">${badgeText}</span>
            <button type="button" id="copy-risk-summary-btn" class="btn btn-outline" style="padding:5px 12px;font-size:0.78rem;">复制评估摘要</button>
          </div>
          <h3 style="font-size:1.15rem;font-weight:800;margin-bottom:8px;color:var(--color-text);">${headline}</h3>
          <p class="card-text" style="color:var(--color-text);margin-bottom:12px;">${advice}</p>
          <p style="font-size:0.78rem;color:var(--color-text-muted);border-top:1px dashed var(--color-border);padding-top:10px;">
            <strong>重要免责声明：</strong>本自测工具基于国际循证流行病学危险因素设计，仅用于公众健康科普提示，<strong>不构成任何临床医疗诊断</strong>。如感明显身体不适，请务必以执业医师面诊及医院影像检查为准。
          </p>
        </div>
      `;

      const copyBtn = document.getElementById('copy-risk-summary-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          const summaryText = `【主动脉健康风险自测摘要】分级：${badgeText}｜已勾选 ${checkedBoxes.length} 项风险因素｜提示：${headline}（非临床诊断，仅供参考）`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(summaryText).then(function () {
              showToast('已复制评估摘要，就医沟通时可直接粘贴出示。');
            }).catch(function () {
              showToast('请手动复制结果内容。');
            });
          } else {
            showToast('已完成风险评估汇总。');
          }
        });
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        resultMount.innerHTML = '';
      });
    }
  }

  function initFeedbackForm() {
    const form = document.getElementById('feedback-form');
    const listMount = document.getElementById('feedback-list-mount');
    const clearBtn = document.getElementById('clear-feedback-btn');
    if (!form || !listMount) return;

    const STORAGE_KEY = 'aortic_platform_feedback_v1';
    const nameInput = document.getElementById('fb-name');
    const emailInput = document.getElementById('fb-email');
    const typeSelect = document.getElementById('fb-type');
    const contentInput = document.getElementById('fb-content');
    const charCounter = document.getElementById('fb-char-counter');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function setFieldError(inputEl, errorId, message) {
      const errEl = document.getElementById(errorId);
      const hasError = Boolean(message);
      if (inputEl) inputEl.classList.toggle('is-invalid', hasError);
      if (errEl) {
        errEl.textContent = message || '';
        errEl.classList.toggle('visible', hasError);
      }
      return !hasError;
    }

    function validateName() {
      const val = nameInput.value.trim();
      if (!val) return setFieldError(nameInput, 'err-fb-name', '请填写您的称呼或姓名');
      if (val.length < 2 || val.length > 20) {
        return setFieldError(nameInput, 'err-fb-name', '姓名长度需在 2 至 20 个字符之间');
      }
      return setFieldError(nameInput, 'err-fb-name', '');
    }

    function validateEmail() {
      const val = emailInput.value.trim();
      if (!val) return setFieldError(emailInput, 'err-fb-email', '请填写联系邮箱');
      if (!emailRegex.test(val)) {
        return setFieldError(emailInput, 'err-fb-email', '邮箱格式不正确（示例：name@example.com）');
      }
      return setFieldError(emailInput, 'err-fb-email', '');
    }

    function validateType() {
      if (!typeSelect.value) {
        return setFieldError(typeSelect, 'err-fb-type', '请选择反馈类型');
      }
      return setFieldError(typeSelect, 'err-fb-type', '');
    }

    function validateContent() {
      const val = contentInput.value.trim();
      if (charCounter) charCounter.textContent = `${contentInput.value.length} / 300 字`;
      if (!val) return setFieldError(contentInput, 'err-fb-content', '请填写留言或建议内容');
      if (val.length < 10) {
        return setFieldError(contentInput, 'err-fb-content', '留言内容至少需要 10 个字符');
      }
      if (val.length > 300) {
        return setFieldError(contentInput, 'err-fb-content', '留言内容请控制在 300 字以内');
      }
      return setFieldError(contentInput, 'err-fb-content', '');
    }

    // 实时字段级校验
    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    typeSelect.addEventListener('change', validateType);
    contentInput.addEventListener('input', validateContent);

    function loadMessages() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    }

    function saveMessages(items) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      } catch (err) {
        // 隐私模式下静默降级
      }
    }

    function renderMessages() {
      const items = loadMessages();
      if (!items.length) {
        listMount.innerHTML = `
          <div class="feedback-item text-center">
            <p class="card-text">暂无本地留言记录。提交上方表单后，您的科普反馈将实时展示在此处（基于浏览器 localStorage 保存）。</p>
          </div>
        `;
        return;
      }

      listMount.innerHTML = items
        .map(function (msg) {
          return `
            <article class="feedback-item">
              <div class="feedback-item-header">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong>${escapeHtml(msg.name)}</strong>
                  <span class="tag">${escapeHtml(msg.type)}</span>
                </div>
                <span class="text-muted" style="font-size:0.78rem;">${escapeHtml(msg.time)}</span>
              </div>
              <p class="card-text" style="color:var(--color-text);">${escapeHtml(msg.content)}</p>
            </article>
          `;
        })
        .join('');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const ok1 = validateName();
      const ok2 = validateEmail();
      const ok3 = validateType();
      const ok4 = validateContent();

      if (!(ok1 && ok2 && ok3 && ok4)) {
        return;
      }

      const now = new Date();
      const timeStr =
        now.getFullYear() +
        '-' +
        String(now.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(now.getDate()).padStart(2, '0') +
        ' ' +
        String(now.getHours()).padStart(2, '0') +
        ':' +
        String(now.getMinutes()).padStart(2, '0');

      const items = loadMessages();
      items.unshift({
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        type: typeSelect.value,
        content: contentInput.value.trim(),
        time: timeStr
      });
      saveMessages(items.slice(0, 20));
      renderMessages();

      form.reset();
      if (charCounter) charCounter.textContent = '0 / 300 字';
      showToast('提交成功！感谢您的科普反馈，留言已保存至本地列表。');
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
          // 忽略异常
        }
        renderMessages();
        showToast('已清空本地测试留言记录。');
      });
    }

    renderMessages();
  }

  /* ========================================================================
     统一页面初始化调度
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page') || '';

    if (page === 'index') {
      initKpiCounters();
      initStanfordInteractive();
    } else if (page === 'pathology') {
      if (typeof AorticPlatform.initPathologyCharts === 'function') {
        AorticPlatform.initPathologyCharts();
      }
    } else if (page === 'treatment') {
      initTreatmentTabs();
    } else if (page === 'references') {
      initReferencesLibrary();
    } else if (page === 'contact') {
      initRiskSelfCheck();
      initFeedbackForm();
    }
  });
})(window);
