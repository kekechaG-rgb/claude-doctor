(function () {
  'use strict';

  const CD = window.ClaudeDoctor;

  const I18N = {
    zh: {
      eyebrow: 'CLAUDE CODE & OPUS 5.6 配置体检仪 · v1.1',
      privacy: '纯前端本地运行 · 零数据上传',
      heroTitle: '别只改 Prompt，先给你的 Claude Code 配置做次体检。',
      heroSub: '针对 2026–2027 实测高频翻车点，在浏览器本地 3 秒扫描 CLAUDE.md 膨胀、switchModelsOnFlag 静默降级、effortLevel 升级重置、Stop Hook 死循环、autoMode 漏写 $defaults 与 Opus 5.6 规则偏执，并一键生成 2027 极简 6 件套。',
      presetBloated: '载入典型翻车配置',
      presetClean: '载入 2027 极简模板 (100分)',
      presetClear: '清空输入',
      tabAudit: '配置体检',
      tabAutoFix: '一键修复输出',
      tabStarter: '2027 极简 6 件套',
      importFile: '导入文件',
      claudeFooter: '本地解析，不会上传到任何服务器',
      settingsFooter: '支持粘贴 ~/.claude/settings.json 或项目 .claude/settings.json',
      scopeAuto: '自动识别作用域',
      scopeUser: '全局 ~/.claude/settings.json',
      scopeProject: '项目 .claude/settings.json',
      scoreLabel: '健康度评分',
      viewAutoFix: '查看一键修复方案',
      critLabel: '高危',
      warnLabel: '警告',
      passLabel: '通过',
      sevCritical: '高危',
      sevWarn: '警告',
      sevPass: '通过',
      whyLabel: '踩坑原因',
      fixLabel: '修复建议',
      autofixDesc: '以下配置已基于你的当前输入自动完成清洗：强制关闭静默降级、显式锁定 effortLevel 为 high、补齐 autoMode 内置 $defaults、移除通配 Bash(*)、补齐受保护目录硬拒绝与 Stop Hook 防循环测试闸门。',
      downloadInstaller: '下载一键初始化脚本 (.sh)',
      copy: '复制',
      download: '下载',
      copiedToast: '已复制到剪贴板',
      downloadedToast: '已开始下载文件',
      validJson: 'JSON 语法正常',
      invalidJson: 'JSON 语法错误',
      emptyJson: '未填写',
      linesUnit: '行',
      footerSources: '规则基于公开工程实践整理：Addy Osmani (200 行上限与 Stop Hook)、Sholto Douglas (Opus 5.6 规则偏执)、Boris Cherny (1b 反过拟合护栏)、METR & Microsoft Research Freehand。',
      starterItems: [
        { id: 'claudeMd', path: 'CLAUDE.md', desc: '约 30 行极简工程锚点（命令、边界与验证契约）' },
        { id: 'userSettings', path: '~/.claude/settings.json', desc: '全局关闭静默降级 + 保留 $defaults 的 autoMode' },
        { id: 'projectSettings', path: '.claude/settings.json', desc: '项目级受保护目录硬拦截 + Stop Hook 接入' },
        { id: 'stopHookScript', path: '.claude/hooks/stop-verify.sh', desc: '带 stop_hook_active 防死循环的测试闸门脚本' },
        { id: 'verifySkill', path: '.claude/skills/verify-app/SKILL.md', desc: '按需加载的构建、测试、视觉与数据完整性 Skill' },
        { id: 'corePrompts', path: 'prompts/core-4-prompts.md', desc: '任务前访谈 / 双子代理证伪 / 风险盘点 / 1b 护栏' }
      ]
    },
    en: {
      eyebrow: 'CLAUDE CODE & OPUS 5.6 CONFIG AUDITOR · v1.1',
      privacy: '100% Client-Side · Zero Upload',
      heroTitle: "Don't just prompt. Audit your Claude Code harness.",
      heroSub: 'Deterministic local audit for 7 real-world failure modes: CLAUDE.md bloat (>200 lines), switchModelsOnFlag silent downgrade, Opus 5.6 effortLevel reset, Stop hook loops, missing autoMode $defaults, and rule paranoia — plus a 2027 6-piece starter kit.',
      presetBloated: 'Load Bloated Sample',
      presetClean: 'Load Clean 2027 Starter (100)',
      presetClear: 'Clear',
      tabAudit: 'Config Auditor',
      tabAutoFix: 'Auto-Fix Output',
      tabStarter: '2027 Minimal Starter Kit',
      importFile: 'Import File',
      claudeFooter: 'Parsed locally in your browser. Zero network calls.',
      settingsFooter: 'Paste ~/.claude/settings.json or project .claude/settings.json',
      scopeAuto: 'Auto-detect scope',
      scopeUser: 'User ~/.claude/settings.json',
      scopeProject: 'Project .claude/settings.json',
      scoreLabel: 'HARNESS HEALTH',
      viewAutoFix: 'View Auto-Fix',
      critLabel: 'Critical',
      warnLabel: 'Warn',
      passLabel: 'Pass',
      sevCritical: 'CRITICAL',
      sevWarn: 'WARN',
      sevPass: 'PASS',
      whyLabel: 'WHY IT BREAKS',
      fixLabel: 'FIX',
      autofixDesc: 'Auto-generated from your current inputs: disables silent downgrade, locks effortLevel to high, preserves $defaults in autoMode, strips wildcard Bash(*), locks sensitive paths with Edit(...) denies, and wires a loop-safe Stop hook.',
      downloadInstaller: 'Download Setup Script (.sh)',
      copy: 'Copy',
      download: 'Download',
      copiedToast: 'Copied to clipboard',
      downloadedToast: 'Download started',
      validJson: 'Valid JSON',
      invalidJson: 'JSON Error',
      emptyJson: 'Empty',
      linesUnit: 'lines',
      footerSources: 'Rules distilled from public engineering notes by Addy Osmani (<200 lines & Stop hooks), Sholto Douglas (Opus 5.6 rule paranoia), Boris Cherny (1b CI guardrails), METR, and Microsoft Research Freehand.',
      starterItems: [
        { id: 'claudeMd', path: 'CLAUDE.md', desc: 'Lean project anchor (~30 lines: commands, boundaries, verify)' },
        { id: 'userSettings', path: '~/.claude/settings.json', desc: 'Global switchModelsOnFlag: false + $defaults autoMode' },
        { id: 'projectSettings', path: '.claude/settings.json', desc: 'Project hard Edit(...) denies + Stop hook wiring' },
        { id: 'stopHookScript', path: '.claude/hooks/stop-verify.sh', desc: 'Loop-safe Stop test gate (stop_hook_active + exit 2)' },
        { id: 'verifySkill', path: '.claude/skills/verify-app/SKILL.md', desc: 'On-demand build, test, visual & batch data verify skill' },
        { id: 'corePrompts', path: 'prompts/core-4-prompts.md', desc: 'Interview, Dual Falsification, Pre-Diff Audit & 1b Guardrail' }
      ]
    }
  };

  let state = {
    lang: 'zh',
    activeTab: 'audit',
    activeStarterKey: 'claudeMd',
    scope: 'auto',
    lastReport: null
  };

  // URL param support (?lang=en&preset=clean) for crisp screenshots & direct sharing
  const params = new URLSearchParams(window.location.search);
  if (params.get('lang') === 'en' || params.get('lang') === 'zh') {
    state.lang = params.get('lang');
  }
  if (params.get('tab') && ['audit', 'autofix', 'starter'].includes(params.get('tab'))) {
    state.activeTab = params.get('tab');
  }

  const els = {
    claudeInput: document.getElementById('claude-input'),
    settingsInput: document.getElementById('settings-input'),
    scopeSelect: document.getElementById('scope-select'),
    lineChip: document.getElementById('line-chip'),
    tokenChip: document.getElementById('token-chip'),
    jsonChip: document.getElementById('json-chip'),
    scoreRing: document.getElementById('score-ring-progress'),
    scoreNumber: document.getElementById('score-number'),
    scoreGradeTitle: document.getElementById('score-grade-title'),
    scoreCounts: document.getElementById('score-counts'),
    findingsList: document.getElementById('findings-list'),
    tabAuditCount: document.getElementById('tab-audit-count'),
    fixUserSettings: document.getElementById('fix-user-settings'),
    fixProjectSettings: document.getElementById('fix-project-settings'),
    fixClaudeMd: document.getElementById('fix-claude-md'),
    starterNav: document.getElementById('starter-nav'),
    starterFileTitle: document.getElementById('starter-file-title'),
    starterCode: document.getElementById('starter-code'),
    toast: document.getElementById('toast'),
    fileClaude: document.getElementById('file-claude'),
    fileSettings: document.getElementById('file-settings')
  };

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('visible'), 2000);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatInlineCode(str) {
    return escapeHtml(str).replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function copyText(text) {
    const t = I18N[state.lang];
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t.copiedToast)).catch(() => fallbackCopy(text, t.copiedToast));
    } else {
      fallbackCopy(text, t.copiedToast);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(msg);
  }

  function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(I18N[state.lang].downloadedToast);
  }

  function applyStaticTranslations() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      if (t[key]) node.textContent = t[key];
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === state.lang);
    });

    // Update scope options
    els.scopeSelect.options[0].textContent = t.scopeAuto;
    els.scopeSelect.options[1].textContent = t.scopeUser;
    els.scopeSelect.options[2].textContent = t.scopeProject;

    renderStarterKit();
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.getAttribute('data-panel') === tabName);
    });
  }

  function renderAudit() {
    const t = I18N[state.lang];
    const report = CD.auditConfig({
      claudeMd: els.claudeInput.value,
      settingsJson: els.settingsInput.value,
      scope: els.scopeSelect.value
    });
    state.lastReport = report;

    // Update input chips
    els.lineChip.textContent = `${report.metrics.lines} / 200 ${t.linesUnit}`;
    els.lineChip.className = 'metric-chip ' + (report.metrics.lines > 200 ? 'danger' : report.metrics.lines > 140 ? 'warn' : 'ok');
    els.tokenChip.textContent = `~${report.metrics.tokens} tok`;

    const hasSettingsText = els.settingsInput.value.trim().length > 0;
    if (!hasSettingsText) {
      els.jsonChip.textContent = t.emptyJson;
      els.jsonChip.className = 'metric-chip';
    } else if (report.metrics.jsonValid) {
      els.jsonChip.textContent = t.validJson;
      els.jsonChip.className = 'metric-chip ok';
    } else {
      els.jsonChip.textContent = t.invalidJson;
      els.jsonChip.className = 'metric-chip danger';
    }

    // Score ring (r=33 -> circumference ~207.345)
    const circumference = 2 * Math.PI * 33;
    const offset = circumference * (1 - report.score / 100);
    els.scoreRing.style.strokeDasharray = String(circumference);
    els.scoreRing.style.strokeDashoffset = String(offset);

    if (report.grade.key === 'healthy') {
      els.scoreRing.style.stroke = '#25684C';
    } else if (report.grade.key === 'caution') {
      els.scoreRing.style.stroke = '#C27A1C';
    } else {
      els.scoreRing.style.stroke = '#B53827';
    }

    els.scoreNumber.textContent = String(report.score);
    els.scoreGradeTitle.textContent = report.grade[state.lang];
    els.tabAuditCount.textContent = `${report.score}/100`;

    els.scoreCounts.innerHTML = [
      `<span class="count-pill fail">${t.critLabel} ${report.counts.critical}</span>`,
      `<span class="count-pill warn">${t.warnLabel} ${report.counts.warn}</span>`,
      `<span class="count-pill pass">${t.passLabel} ${report.counts.pass}</span>`
    ].join('');

    // Render findings
    const severityOrder = { critical: 0, warn: 1, pass: 2 };
    const sorted = report.checks.slice().sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    els.findingsList.innerHTML = sorted.map((c) => {
      const badgeLabel = c.severity === 'critical' ? t.sevCritical : c.severity === 'warn' ? t.sevWarn : t.sevPass;
      return `
        <article class="finding-card ${c.severity}">
          <div class="finding-head">
            <div class="finding-title-wrap">
              <span class="finding-num">${c.id}</span>
              <h3 class="finding-title">${escapeHtml(c.title[state.lang])}</h3>
            </div>
            <span class="sev-badge ${c.severity}">${badgeLabel}</span>
          </div>
          <p class="finding-evidence">${formatInlineCode(c.evidence[state.lang])}</p>
          <p class="finding-detail"><span class="detail-label">${t.whyLabel}</span>${formatInlineCode(c.why[state.lang])}</p>
          <p class="finding-fix"><span class="detail-label">${t.fixLabel}</span>${formatInlineCode(c.fix[state.lang])}</p>
        </article>
      `;
    }).join('');

    // Update Auto-Fix tab contents
    els.fixUserSettings.textContent = report.autoFix.userSettingsJson;
    els.fixProjectSettings.textContent = report.autoFix.projectSettingsJson;
    els.fixClaudeMd.textContent = report.autoFix.claudeMd;
  }

  function renderStarterKit() {
    const t = I18N[state.lang];
    els.starterNav.innerHTML = t.starterItems.map((item) => {
      const active = item.id === state.activeStarterKey ? 'active' : '';
      return `
        <button type="button" class="starter-item ${active}" data-starter="${item.id}">
          <span class="starter-item-path">${escapeHtml(item.path)}</span>
          <span class="starter-item-desc">${escapeHtml(item.desc)}</span>
        </button>
      `;
    }).join('') + `
      <div class="starter-bundle-box">
        <button type="button" class="btn btn-primary" id="btn-download-installer">${escapeHtml(t.downloadInstaller)}</button>
      </div>
    `;

    const activeItem = t.starterItems.find((i) => i.id === state.activeStarterKey) || t.starterItems[0];
    els.starterFileTitle.textContent = activeItem.path;
    els.starterCode.textContent = CD.STARTER_FILES[activeItem.id] || '';

    els.starterNav.querySelectorAll('.starter-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeStarterKey = btn.getAttribute('data-starter');
        renderStarterKit();
      });
    });

    const installBtn = document.getElementById('btn-download-installer');
    if (installBtn) {
      installBtn.addEventListener('click', () => {
        downloadFile('install-claude-2027-starter.sh', CD.generateInstallScript());
      });
    }
  }

  function bindEvents() {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-lang');
        applyStaticTranslations();
        renderAudit();
      });
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });

    document.getElementById('btn-jump-autofix').addEventListener('click', () => switchTab('autofix'));

    document.getElementById('btn-preset-bloated').addEventListener('click', () => {
      els.claudeInput.value = CD.SAMPLE_PRESETS.bloated.claudeMd;
      els.settingsInput.value = CD.SAMPLE_PRESETS.bloated.settingsJson;
      els.scopeSelect.value = 'auto';
      renderAudit();
    });

    document.getElementById('btn-preset-clean').addEventListener('click', () => {
      els.claudeInput.value = CD.SAMPLE_PRESETS.clean.claudeMd;
      els.settingsInput.value = CD.SAMPLE_PRESETS.clean.settingsJson;
      els.scopeSelect.value = 'auto';
      renderAudit();
    });

    document.getElementById('btn-preset-clear').addEventListener('click', () => {
      els.claudeInput.value = '';
      els.settingsInput.value = '';
      renderAudit();
    });

    els.claudeInput.addEventListener('input', renderAudit);
    els.settingsInput.addEventListener('input', renderAudit);
    els.scopeSelect.addEventListener('change', renderAudit);

    // Local File Import
    document.getElementById('btn-import-claude').addEventListener('click', () => els.fileClaude.click());
    document.getElementById('btn-import-settings').addEventListener('click', () => els.fileSettings.click());

    els.fileClaude.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        els.claudeInput.value = String(reader.result || '');
        renderAudit();
      };
      reader.readAsText(f);
      e.target.value = '';
    });

    els.fileSettings.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        els.settingsInput.value = String(reader.result || '');
        renderAudit();
      };
      reader.readAsText(f);
      e.target.value = '';
    });

    // Copy & Download bindings for Auto-Fix
    document.getElementById('copy-user-settings').addEventListener('click', () => copyText(els.fixUserSettings.textContent));
    document.getElementById('dl-user-settings').addEventListener('click', () => downloadFile('user-settings.json', els.fixUserSettings.textContent));

    document.getElementById('copy-project-settings').addEventListener('click', () => copyText(els.fixProjectSettings.textContent));
    document.getElementById('dl-project-settings').addEventListener('click', () => downloadFile('project-settings.json', els.fixProjectSettings.textContent));

    document.getElementById('copy-claude-md').addEventListener('click', () => copyText(els.fixClaudeMd.textContent));
    document.getElementById('dl-claude-md').addEventListener('click', () => downloadFile('CLAUDE.md', els.fixClaudeMd.textContent));

    document.getElementById('btn-autofix-installer').addEventListener('click', () => {
      downloadFile('install-claude-2027-starter.sh', CD.generateInstallScript());
    });

    // Starter Kit copy & download
    document.getElementById('copy-starter-file').addEventListener('click', () => copyText(els.starterCode.textContent));
    document.getElementById('dl-starter-file').addEventListener('click', () => {
      const item = I18N[state.lang].starterItems.find((i) => i.id === state.activeStarterKey);
      const filename = item ? item.path.split('/').pop() : 'starter.txt';
      downloadFile(filename, els.starterCode.textContent);
    });
  }

  function init() {
    bindEvents();

    const preset = params.get('preset');
    if (preset === 'clean') {
      els.claudeInput.value = CD.SAMPLE_PRESETS.clean.claudeMd;
      els.settingsInput.value = CD.SAMPLE_PRESETS.clean.settingsJson;
    } else if (preset === 'empty') {
      els.claudeInput.value = '';
      els.settingsInput.value = '';
    } else {
      els.claudeInput.value = CD.SAMPLE_PRESETS.bloated.claudeMd;
      els.settingsInput.value = CD.SAMPLE_PRESETS.bloated.settingsJson;
    }

    applyStaticTranslations();
    switchTab(state.activeTab);
    renderAudit();
    requestAnimationFrame(() => {
      els.scoreRing.classList.add('animated');
    });
  }

  init();
})();
