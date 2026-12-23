import resources from '../src/data/catalog/resources.json' with { type: 'json' };
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const pending = [...new Set(resources.map((r) => r.url).filter(Boolean))];
const run = promisify(execFile);
let failed = 0;
async function worker() {
  while (pending.length) {
    const url = pending.shift();
    try {
      const { stdout } = await run('curl', [
        '--silent',
        '--show-error',
        '--location',
        '--max-redirs',
        '5',
        '--proto',
        '=https,http',
        '--max-time',
        '12',
        '--output',
        process.platform === 'win32' ? 'NUL' : '/dev/null',
        '--write-out',
        '%{http_code} %{url_effective}',
        url,
      ]);
      const [code, final] = stdout.split(' ');
      console.log(code, url, new URL(final).hostname);
      if (+code >= 400) failed++;
    } catch {
      console.log('unreachable', url);
      failed++;
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
if (failed) process.exitCode = 1;
