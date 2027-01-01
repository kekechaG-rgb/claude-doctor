'use strict';

const assert = require('assert');
const CD = require('./audit.js');

// 1. Bloated preset must fail hard across all 7 axes (6 critical + 1 effortLevel warn)
const bloatedReport = CD.auditConfig({
  claudeMd: CD.SAMPLE_PRESETS.bloated.claudeMd,
  settingsJson: CD.SAMPLE_PRESETS.bloated.settingsJson,
  scope: 'auto'
});
assert.strictEqual(bloatedReport.counts.critical, 6, `Expected 6 criticals on bloated sample, got ${bloatedReport.counts.critical}`);
assert.strictEqual(bloatedReport.counts.warn, 1, `Expected 1 warning (effortLevel) on bloated sample, got ${bloatedReport.counts.warn}`);
assert.ok(bloatedReport.score > 0 && bloatedReport.score <= 15, `Expected low non-zero score on bloated sample, got ${bloatedReport.score}`);
assert.strictEqual(bloatedReport.grade.key, 'critical');

// 2. Clean 2027 starter preset must score 100/100 across all 7 checks
const cleanReport = CD.auditConfig({
  claudeMd: CD.SAMPLE_PRESETS.clean.claudeMd,
  settingsJson: CD.SAMPLE_PRESETS.clean.settingsJson,
  scope: 'auto'
});
assert.strictEqual(cleanReport.score, 100, `Expected 100 on clean preset, got ${cleanReport.score}`);
assert.strictEqual(cleanReport.counts.pass, 7);
assert.strictEqual(cleanReport.grade.key, 'healthy');

// 3. Auto-fix output generated from bloated preset must pass cleanly when merged
const fixedUser = JSON.parse(bloatedReport.autoFix.userSettingsJson);
const fixedProject = JSON.parse(bloatedReport.autoFix.projectSettingsJson);
assert.strictEqual(fixedUser.switchModelsOnFlag, false);
assert.strictEqual(fixedUser.effortLevel, 'high');
assert.ok(fixedUser.autoMode.allow.includes('$defaults'));
assert.ok(fixedUser.autoMode.soft_deny.includes('$defaults'));
assert.ok(!fixedProject.permissions.allow || !fixedProject.permissions.allow.includes('Bash(*)'));
assert.ok(fixedProject.permissions.deny.includes('Edit(.env*)'));
assert.ok(Array.isArray(fixedProject.hooks.Stop) && fixedProject.hooks.Stop.length > 0);

const mergedFixed = { ...fixedUser, ...fixedProject };
const reAudit = CD.auditConfig({
  claudeMd: bloatedReport.autoFix.claudeMd,
  settingsJson: JSON.stringify(mergedFixed, null, 2),
  scope: 'auto'
});
assert.strictEqual(reAudit.score, 100, `Expected auto-fixed config to score 100, got ${reAudit.score}`);

// 4. Invalid JSON handling
const badJsonReport = CD.auditConfig({
  claudeMd: CD.STARTER_FILES.claudeMd,
  settingsJson: '{ "switchModelsOnFlag": false, }',
  scope: 'auto'
});
assert.strictEqual(badJsonReport.metrics.jsonValid, false);
assert.strictEqual(badJsonReport.checks.find((c) => c.key === 'switch_models_on_flag').severity, 'critical');

// 5. Project scope autoMode misplacement detection
const projScopeReport = CD.auditConfig({
  claudeMd: CD.STARTER_FILES.claudeMd,
  settingsJson: JSON.stringify({ autoMode: { allow: ['$defaults'], soft_deny: ['$defaults'] } }),
  scope: 'project'
});
const autoCheck = projScopeReport.checks.find((c) => c.key === 'automode_hygiene');
assert.ok(autoCheck.severity === 'warn' || autoCheck.severity === 'critical');
assert.ok(autoCheck.evidence.en.includes('ignored in project'));

// 6. Explicit medium effortLevel detection + env var override pass
const mediumEffortReport = CD.auditConfig({
  claudeMd: CD.STARTER_FILES.claudeMd,
  settingsJson: JSON.stringify({ switchModelsOnFlag: false, effortLevel: 'medium' }),
  scope: 'user'
});
assert.strictEqual(mediumEffortReport.checks.find((c) => c.key === 'effort_level_reset').severity, 'warn');

const envEffortReport = CD.auditConfig({
  claudeMd: CD.STARTER_FILES.claudeMd,
  settingsJson: JSON.stringify({ switchModelsOnFlag: false, env: { CLAUDE_CODE_EFFORT_LEVEL: 'high' } }),
  scope: 'user'
});
assert.strictEqual(envEffortReport.checks.find((c) => c.key === 'effort_level_reset').severity, 'pass');

// 7. Installer script sanity
const script = CD.generateInstallScript();
assert.ok(script.includes('stop-verify.sh') && script.includes('verify-app/SKILL.md'));

console.log('ALL TESTS PASSED:', {
  bloatedScore: bloatedReport.score,
  cleanScore: cleanReport.score,
  reAuditedFixedScore: reAudit.score
});
