// Build script for Cloudflare Pages — copies source files into dist/
// in a flat layout that matches the site's clean URLs (no _redirects needed).
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

const PAGES = {
  'artisan/home.html':                            'index.html',
  'artisan/profile.html':                         'profile.html',
  'artisan/claude-code.html':                      'claude-code.html',
  'artisan/proof-of-value.html':                   'proof-of-value.html',
  'artisan/projects.html':                         'projects.html',
  'artisan/pov/platform-thinking.html':            'proof-of-value/platform-thinking.html',
  'artisan/pov/agent-governance.html':             'proof-of-value/agent-governance.html',
  'artisan/pov/domain-expertise.html':             'proof-of-value/domain-expertise.html',
  'artisan/pov/reusable-architecture.html':        'proof-of-value/reusable-architecture.html',
  'artisan/pov/delivery-discipline.html':          'proof-of-value/delivery-discipline.html',
  'artisan/pov/stakeholder-management.html':       'proof-of-value/stakeholder-management.html',
  'artisan/pov/pricing-strategy.html':             'proof-of-value/pricing-strategy.html',
  'artisan/pov/ethical-ai.html':                   'proof-of-value/ethical-ai.html',
  'artisan/pov/design-thinking.html':              'proof-of-value/design-thinking.html',
  'artisan/playbook.html':                         'playbook.html',
  'artisan/career-timeline.html':                  'career-timeline.html',
  'artisan/skills-tools.html':                     'skills-tools.html',
  'artisan/reading-list.html':                     'reading-list.html',
  'artisan/frameworks.html':                       'frameworks.html',
  'artisan/reference-prd.html':                    'reference-prd.html',
  'artisan/agent-evals.html':                      'agent-evals.html',
  'artisan/metrics-dashboard.html':                'metrics-dashboard.html',
  'artisan/case-studies/case-study-1.html':        'case-studies/case-study-1.html',
  'artisan/404.html':                              '404.html',
};

const publicFiles = require('./public-files');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const [src, dest] of Object.entries(PAGES)) {
  const srcPath = path.join(ROOT, src);
  const destPath = path.join(DIST, dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.copyFileSync(srcPath, destPath);
}

for (const name of publicFiles) {
  const dest = path.join(DIST, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(ROOT, name), dest);
}

fs.copyFileSync(path.join(ROOT, '_headers'), path.join(DIST, '_headers'));

console.log(`Built ${Object.keys(PAGES).length} pages and ${publicFiles.length} public assets into dist/`);
