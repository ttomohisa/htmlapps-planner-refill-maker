import fs from 'node:fs';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../src/index.template.html', import.meta.url), 'utf8');
const config = JSON.parse(fs.readFileSync(new URL('../app.config.json', import.meta.url), 'utf8'));
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const readmeJa = fs.readFileSync(new URL('../README.ja.md', import.meta.url), 'utf8');

assert.match(config.version, /^1\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/, 'stable release must report a canonical v1.x.y version');
assert.doesNotMatch(source, /<span class="step-badge">v[^<]+<\/span>/, 'settings-card version badge must be removed');
assert.doesNotMatch(source, /versionBadge|version-badge/, 'header version badge must be removed');
assert.ok(source.includes(`id="footerVersion">v${config.version}</span>`), 'footer version fallback must match canonical metadata');
assert.match(source, /<footer data-bk-footer>[\s\S]*?MIT License[\s\S]*?href="https:\/\/github\.com\/ttomohisa\/htmlapps-planner-refill-maker"[\s\S]*?<\/footer>/);
assert.doesNotMatch(source, /\.build-details\s*,\s*footer\s*\{\s*display:none/);
assert.match(source, /@media \(max-width:600px\) \{[\s\S]*?footer \{ display:none; \}/);
assert.match(source, /<details data-bk-about class="build-details">[\s\S]*?id="buildVersion"[\s\S]*?MIT License[\s\S]*?<\/details>/);
const about = source.match(/<details data-bk-about class="build-details">([\s\S]*?)<\/details>/)[1];
assert.match(about, /<span data-i18n="buildInfo">アプリ情報<\/span>/);
assert.match(about, /<dl class="about-list">/);
assert.match(about, /<dd id="builtAt">/);
assert.doesNotMatch(source, /dependencyCount|内包依存数|Embedded dependencies/);
assert.match(source, /buildInfo:'About this app'/);
assert.match(source, /\.build-details\[open\] \.about-chevron/);
assert.match(source, /BUILD_MANIFEST\.generatedAtUtc/);
assert.match(source, /outputFilename=\$\('#pdfFilename'\)/, 'template filename control should use the required outputFilename behavior marker');
assert.doesNotMatch(source, /\bpdfFilename=\$\('#pdfFilename'\)/, 'legacy pdfFilename binding should not remain');
assert.match(readme, /## 🚀 Live demo/, 'English README should follow the reference README structure');
assert.match(readme, /## Features/, 'English README should include a Features section');
assert.match(readme, /## Quick start/, 'English README should include a Quick start section');
assert.match(readme, /## Privacy and runtime network protection/, 'English README should explain local processing and runtime network protection');
assert.match(readme, /## Limitations/, 'English README should include limitations');
assert.match(readmeJa, /## 🚀 デモ/, 'Japanese README should follow the reference README structure');
assert.match(readmeJa, /## 主な機能/, 'Japanese README should include a main features section');
assert.match(readmeJa, /## すぐに使う/, 'Japanese README should include a quick start section');
assert.match(readmeJa, /## プライバシーと通信防止/, 'Japanese README should explain local processing and runtime network protection');
assert.match(readmeJa, /## 制限事項/, 'Japanese README should include limitations');

console.log('stable v1 release contract: ok');
