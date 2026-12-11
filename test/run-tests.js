// Starts the fake Roblox API + a test server on throwaway data, then runs the browser tests.
// Needs Python 3 with Playwright (pip install playwright && python -m playwright install chromium).
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'); const os = require('os'); const path = require('path');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rw-test-'));
const env = { ...process.env, ROBLOX_API_OVERRIDE: 'http://localhost:9911', ROBLOX_MIN_GAP_MS: '0', DATA_DIR: dir, MIN_VISITS: '10000' };
const mock = spawn(process.execPath, [path.join(__dirname, 'mock-roblox.js')], { stdio: 'inherit' });
setTimeout(() => {
  try {
    execFileSync(process.execPath, [path.join(__dirname, '..', 'server', 'crawl.js')], { env, stdio: 'inherit' });
    const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { env: { ...env, NO_CRAWL: '1', PORT: '8099', CSP_EXTRA_IMG: 'http://localhost:9911' }, stdio: 'inherit' });
    setTimeout(() => {
      let code = 0;
      try { execFileSync('python3', [path.join(__dirname, 'e2e.py'), 'http://localhost:8099/', path.join(dir, 'shots')], { stdio: 'inherit', env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || '' } }); }
      catch { code = 1; }
      srv.kill(); mock.kill(); process.exit(code);
    }, 800);
  } catch (e) { mock.kill(); console.error(e.message); process.exit(1); }
}, 600);
