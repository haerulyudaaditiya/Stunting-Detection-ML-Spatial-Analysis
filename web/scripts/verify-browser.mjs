import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = path.resolve(WEB_DIR, '..');
const DIST_DIR = path.join(WEB_DIR, 'dist');
const OUTPUT_DIR = path.join(ROOT_DIR, 'scratch/dashboard_validation/modern');
const AXE_PATH = path.join(WEB_DIR, 'node_modules/axe-core/axe.min.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(rootDir, rel);
      if (!fullPath.startsWith(rootDir + path.sep) && fullPath !== path.join(rootDir, 'index.html')) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fullPath);
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream');
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function parseCsv(csvText) {
  const [headerLine, ...rows] = csvText.trim().split(/\r?\n/);
  const headers = headerLine.split(',');
  const map = {};
  for (const row of rows) {
    const cols = row.split(',');
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cols[idx];
    });
    map[obj.Province] = obj;
  }
  return map;
}

async function run() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const manifest = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'revision_manifest.json'), 'utf8'));
  const fixtures = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'models/paper_final/parity_samples.json'), 'utf8'));
  const regional = parseCsv(fs.readFileSync(path.join(ROOT_DIR, 'results/clustering_revised/province_profiles.csv'), 'utf8'));

  const urlArgIdx = process.argv.indexOf('--url');
  const liveUrl = urlArgIdx !== -1 ? process.argv[urlArgIdx + 1] : null;
  const skipScreenshots = process.argv.includes('--no-screenshots');
  const started = liveUrl ? null : await startStaticServer(DIST_DIR);
  const baseUrl = liveUrl || `http://127.0.0.1:${started.port}`;
  const chromePath = fs.existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : undefined;

  const browser = await chromium.launch({
    headless: true,
    executablePath: chromePath,
    args: ['--no-sandbox'],
  });

  const report = {
    checks: [],
    page_errors: [],
    console_errors: [],
    model_requests: [],
    tile_requests: [],
    accessibility: [],
  };

  let faultActive = false;

  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });

    page.on('pageerror', (err) => report.page_errors.push(err.stack || err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        if (faultActive && msg.text().includes('ERR_FAILED')) return;
        report.console_errors.push(msg.text());
      }
    });
    page.on('request', (req) => {
      const url = req.url();
      if (url.includes('/models/')) report.model_requests.push(url);
      if (['basemaps.cartocdn', 'tile.openstreetmap', '/tiles/'].some((h) => url.includes(h))) {
        report.tile_requests.push(url);
      }
    });

    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Default Light Mode + Navigation has strictly 4 items, no separate Methods view
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'light', 'Default theme must be light');
    const targets = await page.locator('#site-navigation .nav-item-btn').evaluateAll((els) =>
      els.map((el) => el.dataset.target)
    );
    assert.deepEqual(targets, ['section-home', 'section-clustering', 'section-classification', 'section-regression']);
    assert.equal(await page.locator('#section-methods').count(), 0);
    assert.equal(report.model_requests.length, 0, 'Home must not download model JSONs');
    report.checks.push('Light mode default, 4 nav items, and Home downloads 0 model JSONs');

    const settleAnimations = () =>
      page.evaluate(() => Promise.all(document.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))));

    const navigate = async (section) => {
      const desktopBtn = page.locator(`#site-navigation .nav-item-btn[data-target="section-${section}"]`);
      if (await desktopBtn.isVisible()) {
        await desktopBtn.click();
      } else {
        await page.locator('#mobile-menu-toggle').click();
        await page.locator(`#mobile-drawer .nav-item-btn[data-target="section-${section}"]`).click();
      }
      await page.waitForSelector(`#section-${section}`);
      await settleAnimations();
    };

    // 2. Clustering: tile-free SVG map, 34/34 polygons, exact CSV values, Map/Charts/Table tabs
    await navigate('clustering');
    await page.waitForFunction(() => document.querySelectorAll('#spatial-map path.province-path').length === 34);
    assert.equal(report.model_requests.length, 0, 'Clustering must not download supervised model JSONs');
    assert.equal(report.tile_requests.length, 0);

    const polygonCount = await page.locator('#spatial-map path.province-path').count();
    assert.equal(polygonCount, 34, `Expected 34 polygon paths, got ${polygonCount}`);

    const provinces = await page.locator('#province-selector option').evaluateAll((els) => els.map((e) => e.value));
    assert.equal(provinces.length, 34);
    for (const prov of provinces) {
      await page.selectOption('#province-selector', prov);
      const expected = ['Stunting_2019', 'KEK', 'Immunization', 'BBLR'].map((k) => Number(regional[prov][k]));
      const actual = await Promise.all(
        ['stunting', 'kek', 'imunisasi', 'bblr'].map((k) => page.locator(`#prov-${k}-val`).innerText())
      );
      actual.forEach((txt, idx) => {
        const val = Number(txt.replace('%', ''));
        assert.ok(Math.abs(val - expected[idx]) <= 0.0051, `${prov} metric ${idx}: ${val} vs ${expected[idx]}`);
      });
      for (const [id, col] of [
        ['kmeans', 'Group_KMeans'],
        ['gmm', 'Group_GMM'],
        ['hc', 'Group_Hierarchical'],
      ]) {
        const num = Number(await page.locator(`#${id}-cluster-num`).textContent());
        assert.equal(num, Number(regional[prov][col]), `${prov} ${id}`);
      }
    }
    const coverageNote = (await page.locator('#map-coverage-note').innerText()).toLowerCase();
    assert.ok(coverageNote.includes('34 of 34'), `Expected 34 of 34 map coverage disclosure, got: ${coverageNote}`);

    // Reset from loop selection, then verify single-click auto-zoom & reset
    await page.locator('#reset-map').click();
    await settleAnimations();
    assert.equal(await page.locator('#spatial-map').getAttribute('data-zoomed'), 'false');
    await page.locator('#spatial-map path.province-path[data-province="Papua Barat"]').click();
    await settleAnimations();
    assert.equal(await page.locator('#spatial-map').getAttribute('data-zoomed'), 'true');
    assert.equal(await page.locator('#province-selector').inputValue(), 'Papua Barat');
    await page.locator('#reset-map').click();
    await settleAnimations();
    assert.equal(await page.locator('#spatial-map').getAttribute('data-zoomed'), 'false');

    await page.locator('#clustering-tab-charts').click();
    await page.waitForSelector('#cluster-profile-grid');
    await page.locator('#clustering-tab-table').click();
    await page.waitForSelector('#province-table-caption');
    await page.locator('#clustering-tab-map').click();
    await page.waitForSelector('#spatial-map');
    report.checks.push('Clustering: 34/34 SVG provinces, exact CSV values, Map/Charts/Table tabs, 0 tiles, 0 model JSONs');

    // 3. Responsive reflow across 320, 390, 768, 1024, 1440, 1920
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const sec of ['home', 'clustering', 'classification', 'regression']) {
        await navigate(sec);
        const overflow = await page.evaluate(() => ({
          docScroll: document.documentElement.scrollWidth,
          docClient: document.documentElement.clientWidth,
        }));
        assert.ok(overflow.docScroll <= overflow.docClient + 1, `Horizontal overflow at ${width}px on ${sec}: ${JSON.stringify(overflow)}`);
      }
    }
    report.checks.push('Zero horizontal overflow at 320px, 390px, 768px, 1024px, 1440px, 1920px');

    // 4. Mobile menu Escape + focus restore + inert background
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#mobile-menu-toggle').click();
    assert.equal(await page.locator('#mobile-menu-toggle').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#main-content').evaluate((el) => el.inert === true || el.hasAttribute('inert')), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#mobile-menu-toggle').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#main-content').evaluate((el) => el.inert === true || el.hasAttribute('inert')), false);
    assert.equal(await page.locator('#mobile-menu-toggle').evaluate((el) => el === document.activeElement), true);
    report.checks.push('Mobile drawer closes on Escape, sets inert, and restores focus');

    // 5. Evidence <dialog> opens via showModal, verifies both Paper & Authors and Model Cards tabs, passes axe-core, closes on Escape
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.addScriptTag({ path: AXE_PATH });
    await page.locator('#btn-open-evidence').click();
    assert.equal(await page.locator('#evidence-drawer').evaluate((el) => el.open), true);
    await settleAnimations();
    const paperText = await page.locator('#evidence-drawer').innerText();
    assert.ok(paperText.includes('Best Paper Award'), 'Drawer Paper tab should show Best Paper Award');
    assert.ok(paperText.includes('283/C3/DT.05.00/PL-BARU/2026'), 'Drawer Paper tab should show verified grant Acknowledgment');
    assert.ok(!paperText.includes('1571345184'), 'Drawer Paper tab must not expose conference submission ID');
    assert.ok(!paperText.includes('—'), 'Drawer Paper tab must not contain em-dash');
    const paperDrawerAxe = await page.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return {
        violations: r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        })),
      };
    });
    report.accessibility.push({ theme: 'light', width: 1440, section: 'evidence-drawer-paper', ...paperDrawerAxe });

    await page.locator('#drawer-tab-models').click();
    await settleAnimations();
    const modelsText = await page.locator('#evidence-drawer').innerText();
    assert.ok(modelsText.includes('17 Frozen Browser Model Artifacts'), 'Drawer Model Cards tab should render 17 artifacts');
    assert.ok(!modelsText.includes('1571345184'), 'Drawer Model Cards tab must not expose conference submission ID');
    assert.ok(!modelsText.includes('—'), 'Drawer Model Cards tab must not contain em-dash');
    const modelsDrawerAxe = await page.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return {
        violations: r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        })),
      };
    });
    report.accessibility.push({ theme: 'light', width: 1440, section: 'evidence-drawer-models', ...modelsDrawerAxe });
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#evidence-drawer').evaluate((el) => el.open), false);
    report.checks.push('Native <dialog> 2-tab Paper & Model Evidence Drawer opens, passes axe-core, closes on Escape');

    // 5b. Command Palette (⌘K) opens, passes axe-core, searches & jumps to province, closes on Escape
    await page.locator('#btn-open-command').click();
    assert.equal(await page.locator('#command-palette-dialog').evaluate((el) => el.open), true);
    await settleAnimations();
    const cmdkAxe = await page.evaluate(async () => {
      const r = await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      });
      return {
        violations: r.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
        })),
      };
    });
    report.accessibility.push({ theme: 'light', width: 1440, section: 'command-palette', ...cmdkAxe });
    await page.locator('#command-palette-dialog input[cmdk-input]').fill('Papua Barat');
    await page.locator('#command-palette-dialog .cmdk-item').first().click();
    assert.equal(await page.locator('#command-palette-dialog').evaluate((el) => el.open), false);
    await page.waitForSelector('#section-clustering');
    assert.equal(await page.locator('#province-selector').inputValue(), 'Papua Barat');
    report.checks.push('Command Palette (⌘K) opens, passes axe-core, searches, and jumps to Papua Barat');

    // 6. Classification & Regression parity + Jeneponto RF-only attribution
    await page.locator('#btn-lang-en').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');

    for (const [task, section, selectId] of [
      ['classification', 'classification', 'model-select-class'],
      ['HAZ', 'regression', 'model-select-reg'],
    ]) {
      await navigate(section);
      const fixture = fixtures.find((f) => f.task === task);
      const features = fixture.features.at(-10);
      const prefix = task === 'classification' ? 'class' : 'reg';
      await page.locator(`#btn-gender-female-${prefix}`).click();

      const setInput = async (id, val) => {
        const loc = page.locator(`#${id}`);
        await loc.fill(String(val));
        await loc.blur();
      };
      await setInput(`input-age-${prefix}`, features['Age (months)']);
      await setInput(`input-height-${prefix}`, features['Height (cm)']);
      await setInput(`input-weight-${prefix}`, features['Weight (kg)']);
      const sliderText = await page.locator(`#slider-age-${prefix}`).getAttribute('aria-valuetext');
      assert.ok(sliderText && sliderText.includes(String(features['Age (months)'])), `Expected slider valuetext, got ${sliderText}`);

      for (const code of manifest.available[task.toLowerCase()]) {
        await page.selectOption(`#${selectId}`, code);
        await page.waitForFunction(
          ([secId, c]) => {
            const el = document.getElementById(secId);
            return el && el.dataset.state === 'ready' && el.dataset.model === c;
          },
          [`section-${section}`, code],
          { timeout: 60000 }
        );

        // Verify RF-only Jeneponto attribution
        if (task === 'classification') {
          if (code === 'rf') {
            assert.equal(await page.locator('#jeneponto-class-metrics').count(), 1);
          } else {
            assert.equal(await page.locator('#jeneponto-class-metrics').count(), 0);
            assert.equal(await page.locator('#non-rf-class-scope-notice').count(), 1);
          }
          const ref = fixtures.find((f) => f.task === 'classification' && f.code === code);
          const expectedClass = manifest.classes[Number(ref.prediction.at(-10))];
          assert.equal(await page.locator('#diagnosis-result-badge').innerText(), expectedClass, `class ${code}`);
          const prob = Number((await page.locator('#confidence-val').innerText()).replace('%', ''));
          assert.ok(Math.abs(prob - 100 * Math.max(...ref.probabilities.at(-10))) <= 0.015, `prob ${code}`);
        } else {
          if (code === 'rf') {
            assert.equal(await page.locator('#jeneponto-reg-metrics').count(), 1);
          } else {
            assert.equal(await page.locator('#jeneponto-reg-metrics').count(), 0);
            assert.equal(await page.locator('#non-rf-reg-scope-notice').count(), 1);
          }
          for (const target of ['HAZ', 'WAZ']) {
            const ref = fixtures.find((f) => f.task === target && f.code === code);
            const val = Number((await page.locator(`#val-z-${target.toLowerCase()}`).innerText()).replace(' SD', ''));
            assert.ok(Math.abs(val - ref.prediction.at(-10)) <= 0.015, `${target}/${code}: ${val} vs ${ref.prediction.at(-10)}`);
          }
        }
      }
      report.checks.push(`UI parity & RF-only Jeneponto attribution verified: ${task}`);
    }

    // 7. Compare All 5 Classifiers & Compare All 6 Regressors
    await navigate('classification');
    await page.locator('#btn-compare-classifiers').click();
    await page.waitForFunction(() => document.querySelectorAll('#section-classification [aria-label^="Compare"] table tbody tr').length === 5);
    await navigate('regression');
    await page.locator('#btn-compare-regressors').click();
    await page.waitForFunction(() => document.querySelectorAll('#section-regression [aria-label^="Compare"] table tbody tr').length === 6);
    report.checks.push('Compare All 5 Classifiers and Compare All 6 Regressors verified');

    // 8. Fault injection: failed classification download clears stale output, leaves regression usable, supports retry
    await navigate('classification');
    await page.evaluate(() => {
      delete window.stuntingPredictor.models.classification_rf;
    });
    faultActive = true;
    await page.route('**/models/paper_final/rf.json', (route) => route.abort());
    await page.selectOption('#model-select-class', 'xgb');
    await page.selectOption('#model-select-class', 'rf');
    await page.waitForFunction(() => document.getElementById('section-classification')?.dataset.state === 'error');
    assert.equal(await page.locator('#confidence-val').innerText(), '--');
    assert.equal(await page.locator('#diagnostic-action-box').count(), 0);

    await navigate('regression');
    await page.waitForFunction(() => document.getElementById('section-regression')?.dataset.state === 'ready');
    assert.notEqual(await page.locator('#val-z-haz').innerText(), '--');

    await navigate('classification');
    await page.unroute('**/models/paper_final/rf.json');
    await page.locator('#retry-classification').click();
    await page.waitForFunction(() => document.getElementById('section-classification')?.dataset.state === 'ready', null, {
      timeout: 60000,
    });
    faultActive = false;
    report.checks.push('Failed model download clears stale output, keeps regression usable, and supports retry');

    // 9. Axe-core WCAG 2.2 AA audit + Screenshots in Light & Dark, EN & ID
    await page.addScriptTag({ path: AXE_PATH });
    for (const theme of ['light', 'dark']) {
      await page.setViewportSize({ width: 1440, height: 1000 });
      const currentTheme = await page.evaluate(() => document.documentElement.dataset.theme);
      if (currentTheme !== theme) {
        await page.locator('#btn-theme-toggle').click();
        await settleAnimations();
      }
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
        for (const sec of ['home', 'clustering', 'classification', 'regression']) {
          await navigate(sec);
          const bodyTxt = await page.locator('body').innerText();
          assert.ok(!bodyTxt.includes('1571345184'), `Submission ID 1571345184 must not appear on ${sec}`);
          assert.ok(!bodyTxt.includes('—'), `Em-dash must not appear on ${sec}`);
          if (sec === 'classification') {
            const txt = await page.locator('#section-classification').innerText();
            assert.ok(!txt.includes('Screening'), 'Screening wording must not appear');
          }
          if (!skipScreenshots) {
            await page.screenshot({ path: path.join(OUTPUT_DIR, `${sec}_${theme}_${width}.png`) });
          }
          await settleAnimations();
          const axeResult = await page.evaluate(async () => {
            const r = await window.axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
            });
            return {
              violations: r.violations.map((v) => ({
                id: v.id,
                impact: v.impact,
                nodes: v.nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
              })),
            };
          });
          report.accessibility.push({ theme, width, section: sec, ...axeResult });
        }
      }
    }

    // Check ID language toggle
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('#btn-lang-id').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'id');
    await page.locator('#btn-lang-en').click();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    report.checks.push('Bilingual EN/ID switching verified');

    assert.equal(report.page_errors.length, 0, `Page errors: ${JSON.stringify(report.page_errors)}`);
    assert.equal(report.console_errors.length, 0, `Console errors: ${JSON.stringify(report.console_errors)}`);
    const violations = report.accessibility.filter((a) => a.violations.length > 0);
    assert.equal(violations.length, 0, `Axe violations: ${JSON.stringify(violations, null, 2)}`);

    fs.writeFileSync(path.join(OUTPUT_DIR, 'modern_browser_audit.json'), JSON.stringify(report, null, 2) + '\n');
    console.log(`PASS: ${report.checks.length} browser checks; ${report.accessibility.length} axe audits (0 violations)`);
  } finally {
    await browser.close();
    if (started) started.server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
