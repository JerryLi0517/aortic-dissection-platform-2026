/**
 * ==========================================================================
 * 公共组件注入脚本 (js/components.js)
 * 职责：
 *   1. 统一渲染顶部语义化导航栏（含手写 SVG 盾牌+主动脉弓 Logo、当前页高亮、
 *      2027 先心病扩展占位项、移动端汉堡抽屉菜单）
 *   2. 统一渲染页脚（权威免责声明、资料来源机构、版权信息）
 *   3. 注入滚动超过 300px 时显示的“回到顶部”平滑按钮
 * ==========================================================================
 */

(function (global) {
  'use strict';

  const AorticPlatform = (global.AorticPlatform = global.AorticPlatform || {});

  /**
   * 获取当前页面标识（基于 body 的 data-page 属性，降级回退解析文件名）
   */
  function getCurrentPageId() {
    const bodyPage = document.body.getAttribute('data-page');
    if (bodyPage) return bodyPage;
    const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    return file.replace('.html', '') || 'index';
  }

  /**
   * 纯手写 SVG 矢量 Logo：盾牌 + 主动脉弓曲线
   */
  function getBrandLogoSVG() {
    return `
      <svg class="brand-logo" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M22 3L37 9.5V21.5C37 31.2 30.6 38.4 22 41C13.4 38.4 7 31.2 7 21.5V9.5L22 3Z"
              fill="#0F4C81" stroke="#0A355C" stroke-width="1.5"/>
        <path d="M22 6.5L33.8 11.6V21.3C33.8 29.1 28.7 34.9 22 37.2C15.3 34.9 10.2 29.1 10.2 21.3V11.6L22 6.5Z"
              fill="#E8F1F8" fill-opacity="0.14"/>
        <!-- 主动脉弓主干与分支 -->
        <path d="M17.5 31V20.5C17.5 15.8 20.3 13 24.2 13C27.8 13 30 15.6 30 19.6V31"
              stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <!-- 内膜红色警示线 -->
        <path d="M17.5 23.5C17.5 18.8 20.3 16 24.2 16"
              stroke="#F87171" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2.5 2.5"/>
        <!-- 主动脉弓三支头臂血管 -->
        <path d="M21 13.4V9.5M24.2 12.8V8.8M27.3 13.6V9.8"
              stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }

  /**
   * 渲染公共头部导航栏与移动端抽屉
   */
  function renderHeader() {
    const mount = document.getElementById('site-header-mount');
    if (!mount) return;

    const currentId = getCurrentPageId();
    const navItems = AorticPlatform.navItems || [];
    const future = (AorticPlatform.futureModules && AorticPlatform.futureModules[0]) || null;

    const desktopLinksHtml = navItems
      .map(function (item) {
        const isActive = item.id === currentId;
        return `<a href="${item.href}" class="nav-link${isActive ? ' active' : ''}"${
          isActive ? ' aria-current="page"' : ''
        }>${item.label}</a>`;
      })
      .join('');

    const futurePlaceholderHtml = future
      ? `<span class="nav-placeholder" title="2027 升级规划：心血管危重症循证科普网扩展模块" aria-disabled="true">
           <span>${future.label}</span>
           <span class="badge-soon">${future.badge}</span>
         </span>`
      : '';

    const mobileLinksHtml = navItems
      .map(function (item) {
        const isActive = item.id === currentId;
        return `<a href="${item.href}" class="nav-link${isActive ? ' active' : ''}"${
          isActive ? ' aria-current="page"' : ''
        }>
          <span>${item.label}</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </a>`;
      })
      .join('');

    mount.innerHTML = `
      <header class="site-header" role="banner">
        <div class="container header-inner">
          <a href="index.html" class="brand-link" aria-label="返回主动脉夹层科普与预警平台首页">
            ${getBrandLogoSVG()}
            <div class="brand-text">
              <span class="brand-title">主动脉夹层科普与预警平台</span>
              <span class="brand-subtitle">Evidence-Based Aortic Dissection Hub</span>
            </div>
          </a>

          <nav class="nav-desktop" aria-label="主导航">
            ${desktopLinksHtml}
            ${futurePlaceholderHtml}
          </nav>

          <button type="button" class="hamburger-btn" id="hamburger-btn" aria-label="打开导航菜单" aria-expanded="false" aria-controls="mobile-drawer">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </header>

      <!-- 移动端抽屉遮罩与导航面板 -->
      <div class="drawer-backdrop" id="drawer-backdrop" aria-hidden="true"></div>
      <aside class="mobile-drawer" id="mobile-drawer" aria-label="移动端导航" aria-hidden="true">
        <div class="drawer-header">
          <span class="drawer-title">导航菜单</span>
          <button type="button" class="drawer-close" id="drawer-close" aria-label="关闭导航菜单">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <nav class="drawer-nav">
          ${mobileLinksHtml}
          ${futurePlaceholderHtml}
        </nav>
        <div class="drawer-emergency">
          <strong>急救提示：</strong>如突发剧烈胸背部“撕裂样”疼痛，请立即平卧制动并拨打 <strong>120</strong>，切勿自行驾车前往医院。
        </div>
      </aside>
    `;

    // 绑定移动端抽屉开关交互
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    const closeBtn = document.getElementById('drawer-close');

    function setDrawerState(open) {
      if (!drawer || !backdrop || !hamburgerBtn) return;
      drawer.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      backdrop.setAttribute('aria-hidden', String(!open));
      hamburgerBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    if (hamburgerBtn) {
      hamburgerBtn.addEventListener('click', function () {
        setDrawerState(true);
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        setDrawerState(false);
      });
    }
    if (backdrop) {
      backdrop.addEventListener('click', function () {
        setDrawerState(false);
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) {
        setDrawerState(false);
      }
    });
  }

  /**
   * 渲染公共页脚
   */
  function renderFooter() {
    const mount = document.getElementById('site-footer-mount');
    if (!mount) return;

    mount.innerHTML = `
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-disclaimer" role="alert">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FCA5A5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px" aria-hidden="true">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <div>
              <strong>医学科普免责声明：</strong>本平台内容仅作权威医学科普，不可替代专业临床诊断，如出现突发剧烈胸背撕裂痛请立即拨打 <strong>120</strong>。
            </div>
          </div>

          <div class="footer-grid">
            <div>
              <h3 class="footer-heading">主动脉夹层科普与预警平台</h3>
              <p class="footer-text">
                面向公众与高危人群的循证医学急症科普平台，聚焦急性主动脉夹层的早期识别、Stanford 分型理解、规范诊疗路径与风险自测预警。
                代码采用模块化架构设计，预留 2027 年升级为《心血管危重症循证科普网》（纳入先心病专区）的平滑扩展空间。
              </p>
            </div>

            <div>
              <h3 class="footer-heading">全站快捷导航</h3>
              <ul class="footer-links">
                <li><a href="index.html">首页预警与 Stanford 图解</a></li>
                <li><a href="pathology.html">疾病机制、高危诱因与图表</a></li>
                <li><a href="treatment.html">急诊诊断、手术对比与路径</a></li>
                <li><a href="references.html">2020+ 权威文献检索库</a></li>
                <li><a href="contact.html">健康风险自测与科普反馈</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-heading">核心循证资料来源机构</h3>
              <p class="footer-text">
                Mayo Clinic（梅奥诊所）、Cleveland Clinic（克利夫兰医学中心）、Mass General Brigham / 麻省总医院、
                European Heart Journal（2024 ESC 指南）、Nature Reviews Cardiology 及 The Lancet / eClinicalMedicine。
              </p>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; 2026 主动脉夹层科普与预警平台 · 《Web技术应用》课程设计作品</span>
            <span>制作人：<strong style="color:#FFFFFF;">李卓渝</strong>（学号：2025130011 · 2025级数据科学与大数据技术1班）</span>
          </div>
        </div>
      </footer>
    `;
  }

  /**
   * 注入“回到顶部”悬浮按钮（滚动超过 300px 时显示）
   */
  function initBackToTop() {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', '回到页面顶部');
    btn.title = '回到顶部';
    btn.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M18 15l-6-6-6 6"/>
      </svg>
    `;
    document.body.appendChild(btn);

    function toggleVisibility() {
      if (window.scrollY > 300) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    }

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /**
   * 注入顶部阅读进度条
   */
  function initReadingProgress() {
    const bar = document.createElement('div');
    bar.className = 'reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    function updateBar() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    }

    window.addEventListener('scroll', updateBar, { passive: true });
    updateBar();
  }

  /**
   * 注入全局“急诊 120 黄金自救四步指南”弹窗
   */
  function initEmergencyModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'emergency-guide-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'emergency-modal-title');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-header-alert">
          <div>
            <div style="font-size:0.75rem;opacity:0.88;font-weight:700;letter-spacing:0.06em;">EMERGENCY 120 ACTION GUIDE</div>
            <h3 id="emergency-modal-title" style="font-size:1.2rem;font-weight:800;margin-top:2px;">突发撕裂样胸背痛 · 黄金急救四步法</h3>
          </div>
          <button type="button" id="emergency-modal-close" aria-label="关闭急救弹窗" style="width:34px;height:34px;border-radius:8px;background:rgba(255,255,255,0.18);color:#FFF;display:inline-flex;align-items:center;justify-content:center;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="emergency-step-list">
            <div class="emergency-step-item">
              <span class="emergency-step-badge">1</span>
              <div>
                <strong style="display:block;font-size:0.94rem;">立即原地平卧制动，保持情绪平稳</strong>
                <span class="card-text" style="font-size:0.84rem;">停止一切体力活动与走动，避免焦虑哭喊或用力屏气，防止血压骤升撕裂扩大。</span>
              </div>
            </div>
            <div class="emergency-step-item">
              <span class="emergency-step-badge">2</span>
              <div>
                <strong style="display:block;font-size:0.94rem;">即刻拨打 120，明确告知“疑似急性主动脉夹层”</strong>
                <span class="card-text" style="font-size:0.84rem;">请救护车优先转运至具备<strong>胸痛中心及心脏大血管外科手术条件</strong>的三甲医院。</span>
              </div>
            </div>
            <div class="emergency-step-item">
              <span class="emergency-step-badge">3</span>
              <div>
                <strong style="display:block;font-size:0.94rem;">严禁自行驾车就医，勿盲目服用阿司匹林或抗凝药</strong>
                <span class="card-text" style="font-size:0.84rem;">主动脉夹层极易与心梗混淆；在 CTA 确诊前盲目抗凝或溶栓可能引发致命大出血。</span>
              </div>
            </div>
            <div class="emergency-step-item">
              <span class="emergency-step-badge">4</span>
              <div>
                <strong style="display:block;font-size:0.94rem;">家属提前准备病史清单</strong>
                <span class="card-text" style="font-size:0.84rem;">记录发病精确时间、平时血压与用药情况、是否有马凡综合征或主动脉瘤家族史。</span>
              </div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap;">
            <a href="contact.html" class="btn btn-outline">前往风险自测</a>
            <button type="button" id="emergency-modal-ok" class="btn btn-alert">我已了解急救要点</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    function setOpen(open) {
      modal.classList.toggle('open', open);
      modal.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    AorticPlatform.openEmergencyModal = function () {
      setOpen(true);
    };

    document.getElementById('emergency-modal-close').addEventListener('click', function () {
      setOpen(false);
    });
    document.getElementById('emergency-modal-ok').addEventListener('click', function () {
      setOpen(false);
    });
    modal.addEventListener('click', function (e) {
      if (e.target === modal) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) setOpen(false);
    });

    // 委托监听所有带 data-open-emergency 属性的触发元素
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-open-emergency]')) {
        e.preventDefault();
        setOpen(true);
      }
    });
  }

  // 页面 DOM 解析完成后自动注入公共组件
  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    renderFooter();
    initBackToTop();
    initReadingProgress();
    initEmergencyModal();
  });
})(window);
